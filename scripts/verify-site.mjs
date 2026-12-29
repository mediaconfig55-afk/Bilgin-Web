// Çalışan siteyi SEO açısından denetler: node scripts/verify-site.mjs [adres]
// Varsayılan adres http://localhost:4400 (önce: npm run build && npx next start -p 4400).
import { parse } from "node-html-parser";

const base = new URL(process.argv[2] ?? "http://localhost:4400");
const errors = [];
const fail = (where, what) => errors.push(`${where}: ${what}`);
const local = (url) => new URL(new URL(url, base).pathname, base);
const get = (url) => fetch(local(url), { redirect: "manual" });

const sitemap = await (await get("/sitemap.xml")).text();
const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (pages.length < 19) fail("sitemap", `${pages.length} adres var, en az 19 bekleniyor`);

const targets = new Map();
const anchors = new Map();
const seen = { title: new Map(), description: new Map() };

await Promise.all(
  pages.map(async (url) => {
    const path = new URL(url).pathname;
    const res = await get(url);
    if (res.status !== 200) return fail(path, `durum ${res.status}`);
    const doc = parse(await res.text(), { blockTextElements: { script: true } });
    const attr = (selector, name) => doc.querySelector(selector)?.getAttribute(name);

    const title = doc.querySelector("title")?.text ?? "";
    const description = attr('meta[name="description"]', "content") ?? "";
    if (title.length < 10 || title.length > 75) fail(path, `başlık ${title.length} karakter`);
    if (description.length < 70 || description.length > 175)
      fail(path, `açıklama ${description.length} karakter`);
    for (const [key, value] of Object.entries({ title, description })) {
      if (seen[key].has(value)) fail(path, `${key} ${seen[key].get(value)} ile aynı`);
      seen[key].set(value, path);
    }
    if (doc.querySelectorAll("h1").length !== 1) fail(path, "tek h1 yok");
    if (attr('link[rel="canonical"]', "href") !== url) fail(path, "canonical yanlış");
    if (attr("html", "lang") !== "tr") fail(path, "lang tr değil");
    if (attr('meta[name="robots"]', "content")?.includes("noindex")) fail(path, "noindex");
    for (const image of doc.querySelectorAll("img"))
      if (!image.getAttribute("alt")) fail(path, `alt metni yok: ${image.getAttribute("src")}`);

    let level = 1;
    for (const heading of doc.querySelectorAll("main h1, main h2, main h3")) {
      const next = Number(heading.tagName[1]);
      if (next > level + 1) fail(path, `başlık seviyesi atlıyor: ${heading.text}`);
      level = next;
    }

    const data = doc.querySelector('script[type="application/ld+json"]');
    try {
      const graph = JSON.parse(data.text)["@graph"];
      if (!graph?.length) fail(path, "JSON-LD boş");
    } catch {
      fail(path, "JSON-LD okunamadı");
    }

    const og = attr('meta[property="og:image"]', "content");
    if (og) targets.set(local(og).pathname, path);
    else fail(path, "og:image yok");
    for (const link of doc.querySelectorAll("a")) {
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("#") && !doc.getElementById(decodeURIComponent(href.slice(1))))
        anchors.set(`${path}${href}`, path);
      if (href.startsWith("/")) targets.set(href.split("#")[0], path);
    }
  }),
);

for (const [anchor] of anchors) fail(anchor, "hedefi yok");
await Promise.all(
  [...targets].map(async ([target, from]) => {
    const { status } = await get(target);
    if (status !== 200) fail(from, `${target} durum ${status}`);
  }),
);
if ((await get("/olmayan-sayfa/")).status !== 404) fail("404", "olmayan sayfa 404 dönmüyor");
if (!(await (await get("/robots.txt")).text()).includes("Sitemap:")) fail("robots", "sitemap yok");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${pages.length} sayfa ve ${targets.size} bağlantı/görsel temiz.`);
