// Reads uploaded rules in the browser: PDFs through pdf.js, text files as
// they are. Pages with no text layer (scans) and photos of pages are kept as
// images for the server to transcribe, and pages with artwork are kept as
// images for it to look through (see src/tutor/server/build.js).

const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';
const ART_WIDTH = 1500;
const MAX_ART_PAGES = 30;

let pdfjs;
function loadPdfJs() {
  if (!pdfjs) {
    // Imported at run time from the CDN, out of webpack's sight
    pdfjs = new Function('u', 'return import(u)')(PDFJS).then(lib => {
      // A module worker can't load cross-origin directly, so start it from a blob that imports it
      const boot = URL.createObjectURL(new Blob([`import ${JSON.stringify(PDFJS_WORKER)};`], { type: 'text/javascript' }));
      lib.GlobalWorkerOptions.workerPort = new Worker(boot, { type: 'module' });
      return lib;
    });
    pdfjs.catch(() => { pdfjs = null; });
  }
  return pdfjs;
}

export function kindOf(file) {
  const name = file.name.toLowerCase();
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (/^image\/(jpeg|png|webp|gif|bmp)$/.test(file.type) || /\.(jpe?g|png|webp|gif|bmp)$/.test(name)) return 'image';
  if (file.type.startsWith('text/') || /\.(txt|md|markdown|text)$/.test(name)) return 'text';
  return null;
}

function cleanText(s) {
  return s.replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function canvasJpeg(canvas) {
  const url = canvas.toDataURL('image/jpeg', 0.72);
  return { mediaType: 'image/jpeg', data: url.slice(url.indexOf(',') + 1) };
}

// How much a page is pictures rather than print
async function artScore(page, lib) {
  const { fnArray } = await page.getOperatorList();
  const { paintImageXObject, paintInlineImageXObject, paintImageMaskXObject, fill, eoFill, shadingFill } = lib.OPS;
  let score = 0;
  for (const fn of fnArray) {
    if (fn === paintImageXObject || fn === paintInlineImageXObject) score += 20;
    else if (fn === paintImageMaskXObject || fn === shadingFill) score += 4;
    else if (fn === fill || fn === eoFill) score += 0.2;
  }
  return score;
}

async function renderJpeg(page, width, quality = 0.8) {
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(3, width / base.width) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  const url = canvas.toDataURL('image/jpeg', quality);
  return url.slice(url.indexOf(',') + 1);
}

async function readPdf(file, report) {
  const lib = await loadPdfJs();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) {
    report(`Reading ${file.name}: page ${n} of ${doc.numPages}`, 0.8 * n / doc.numPages);
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    let text = '';
    for (const item of content.items) {
      if (typeof item.str !== 'string') continue;
      text += item.str + (item.hasEOL ? '\n' : '');
    }
    text = cleanText(text);
    // Very little text means a scan or a picture: render it for transcription
    let image = null;
    if (text.replace(/\s/g, '').length < 40) {
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(2.5, 1500 / base.width) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      image = canvasJpeg(canvas);
    }
    pages.push({ n, text, image, art: await artScore(page, lib).catch(() => 0) });
    page.cleanup();
  }
  // The pages most worth a look: the front of a rulebook (components and setup)
  // and whichever others carry the most artwork
  const ranked = pages.filter(p => p.art >= 12 || p.image).sort((a, b) => (b.art + (b.n <= 6 ? 30 : 0)) - (a.art + (a.n <= 6 ? 30 : 0))).slice(0, MAX_ART_PAGES);
  let done = 0;
  for (const p of ranked.sort((a, b) => a.n - b.n)) {
    report(`Saving the pictures from ${file.name}`, 0.8 + 0.2 * ++done / ranked.length);
    const page = await doc.getPage(p.n);
    p.full = await renderJpeg(page, ART_WIDTH);
    page.cleanup();
  }
  await doc.destroy();
  return pages;
}

async function readImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Couldn't open ${file.name}.`));
      el.src = url;
    });
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const out = canvasJpeg(canvas);
    return { ...out, full: canvas.toDataURL('image/jpeg', 0.8).split(',')[1] };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Reads every file. Returns { sources, scans, pictures }:
//   sources   each file's text, page by page (blank where a page is a scan)
//   scans     pages to transcribe: { source (its index), name, page, data, mediaType }
//   pictures  pages worth looking through for the board and components: { source, page, data }
// `report(label, fraction)` follows along.
export async function extract(files, { report, signal }) {
  const sources = [];
  const scans = [];
  const pictures = [];

  for (let f = 0; f < files.length; f++) {
    const file = files[f];
    const kind = kindOf(file);
    const step = (label, frac) => report(label, (f + frac) / files.length);
    const index = sources.length;
    if (kind === 'pdf') {
      const pages = await readPdf(file, step);
      const entry = { name: file.name, kind, scanned: 0, texts: pages.map(p => p.text) };
      pages.forEach(p => {
        if (p.image) { scans.push({ source: index, name: file.name, page: p.n, ...p.image }); entry.scanned++; }
        if (p.full) pictures.push({ source: file.name, page: p.n, data: p.full });
      });
      sources.push(entry);
    } else if (kind === 'image') {
      step(`Opening ${file.name}`, 0.5);
      const img = await readImage(file);
      scans.push({ source: index, name: file.name, page: 1, data: img.data, mediaType: img.mediaType });
      pictures.push({ source: file.name, page: 1, data: img.full });
      sources.push({ name: file.name, kind, scanned: 1, texts: [''] });
    } else if (kind === 'text') {
      step(`Reading ${file.name}`, 0.5);
      sources.push({ name: file.name, kind, scanned: 0, texts: [cleanText(await file.text())] });
    }
    if (signal && signal.aborted) throw new DOMException('Stopped', 'AbortError');
  }

  if (!scans.length && sources.reduce((n, s) => n + s.texts.join('').replace(/\s/g, '').length, 0) < 200) {
    throw new Error("There's hardly any text in those files. Try a different PDF, clearer photos, or paste the rules.");
  }
  return { sources, scans, pictures: pictures.slice(0, MAX_ART_PAGES) };
}
