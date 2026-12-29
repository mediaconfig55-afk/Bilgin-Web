import "server-only";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { marked } from "marked";
import sharp from "sharp";
import type { FaqItem } from "./schema";

export type Frame = "phone" | "desktop" | "wide";

export interface WorkData {
  title: string;
  short: string;
  tagline: string;
  description: string;
  kind: "android" | "web";
  category: string;
  year: number;
  order: number;
  status: "live" | "offline" | "in-use";
  client?: string;
  location?: string;
  version?: string;
  released?: Date;
  updated?: Date;
  playUrl?: string;
  liveUrl?: string;
  links?: { label: string; href: string }[];
  screen?: string;
  cover: string;
  coverAlt: string;
  coverFrame: Frame;
  shots: { src: string; alt: string; caption?: string; frame: Frame }[];
}

export interface PostData {
  title: string;
  seoTitle?: string;
  description: string;
  published: Date;
  updated?: Date;
  service: string;
}

export interface ServiceData {
  title: string;
  description: string;
  heading: string;
  lede: string;
  serviceType: string;
  workTitle: string;
  message: string;
  work: string[];
  related: { href: string; label: string }[];
  faqs: FaqItem[];
}

export interface Entry<T> {
  id: string;
  data: T;
  html: string;
  headings: { id: string; text: string }[];
}
export type Work = Entry<WorkData>;
export type Post = Entry<PostData>;

const root = join(process.cwd(), "content");

const slugify = (text: string) =>
  text
    .toLocaleLowerCase("tr")
    .replace(/[çğıöşü]/g, (c) => "cgiosu"["çğıöşü".indexOf(c)])
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function read<T>(path: string): Entry<T> {
  const { data, content } = matter(readFileSync(join(root, path), "utf8"));
  const headings: Entry<T>["headings"] = [];
  const html = (marked.parse(content, { async: false }) as string).replace(
    /<h2>(.*?)<\/h2>/g,
    (_, inner: string) => {
      const text = inner.replace(/<[^>]+>/g, "").replaceAll("&quot;", '"');
      const id = slugify(text);
      headings.push({ id, text });
      return `<h2 id="${id}">${inner}</h2>`;
    },
  );
  return { id: path.split("/").pop()!.replace(/\.md$/, ""), data: data as T, html, headings };
}

const list = (folder: string) =>
  readdirSync(join(root, folder))
    .filter((name) => name.endsWith(".md"))
    .map((name) => `${folder}/${name}`);

export const getWork = cache(() =>
  list("work")
    .map((path) => read<WorkData>(path))
    .sort((a, b) => a.data.order - b.data.order),
);

export const getWorkById = (id: string) => {
  const entry = getWork().find((w) => w.id === id);
  if (!entry) throw new Error(`Proje bulunamadı: ${id}`);
  return entry;
};

export const getPosts = cache(() =>
  list("posts")
    .map((path) => read<PostData>(path))
    .sort((a, b) => +b.data.published - +a.data.published || b.id.localeCompare(a.id, "tr")),
);

export const serviceIds = [
  "web-sitesi-tasarimi",
  "android-uygulama-gelistirme",
  "samsun-web-tasarim",
] as const;
export const getService = cache((id: string) => read<ServiceData>(`pages/${id}.md`));
export const getPage = cache((id: string) => read<Record<string, never>>(`pages/${id}.md`));

/** Görselin gerçek ölçüsü; yer ayırıp sayfa kaymasını önlemek için. */
export const imageSize = cache(async (src: string) => {
  const { width, height } = await sharp(join(process.cwd(), "public", src)).metadata();
  return { width, height };
});

export const statusLabel = {
  live: "Yayında",
  offline: "Şu an yayında değil",
  "in-use": "Kullanımda",
} as const;
export const kindLabel = { android: "Android uygulaması", web: "Web sitesi" } as const;

const longDate = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
export const formatDate = (date: Date) => longDate.format(date);
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
