// The rulebook's pictures, on the server: cutting figures out of pages, and
// drawing a labelled percentage grid over a picture so the AI can read off
// positions. The grid's numbers are drawn as strokes, since the server has no fonts.
import sharp from 'sharp';

// Seven-segment digits in a 6x10 box
const SEGMENTS = { a: 'M0 0H6', b: 'M6 0V5', c: 'M6 5V10', d: 'M0 10H6', e: 'M0 5V10', f: 'M0 0V5', g: 'M0 5H6' };
const DIGITS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];

function label(n, x, y) {
  const text = String(n);
  const glyphs = [...text].map((ch, i) => `<path transform="translate(${2 + i * 9} 2.5)" d="${[...DIGITS[ch]].map(s => SEGMENTS[s]).join('')}"/>`).join('');
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-1" y="-1" width="${text.length * 9 + 3}" height="15" fill="#fff" fill-opacity=".85"/>`
    + `<g fill="none" stroke="#c0004a" stroke-width="1.8" stroke-linecap="square">${glyphs}</g></g>`;
}

function gridSvg(w, h) {
  const parts = [];
  for (let p = 0; p <= 100; p += 10) {
    const x = p / 100 * w, y = p / 100 * h;
    const opacity = p % 50 ? 0.3 : 0.6;
    parts.push(`<path d="M${x.toFixed(1)} 0V${h}M0 ${y.toFixed(1)}H${w}" stroke="#ff005a" stroke-opacity="${opacity}" stroke-width="1" fill="none"/>`);
  }
  for (let p = 0; p < 100; p += 10) {
    parts.push(label(p, p / 100 * w + 2, 1), label(p, 2, p / 100 * h + 1));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${parts.join('')}</svg>`;
}

// The picture at most `width` wide with the grid over it, as base64 JPEG
export async function withGrid(buf, width) {
  const { width: iw, height: ih } = await sharp(buf).metadata();
  const k = Math.min(1, width / iw);
  const w = Math.max(1, Math.round(iw * k)), h = Math.max(1, Math.round(ih * k));
  const out = await sharp(buf).resize(w, h).composite([{ input: Buffer.from(gridSvg(w, h)), top: 0, left: 0 }]).jpeg({ quality: 68 }).toBuffer();
  return out.toString('base64');
}

// Cuts out `box` ([x0, y0, x1, y1] in percent), at most `maxSide` on its long side
export async function cropFigure(buf, box, maxSide) {
  const { width, height } = await sharp(buf).metadata();
  const left = Math.min(width - 1, Math.max(0, Math.floor(box[0] / 100 * width)));
  const top = Math.min(height - 1, Math.max(0, Math.floor(box[1] / 100 * height)));
  const w = Math.max(1, Math.min(width - left, Math.round((box[2] - box[0]) / 100 * width)));
  const h = Math.max(1, Math.min(height - top, Math.round((box[3] - box[1]) / 100 * height)));
  const k = Math.min(1, maxSide / Math.max(w, h));
  const { data, info } = await sharp(buf)
    .extract({ left, top, width: w, height: h })
    .resize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)))
    .jpeg({ quality: 84 })
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}
