import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { kindLabel } from "../../lib/format";
import { renderOgImage, type OgCard } from "../../lib/og";

export const getStaticPaths = (async () => {
  const cards: OgCard[] = [
    {
      slug: "varsayilan",
      kicker: "Samsun",
      title: "Web sitesi tasarımı ve Android uygulaması yapıyorum.",
      subtitle: "Samsun’dan, tasarımdan yayına tek elden.",
    },
    {
      slug: "isler",
      kicker: "İşler",
      title: "Android uygulamaları ve web siteleri",
      subtitle: "HatırLat, Finans, Ayık Şoför, Defne Organizasyon ve diğerleri",
    },
    {
      slug: "iletisim",
      kicker: "İletişim",
      title: "Fikrini anlat, gerisini ben çıkarayım.",
      subtitle: "WhatsApp, telefon ya da e-posta",
    },
    {
      slug: "gizlilik",
      kicker: "Gizlilik",
      title: "Gizlilik",
      subtitle: "Bu sitede çerez ve izleme kodu yok",
    },
    {
      slug: "web-sitesi-tasarimi",
      kicker: "Hizmet",
      title: "Web sitesi tasarımı",
      subtitle: "Telefonda hızlı açılan, Google’da bulunan siteler",
    },
    {
      slug: "android-uygulama-gelistirme",
      kicker: "Hizmet",
      title: "Android uygulama geliştirme",
      subtitle: "Ekran tasarımından Google Play’e",
    },
    {
      slug: "samsun-web-tasarim",
      kicker: "Samsun",
      title: "Samsun web tasarım",
      subtitle: "İşletmene özel site, yüz yüze görüşme",
    },
    {
      slug: "hakkimda",
      kicker: "Hakkımda",
      title: "Emre Bilgin",
      subtitle: "Samsun’da web ve Android geliştirici",
    },
    {
      slug: "yazilar",
      kicker: "Yazılar",
      title: "Yaptırmadan önce oku",
      subtitle: "Web sitesi ve uygulama yaptırma rehberi",
    },
  ];

  for (const entry of await getCollection("work")) {
    cards.push({
      slug: entry.id,
      kicker: kindLabel[entry.data.kind],
      title: entry.data.title,
      subtitle: entry.data.short,
    });
  }

  for (const post of await getCollection("posts")) {
    cards.push({ slug: post.id, kicker: "Yazı", title: post.data.title });
  }

  return cards.map((card) => ({ params: { slug: card.slug }, props: { card } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { card } = props as { card: OgCard };
  const png = await renderOgImage(card);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
