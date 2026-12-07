// Builds every site icon from the shop logo.
// Run after replacing public/logo.jpg:  npm run icons
//
// Outputs
//   src/app/favicon.ico        16/32/48 — the lotus mark only (the full logo's text is unreadable that small)
//   src/app/icon.png           512 — full logo (browser tab / Google results)
//   src/app/apple-icon.png     180 — full logo (iPhone home screen)
//   public/icons/icon-192.png  192 — full logo (Android / PWA)
//   public/icons/icon-512.png  512 — full logo (PWA, share image)
//   public/icons/maskable-512.png 512 — logo with safe padding (Android adaptive icons)

import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const SRC = "public/logo.jpg";
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

// Lotus emblem at the top of the logo, as a fraction of the image (works for any resolution).
const LOTUS = { left: 0.3, top: 0.02, width: 0.4, height: 0.3 };

const meta = await sharp(SRC).metadata();
const W = meta.width;
const H = meta.height;

const full = (size, scale = 1) => {
  const inner = Math.round(size * scale);
  const pad = Math.floor((size - inner) / 2);
  return sharp(SRC)
    .flatten({ background: WHITE })
    .resize(inner, inner, { fit: "contain", background: WHITE, kernel: "lanczos3" })
    .extend({ top: pad, bottom: size - inner - pad, left: pad, right: size - inner - pad, background: WHITE })
    .png();
};

const lotus = (size) =>
  sharp(SRC)
    .flatten({ background: WHITE })
    .extract({
      left: Math.round(LOTUS.left * W),
      top: Math.round(LOTUS.top * H),
      width: Math.round(LOTUS.width * W),
      height: Math.round(LOTUS.height * H),
    })
    .resize(size, size, { fit: "contain", background: WHITE, kernel: "lanczos3" })
    .ensureAlpha()
    .png()
    .toBuffer();

// ICO file holding PNG images (supported by every current browser).
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4); // colour planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

await mkdir("public/icons", { recursive: true });

const favicon = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await lotus(size) })));
await writeFile("src/app/favicon.ico", ico(favicon));
await full(512).toFile("src/app/icon.png");
await full(180).toFile("src/app/apple-icon.png");
await full(192).toFile("public/icons/icon-192.png");
await full(512).toFile("public/icons/icon-512.png");
await full(512, 0.8).toFile("public/icons/maskable-512.png");

console.log(`Icons built from ${SRC} (${W}×${H}).`);
if (W < 512) console.log("Note: the logo is smaller than 512px, so large icons are upscaled. Use a high-res logo for sharp icons.");
