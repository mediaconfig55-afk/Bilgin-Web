import Link from "next/link";
import { JsonLd, Opening } from "@/components/ui";
import { formatDate, getPosts, isoDate } from "@/lib/content";
import { breadcrumbNode, graph, webPageNode } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

const title = "Yazılar: Web Sitesi ve Uygulama Yaptırma Rehberi | Emre Bilgin";
const description =
  "Web sitesi ya da Android uygulama yaptırmadan önce işine yarayacak yazılar. Fiyatı ne belirler, teklif alırken ne sorulur, Google’da nasıl bulunursun?";
export const metadata = pageMeta({ path: "/yazilar/", title, description, og: "yazilar" });
const crumbs = [
  { name: "Ana sayfa", href: "/" },
  { name: "Yazılar", href: "/yazilar/" },
];

export default function Posts() {
  const posts = getPosts();
  return (
    <>
      <JsonLd
        data={graph(
          webPageNode({ path: "/yazilar/", title, description, type: "CollectionPage", crumbs }),
          breadcrumbNode("/yazilar/", crumbs),
          {
            "@type": "ItemList",
            "@id": `${absoluteUrl("/yazilar/")}#liste`,
            itemListElement: posts.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absoluteUrl(`/yazilar/${p.id}/`),
              name: p.data.title,
            })),
          },
        )}
      />
      <Opening
        crumbs={crumbs}
        title="Yaptırmadan önce oku"
        lede="Web sitesi ya da uygulama yaptırmayı düşünen işletme sahipleri için, teknik terim kullanmadan yazdım."
        color="#3d4f16"
      />
      <ul className="wrap section posts" role="list">
        {posts.map((p) => (
          <li key={p.id}>
            <Link href={`/yazilar/${p.id}/`}>
              <h2>{p.data.title}</h2>
              <p>{p.data.description}</p>
              <time dateTime={isoDate(p.data.published)}>{formatDate(p.data.published)}</time>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
