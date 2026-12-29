import type { MetadataRoute } from "next";
import { getPosts, getWork, serviceIds } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/",
    ...serviceIds.map((id) => `/${id}/`),
    "/isler/",
    "/yazilar/",
    "/hakkimda/",
    "/iletisim/",
    "/gizlilik/",
  ];
  return [
    ...pages.map((path) => ({ url: absoluteUrl(path) })),
    ...getWork().map((w) => ({
      url: absoluteUrl(`/isler/${w.id}/`),
      images: [absoluteUrl(w.data.cover)],
    })),
    ...getPosts().map((p) => ({
      url: absoluteUrl(`/yazilar/${p.id}/`),
      lastModified: p.data.updated ?? p.data.published,
    })),
  ];
}
