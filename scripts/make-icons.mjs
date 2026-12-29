// Favicon ve uygulama simgelerini üretir: node scripts/make-icons.mjs
// Çıktılar public/ klasörüne yazılır ve depoya eklenir; derlemede tekrar çalışmaz.
import { writeFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";

const STAGE = "#0b4a45";
const PAPER = "#ffb454";

/** Petrol yeşili zeminde "E": bir gövde ve üç kol. scale, harfin kareye oranı. */
function svgFor({ size, radius, scale }) {
  const h = size * scale;
  const w = h * 0.74;
  const t = h * 0.2;
  const x = (size - w) / 2;
  const y = (size - h) / 2;
  const bar = (dy, width) =>
    `<rect x="${x}" y="${y + dy}" width="${width}" height="${t}" fill="${PAPER}"/>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<rect width="${size}" height="${size}" rx="${radius}" fill="${STAGE}"/>` +
    `<rect x="${x}" y="${y}" width="${t * 1.1}" height="${h}" fill="${PAPER}"/>` +
    bar(0, w) +
    bar((h - t) / 2, w * 0.84) +
    bar(h - t, w) +
    `</svg>`
  );
}

const png = (svg, size) =>
  new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();

function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const dir = Buffer.alloc(16 * images.length);
  let offset = header.length + dir.length;
  images.forEach(([size, data], index) => {
    const at = index * 16;
    dir.writeUInt8(size, at);
    dir.writeUInt8(size, at + 1);
    dir.writeUInt16LE(1, at + 4);
    dir.writeUInt16LE(32, at + 6);
    dir.writeUInt32LE(data.length, at + 8);
    dir.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...images.map(([, data]) => data)]);
}

const out = (name) => new URL(`../public/${name}`, import.meta.url);

const favicon = svgFor({ size: 64, radius: 14, scale: 0.56 });
await writeFile(out("favicon.svg"), favicon);
await writeFile(out("favicon.ico"), ico([16, 32, 48].map((size) => [size, png(favicon, size)])));

const apple = svgFor({ size: 180, radius: 0, scale: 0.5 });
await writeFile(out("apple-touch-icon.png"), png(apple, 180));

const any = svgFor({ size: 512, radius: 96, scale: 0.5 });
await writeFile(out("icon-192.png"), png(any, 192));
await writeFile(out("icon-512.png"), png(any, 512));

const maskable = svgFor({ size: 512, radius: 0, scale: 0.4 });
await writeFile(out("icon-maskable-512.png"), png(maskable, 512));

console.log("Simgeler public/ klasörüne yazıldı.");
