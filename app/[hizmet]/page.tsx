import Link from "next/link";
import { Button, Faq, JsonLd, Opening, Prose, WorkGrid } from "@/components/ui";
import { getService, getWorkById, serviceIds } from "@/lib/content";
import {
  breadcrumbNode,
  businessNode,
  faqNode,
  graph,
  personNode,
  serviceNode,
  webPageNode,
} from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { whatsappUrl } from "@/lib/site";

type Props = { params: Promise<{ hizmet: string }> };
const colors: Record<string, string> = {
  "web-sitesi-tasarimi": "#6b1f36",
  "android-uygulama-gelistirme": "#87390f",
};

export const dynamicParams = false;
export const generateStaticParams = () => serviceIds.map((hizmet) => ({ hizmet }));

export async function generateMetadata({ params }: Props) {
  const { hizmet } = await params;
  const { title, description } = getService(hizmet).data;
  return pageMeta({ path: `/${hizmet}/`, title, description, og: hizmet });
}

export default async function ServicePage({ params }: Props) {
  const { hizmet } = await params;
  const { data: d, html } = getService(hizmet);
  const path = `/${hizmet}/`;
  const crumbs = [
    { name: "Ana sayfa", href: "/" },
    { name: d.heading, href: path },
  ];
  return (
    <>
      <JsonLd
        data={graph(
          webPageNode({ path, title: d.title, description: d.description, crumbs }),
          breadcrumbNode(path, crumbs),
          serviceNode({
            path,
            name: d.heading,
            serviceType: d.serviceType,
            description: d.description,
          }),
          businessNode(),
          personNode(),
          faqNode(path, d.faqs),
        )}
      />
      <Opening crumbs={crumbs} title={d.heading} lede={d.lede} color={colors[hizmet]}>
        <Button href={whatsappUrl(d.message)}>WhatsApp’tan yaz</Button>
        <Button href="#ornekler" tone="clear">
          Örnekleri gör
        </Button>
      </Opening>
      <div className="wrap section split">
        <aside className="side">
          <nav aria-label="İlgili sayfalar">
            <h2>İlgili sayfalar</h2>
            <ul role="list">
              {d.related.map((r) => (
                <li key={r.href}>
                  <Link href={r.href}>{r.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <Prose html={html} />
      </div>
      <section className="section section--night" id="ornekler" aria-labelledby="ornek">
        <div className="wrap">
          <h2 id="ornek" className="title">
            {d.workTitle}
          </h2>
          <WorkGrid items={d.work.map(getWorkById)} />
        </div>
      </section>
      <section className="section" aria-labelledby="sss">
        <div className="wrap split">
          <h2 id="sss" className="title">
            Sık sorulanlar
          </h2>
          <Faq items={d.faqs} />
        </div>
      </section>
    </>
  );
}
