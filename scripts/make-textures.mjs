// 3B sahnedeki ekranların dokularını üretir: node scripts/make-textures.mjs
// Telefonlar 1:2, siteler 16:10. Çıktı public/scene/ altına yazılır ve depoya eklenir.
import sharp from "sharp";

const work = (path) => new URL(`../public/work/${path}`, import.meta.url);
const out = (name) => new URL(`../public/scene/${name}.webp`, import.meta.url);
const file = (url) => decodeURIComponent(url.pathname).replace(/^\/([A-Za-z]:)/, "$1");

// Android durum ve gezinme çubukları kırpılıyor.
await sharp(file(work("ayik-sofor/ana-ekran.jpg")))
  .extract({ left: 0, top: 92, width: 1080, height: 2160 })
  .resize(800, 1600)
  .webp({ quality: 84 })
  .toFile(file(out("ayik-sofor")));

await sharp(file(work("finans/ozet.jpg")))
  .resize(800, 1600, { fit: "cover", position: "top" })
  .webp({ quality: 84 })
  .toFile(file(out("finans")));

// Mağaza görselinden kesilen ekran altta koyuya karışıyor; aynı renkle 1:2'ye tamamlanıyor.
await sharp(file(work("hatirlat/ekran.jpg")))
  .extend({ bottom: 288, background: "#04060d" })
  .resize(800, 1600, { fit: "fill" })
  .webp({ quality: 84 })
  .toFile(file(out("hatirlat")));

await sharp(file(work("defne-organizasyon/ana-sayfa.jpg")))
  .resize(1600, 1000, { fit: "cover", position: "top" })
  .webp({ quality: 80 })
  .toFile(file(out("defne-organizasyon")));
