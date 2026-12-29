import Link from "next/link";
import { Button, JsonLd, Opening, Prose } from "@/components/ui";
import { formatDate, getPosts, isoDate } from "@/lib/content";
import { articleNode, breadcrumbNode, graph, personNode, webPageNode } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { absoluteUrl, site, whatsappUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map((p) => ({ slug: p.id }));
const find = (slug: string) => getPosts().find((p) => p.id === slug)!;
const titleOf = (slug: string) => {
  const { seoTitle, title } = find(slug).data;
  return `${seoTitle ?? title} | Emre Bilgin`;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { description, published, updated } = find(slug).data;
  return pageMeta({
    path: `/yazilar/${slug}/`,
    title: titleOf(slug),
    description,
    og: slug,
    article: { published, updated },
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = find(slug);
  const d = post.data;
  const path = `/yazilar/${slug}/`;
  const crumbs = [
    { name: "Ana sayfa", href: "/" },
    { name: "Yazılar", href: "/yazilar/" },
    { name: d.title, href: path },
  ];
  return (
    <article className="is-post">
      <JsonLd
        data={graph(
          webPageNode({ path, title: titleOf(slug), description: d.description, crumbs }),
          breadcrumbNode(path, crumbs),
          personNode(),
          articleNode({
            path,
            title: d.title,
            description: d.description,
            published: d.published,
            updated: d.updated,
            image: absoluteUrl(`/og/${slug}/`),
          }),
        )}
      />
      <Opening
        crumbs={crumbs}
        title={d.title}
        color="#3d4f16"
        lede={
          <>
            Yazan <Link href="/hakkimda/">{site.name}</Link>,{" "}
            <time dateTime={isoDate(d.published)}>{formatDate(d.published)}</time>
          </>
        }
      />
      <div className="wrap section split">
        <aside className="side">
          <nav aria-label="Bu yazıda">
            <h2>Bu yazıda</h2>
            <ul role="list">
              {post.headings.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <div>
          <Prose html={post.html} />
          <div className="actions">
            <Button href={whatsappUrl(`Merhaba Emre, “${d.title}” yazını okudum.`)}>
              WhatsApp’tan sor
            </Button>
            <Button href={d.service} tone="clear">
              Hizmeti incele
            </Button>
          </div>
        </div>
      </div>
      <aside className="wrap section section--tight" aria-labelledby="diger">
        <h2 id="diger" className="title title--small">
          Diğer yazılar
        </h2>
        <ul className="more" role="list">
          {getPosts()
            .filter((p) => p.id !== slug)
            .map((p) => (
              <li key={p.id}>
                <Link href={`/yazilar/${p.id}/`}>{p.data.title}</Link>
              </li>
            ))}
        </ul>
      </aside>
    </article>
  );
}
