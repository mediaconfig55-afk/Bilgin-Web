import type { Metadata } from "next";
import { absoluteUrl, site } from "./site";

export function pageMeta(opts: {
  path: string;
  title: string;
  description: string;
  og?: string;
  article?: { published: Date; updated?: Date };
}): Metadata {
  const image = {
    url: absoluteUrl(`/og/${opts.og ?? "varsayilan"}/`),
    width: 1200,
    height: 630,
    alt: opts.title,
  };
  const shared = {
    title: opts.title,
    description: opts.description,
    url: absoluteUrl(opts.path),
    siteName: site.name,
    locale: site.locale,
    images: [image],
  };
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: absoluteUrl(opts.path) },
    openGraph: opts.article
      ? {
          ...shared,
          type: "article",
          publishedTime: opts.article.published.toISOString(),
          modifiedTime: (opts.article.updated ?? opts.article.published).toISOString(),
        }
      : { ...shared, type: "website" },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [image.url],
    },
  };
}
