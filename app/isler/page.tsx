import { JsonLd, Opening, WorkGrid } from "@/components/ui";
import { getWork } from "@/lib/content";
import { breadcrumbNode, graph, webPageNode } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

const title = "İşler: Web Siteleri ve Android Uygulamaları | Emre Bilgin";
const description =
  "Google Play’de yayında olan Android uygulamaları ve işletmeler için hazırladığım web siteleri. Ekran görüntüleri gerçek sürümlerden.";
export const metadata = pageMeta({ path: "/isler/", title, description, og: "isler" });
const crumbs = [
  { name: "Ana sayfa", href: "/" },
  { name: "İşler", href: "/isler/" },
];

export default function WorkIndex() {
  const work = getWork();
  const apps = work.filter((w) => w.data.kind === "android");
  const sites = work.filter((w) => w.data.kind === "web");
  return (
    <>
      <JsonLd
        data={graph(
          webPageNode({ path: "/isler/", title, description, type: "CollectionPage", crumbs }),
          breadcrumbNode("/isler/", crumbs),
          {
            "@type": "ItemList",
            "@id": `${absoluteUrl("/isler/")}#liste`,
            itemListElement: work.map((w, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absoluteUrl(`/isler/${w.id}/`),
              name: w.data.title,
            })),
          },
        )}
      />
      <Opening
        crumbs={crumbs}
        title={`${apps.length} uygulama, ${sites.length} web projesi`}
        lede="Her birinin sayfasında ne işe yaradığını ve ekranlarını görürsün. Görüntüler gerçek sürümlerden alındı."
      />
      <section className="section" aria-labelledby="uygulamalar">
        <div className="wrap">
          <h2 id="uygulamalar" className="title">
            Google Play’de yayında
          </h2>
          <WorkGrid items={apps} />
        </div>
      </section>
      <section className="section section--tight" aria-labelledby="siteler">
        <div className="wrap">
          <h2 id="siteler" className="title">
            İşletmeler için hazırladığım siteler
          </h2>
          <WorkGrid items={sites} />
        </div>
      </section>
    </>
  );
}
