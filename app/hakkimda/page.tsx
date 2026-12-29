import Link from "next/link";
import { JsonLd, Opening, WorkGrid } from "@/components/ui";
import { getWork } from "@/lib/content";
import { breadcrumbNode, graph, personNode, webPageNode } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";

const title = "Hakkımda: Samsun’da Web ve Android Geliştirici | Emre Bilgin";
const description =
  "Ben Emre Bilgin. Samsun’da yaşıyorum, işletmeler için web sitesi ve Android uygulaması yapıyorum. Nasıl çalıştığım ve Google Play’de yayında olan uygulamalarım.";
export const metadata = pageMeta({ path: "/hakkimda/", title, description, og: "hakkimda" });
const crumbs = [
  { name: "Ana sayfa", href: "/" },
  { name: "Hakkımda", href: "/hakkimda/" },
];
const principles = [
  [
    "Önce kullanan kişi",
    "Bir ekranın ne kadar güzel olduğundan önce, gece yarısı yorgun birinin onu anlayıp anlamayacağına bakıyorum.",
  ],
  [
    "Kişisel bilgiye saygı",
    "HatırLat ve Finans üyelik istemiyor, kayıtları telefonda tutuyor. Bir bilgi dışarı çıkacaksa bunun bir sebebi olmalı.",
  ],
  [
    "Önce işe yarayan kısım",
    "İlk sürümde her şeyi değil, asıl işi yapan bölümü yayına alıyorum. Gerisini kullananlara bakarak ekliyoruz.",
  ],
  [
    "Yazılı ve açık",
    "Kapsam, fiyat ve değişiklikler yazılı. Bir şeyi yapmamak daha doğruysa bunu baştan söylüyorum.",
  ],
];

export default function About() {
  return (
    <>
      <JsonLd
        data={graph(
          {
            ...webPageNode({ path: "/hakkimda/", title, description, type: "ProfilePage", crumbs }),
            mainEntity: { "@id": absoluteUrl("/#emre-bilgin") },
          },
          personNode(),
          breadcrumbNode("/hakkimda/", crumbs),
        )}
      />
      <Opening crumbs={crumbs} title="Ben Emre Bilgin, Samsun’dan çalışıyorum" />
      <div className="wrap section">
        <div className="prose prose--large">
          <p>
            İşletmeler için <Link href="/web-sitesi-tasarimi/">web sitesi</Link> ve{" "}
            <Link href="/android-uygulama-gelistirme/">Android uygulaması</Link> yapıyorum. Bir
            hatırlatıcı, bir gelir gider uygulaması ve Samsun’daki bir özel şoför hizmetinin çağrı
            uygulaması Google Play’de yayında. Ekranlarını, mağaza sayfalarını ve güncellemelerini
            ben hazırlıyorum.
          </p>
          <p>
            Samsun’daki bir organizasyon firmasının sitesini, iki işletme için ürün ve marka
            sitelerini ve kare kodlu bir düğün davetiyesini de yaptım.
          </p>
          <p>
            Benimle çalışırken arada bir ekip ya da müşteri temsilcisi yok. İlk mesajını okuyan,
            teklifi yazan, işi yapan ve yayına çıkaran aynı kişi. Google Play’deki geliştirici adım{" "}
            <a href={site.playDeveloper.url}>{site.playDeveloper.name}</a>.
          </p>
        </div>
      </div>
      <section className="section section--night" aria-labelledby="ilke">
        <div className="wrap">
          <h2 id="ilke" className="title">
            Nasıl çalışırım
          </h2>
          <ul className="principles" role="list">
            {principles.map(([name, text]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section" aria-labelledby="uygulama">
        <div className="wrap">
          <h2 id="uygulama" className="title">
            Yayındaki uygulamalarım
          </h2>
          <WorkGrid items={getWork().filter((w) => w.data.kind === "android")} />
        </div>
      </section>
    </>
  );
}
