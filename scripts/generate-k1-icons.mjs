import sharp from "sharp";

const source = process.argv[2];
if (!source) throw new Error("Informe o caminho do K1-Marinho-Light.png.");
const { data, info } = await sharp(source).toColourspace("srgb").removeAlpha().raw()
  .toBuffer({ resolveWithObject: true });
const pixels = Buffer.alloc(info.width * info.height * 4);
const clamp = (value) => Math.max(0, Math.min(1, value));
let left = info.width, top = info.height, right = 0, bottom = 0;

for (let y = 0; y < info.height; y++) {
  for (let x = 0; x < info.width; x++) {
    const index = y * info.width + x;
    const [r, g, b] = data.subarray(index * 3, index * 3 + 3);
    // O fundo branco do original fica transparente. Os tons da fita preservam as dobras.
    const alpha = clamp((255 - Math.min(r, g, b) - 15) / 95);
    if (!alpha) continue;
    const tone = clamp((0.2126 * r + 0.7152 * g + 0.0722 * b - 12) / 125);
    const base = index * 4;
    pixels[base] = Math.round(65 + tone * 142);
    pixels[base + 1] = Math.round(100 + tone * 155);
    pixels[base + 2] = Math.round(20 + tone * 100);
    pixels[base + 3] = Math.round(alpha * 255);
    left = Math.min(left, x); top = Math.min(top, y);
    right = Math.max(right, x); bottom = Math.max(bottom, y);
  }
}
if (right <= left || bottom <= top) throw new Error("O símbolo K1 não foi identificado.");

const mark = await sharp(pixels, { raw: { width: info.width, height: info.height, channels: 4 } })
  .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
  .png().toBuffer();
await sharp(mark).resize({ width: 240 }).webp({ quality: 92 }).toFile("public/icons/k1-mark.webp");

async function renderIcon(size, fraction, path) {
  const symbol = await sharp(mark).resize({ width: Math.round(size * fraction) }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 3, background: "#101113" } })
    .composite([{ input: symbol, gravity: "centre" }]).png().toFile(path);
}
await Promise.all([
  renderIcon(192, 0.79, "public/icons/k1-192.png"),
  renderIcon(512, 0.79, "public/icons/k1-512.png"),
  renderIcon(512, 0.60, "public/icons/k1-maskable-512.png"),
  renderIcon(64, 0.85, "src/app/icon.png"),
  renderIcon(180, 0.75, "src/app/apple-icon.png"),
]);
