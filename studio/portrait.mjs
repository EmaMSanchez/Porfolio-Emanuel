// Optional photo studio step. The portrait in public/ never depends on ONNX at runtime.
import { createRequire } from 'node:module';
import sharp from 'sharp';

const ort = createRequire(new URL('../.tools/matting/package.json', import.meta.url))('onnxruntime-node');
const input = process.argv[2];
if (!input) throw new Error('Indicá la ruta a la foto original.');
const photo = sharp(input).rotate().removeAlpha().toColourspace('srgb');
const { data: rgb, info } = await photo.clone().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const w = 512, h = 32 * Math.round(height / width * 16);
const pixels = await photo.clone().resize(w, h, { fit: 'fill' }).raw().toBuffer();
const planes = new Float32Array(w * h * 3);
for (let i = 0; i < w * h; i++) {
  for (let c = 0; c < 3; c++) planes[c * w * h + i] = pixels[i * 3 + c] / 127.5 - 1;
}
const session = await ort.InferenceSession.create('.tools/portrait/modnet.onnx');
const { output } = await session.run({ input: new ort.Tensor('float32', planes, [1, 3, h, w]) });
const clip = n => Math.max(0, Math.min(1, n));
const matte = Buffer.from(output.data.map(n => Math.round(clip(n) * 255)));
const mask = await sharp(matte, { raw: { width: w, height: h, channels: 1 } })
  .resize(width, height, { fit: 'fill' }).greyscale().raw().toBuffer();
const softMask = async radius => sharp(mask, { raw: { width, height, channels: 1 } })
  .blur(radius).greyscale().raw().toBuffer();
const [near, far] = await Promise.all([softMask(4), softMask(24)]);

// Grade and relight the photograph without changing the face or reconstructing skin.
const size = 640, left = 73, top = 64;
const frame = Buffer.alloc(size * size * 3);
let seed = 383;
const grain = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - .5) * 4;
const falloff = (x, y) => Math.exp(-x * x - y * y);
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
  const i = (y + top) * width + x + left;
  const r = rgb[3 * i], g = rgb[3 * i + 1], b = rgb[3 * i + 2];
  const alpha = clip((mask[i] - 52) / 193);
  const u = x / size, v = y / size;
  const gray = .28 * r + .59 * g + .13 * b;
  const key = falloff((u - .46) / .27, (v - .31) / .28);
  // Remove the bright blue spill from the original sky along the hair and jacket.
  const spill = clip((1 - near[i] / 255) * 2.5 - .38);
  const light = .76 + key * .30 - .13 * v * v;
  const luma = 8 + (gray - 6) * light * (1 - .66 * spill);
  const saturation = (.18 + .36 * key) * (1 - spill);
  const backdrop = 15 + 41 * falloff((u - .33) / .46, (v - .34) / .52);
  const rim = (1 - far[i] / 255) * falloff((u - .22) / .28, (v - .45) / .58);
  const noise = grain();
  for (let c = 0; c < 3; c++) {
    const foreground = luma + (rgb[3 * i + c] - gray) * saturation + rim * [142, 36, -14][c];
    const background = backdrop + [-1, 1, 4][c];
    frame[(y * size + x) * 3 + c] = Math.round(255 * clip((foreground * alpha + background * (1 - alpha) + noise) / 255));
  }
}
await sharp(frame, { raw: { width: size, height: size, channels: 3 } })
  .sharpen({ sigma: .9, m1: .4, m2: .75 }).png().toFile('studio/emanuel-retrato.png');
