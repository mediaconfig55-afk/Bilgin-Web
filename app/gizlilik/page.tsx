import { JsonLd, Opening, Prose } from "@/components/ui";
import { formatDate, getPage, isoDate } from "@/lib/content";
import { breadcrumbNode, graph, webPageNode } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

const updated = new Date("2026-12-29");
const title = "Gizlilik | Emre Bilgin";
const description =
  "Bu sitede çerez, analitik ya da reklam izleme kodu yok. İletişim sırasında paylaştığın bilgilerin nasıl kullanıldığı ve KVKK kapsamındaki hakların.";
export const metadata = pageMeta({ path: "/gizlilik/", title, description, og: "gizlilik" });
const crumbs = [
  { name: "Ana sayfa", href: "/" },
  { name: "Gizlilik", href: "/gizlilik/" },
];

export default function Privacy() {
  return (
    <>
      <JsonLd
        data={graph(
          webPageNode({ path: "/gizlilik/", title, description, crumbs }),
          breadcrumbNode("/gizlilik/", crumbs),
        )}
      />
      <Opening
        crumbs={crumbs}
        title="Gizlilik"
        lede={
          <>
            Kısaca: bu site seni izlemiyor. Son güncelleme:{" "}
            <time dateTime={isoDate(updated)}>{formatDate(updated)}</time>.
          </>
        }
      />
      <div className="wrap section">
        <Prose html={getPage("gizlilik").html} />
      </div>
    </>
  );
}
