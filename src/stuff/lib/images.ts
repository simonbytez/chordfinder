// Turning whatever the camera hands over into JPEGs of a sensible size.
export const FULL_EDGE = 1600;
const THUMB_EDGE = 420;
/** Big enough to read a label, and small enough that no AI shrinks it, which would shift the boxes it draws. */
const AI_EDGE = 1568;

export type Box = [number, number, number, number];
export type AiImage = { data: string; w: number; h: number };

export async function openImage(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    const name = file instanceof File ? file.name : "That photo";
    const heic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(name);
    throw new Error(heic
      ? `${name} is an HEIC photo, which this browser can’t open. Add it from your iPhone, or save it as a JPEG first.`
      : `${name} couldn’t be opened. It may not be a picture.`);
  }
}

function draw(image: ImageBitmap, edge: number, box?: Box | null): HTMLCanvasElement {
  const [l, t, r, b] = box ?? [0, 0, 1, 1];
  const sw = Math.max(1, (r - l) * image.width);
  const sh = Math.max(1, (b - t) * image.height);
  const scale = Math.min(1, edge / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(sw * scale));
  canvas.height = Math.max(1, Math.round(sh * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser couldn’t work with the photo.");
  // JPEG has no transparency; without this a see-through PNG comes out black
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, l * image.width, t * image.height, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas;
}

const jpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("This browser couldn’t save the photo."))), "image/jpeg", quality));

/** The two sizes that are kept. A box cuts out just that part, with a little room around it. */
export async function shrink(image: ImageBitmap, box?: Box | null): Promise<{ full: Blob; thumb: Blob }> {
  const cut = box ? pad(box) : null;
  const [full, thumb] = await Promise.all([jpeg(draw(image, FULL_EDGE, cut), 0.82), jpeg(draw(image, THUMB_EDGE, cut), 0.8)]);
  return { full, thumb };
}

export function pad([l, t, r, b]: Box, by = 0.06): Box {
  const x = (r - l) * by;
  const y = (b - t) * by;
  return [Math.max(0, l - x), Math.max(0, t - y), Math.min(1, r + x), Math.min(1, b + y)];
}

export async function forAi(image: ImageBitmap): Promise<AiImage> {
  const canvas = draw(image, AI_EDGE);
  return { data: await toBase64(await jpeg(canvas, 0.85)), w: canvas.width, h: canvas.height };
}

export function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function fromBase64(data: string): Promise<Blob> {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  return new Blob([bytes], { type: "image/jpeg" });
}
