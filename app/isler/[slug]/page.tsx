import Link from "next/link";
import type { CSSProperties } from "react";
import { Button, Device, JsonLd, Opening, Prose, Shot } from "@/components/ui";
import { getWork, getWorkById, kindLabel, statusLabel } from "@/lib/content";
import { breadcrumbNode, graph, personNode, webPageNode, workNode } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { absoluteUrl, whatsappUrl } from "@/lib/site";
import { workColors } from "@/lib/worlds";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getWork().map((w) => ({ slug: w.id }));

const titleOf = (id: string) => {
  const { title, short } = getWorkById(id).data;
  return `${title}: ${short} | Emre Bilgin`;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return pageMeta({
    path: `/isler/${slug}/`,
    title: titleOf(slug),
    description: getWorkById(slug).data.description,
    og: slug,
  });
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const all = getWork();
  const work = getWorkById(slug);
  const next = all[(all.findIndex((w) => w.id === slug) + 1) % all.length];
  const d = work.data;
  const app = d.kind === "android";
  const path = `/isler/${slug}/`;
  const color = workColors[slug];
  const crumbs = [
    { name: "Ana sayfa", href: "/" },
    { name: "İşler", href: "/isler/" },
    { name: d.title, href: path },
  ];

  // Telefon ekranları sahnede yan yana; mağaza görselleri ve geniş ekranlar galeride.
  const phones = d.shots.filter((s) => s.frame === "phone");
  const beside = app && !d.screen ? phones.slice(0, 2) : [];
  const front = app ? undefined : phones[0];
  const gallery = d.shots.filter((s) => !beside.includes(s) && s !== front);

  const facts = [
    ["Ne", kindLabel[d.kind]],
    ["Alan", d.category],
    ["Durum", statusLabel[d.status]],
    ...(d.client ? [["Müşteri", d.client]] : []),
    ...(d.location ? [["Yer", d.location]] : []),
    ["Yıl", String(d.year)],
  ];

  return (
    <article>
      <JsonLd
        data={graph(
          webPageNode({ path, title: titleOf(slug), description: d.description, crumbs }),
          breadcrumbNode(path, crumbs),
          workNode(work, absoluteUrl(`/og/${slug}/`)),
          personNode(),
        )}
      />
      <Opening crumbs={crumbs} title={d.title} lede={d.tagline} color={color}>
        {d.playUrl && <Button href={d.playUrl}>Google Play’de aç</Button>}
        {d.liveUrl && <Button href={d.liveUrl}>Siteyi aç</Button>}
        {d.links?.map((l) => (
          <Button key={l.href} href={l.href} tone="clear">
            {l.label}
          </Button>
        ))}
      </Opening>

      <div className="showcase" style={{ "--world": color } as CSSProperties}>
        <div className={`wrap showcase__in showcase__in--${d.kind}`}>
          {beside[0] && (
            <div className="showcase__left">
              <Device
                work={work}
                src={beside[0].src}
                alt={beside[0].alt}
                sizes="(min-width: 48rem) 16rem, 34vw"
              />
            </div>
          )}
          <div className="showcase__main">
            <Device
              work={work}
              priority
              sizes={app ? "(min-width: 48rem) 20rem, 60vw" : "(min-width: 80rem) 68rem, 90vw"}
            />
          </div>
          {beside[1] && (
            <div className="showcase__right">
              <Device
                work={work}
                src={beside[1].src}
                alt={beside[1].alt}
                sizes="(min-width: 48rem) 16rem, 34vw"
              />
            </div>
          )}
          {front && (
            <div className="showcase__front">
              <span className="device device--phone">
                <Shot src={front.src} alt={front.alt} sizes="(min-width: 48rem) 14rem, 28vw" />
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="wrap section split">
        <dl className="facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div>
            <dt>Hizmet</dt>
            <dd>
              <Link href={app ? "/android-uygulama-gelistirme/" : "/web-sitesi-tasarimi/"}>
                {app ? "Android uygulama geliştirme" : "Web sitesi tasarımı"}
              </Link>
            </dd>
          </div>
        </dl>
        <Prose html={work.html} />
      </div>

      {gallery.length > 0 && (
        <div className="wrap gallery">
          {gallery.map((shot) => (
            <figure key={shot.src} className={shot.frame === "phone" ? undefined : "is-wide"}>
              <Shot
                src={shot.src}
                alt={shot.alt}
                sizes={
                  shot.frame === "phone"
                    ? "(min-width: 62rem) 19rem, 46vw"
                    : "(min-width: 80rem) 78rem, 92vw"
                }
              />
              {shot.caption && <figcaption>{shot.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      <nav className="wrap next" aria-label="Sonraki iş">
        <Link href={`/isler/${next.id}/`}>
          <span>Sıradaki iş</span>
          <strong>{next.data.title}</strong>
        </Link>
        <Button href={whatsappUrl(`Merhaba Emre, ${d.title} projesini gördüm.`)}>
          Benzerini konuşalım
        </Button>
      </nav>
    </article>
  );
}
