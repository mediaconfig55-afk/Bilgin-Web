import { Button, JsonLd, Opening } from "@/components/ui";
import { breadcrumbNode, graph, personNode, webPageNode } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { absoluteUrl, site, whatsappUrl } from "@/lib/site";

const title = "İletişim: Web Sitesi ve Uygulama Teklifi | Emre Bilgin";
const description =
  "Android uygulaması ya da web sitesi için WhatsApp, telefon veya e-posta. Samsun’da yüz yüze, Türkiye geneli uzaktan.";
export const metadata = pageMeta({ path: "/iletisim/", title, description, og: "iletisim" });
const crumbs = [
  { name: "Ana sayfa", href: "/" },
  { name: "İletişim", href: "/iletisim/" },
];
const channels = [
  {
    label: "WhatsApp",
    value: site.phoneDisplay,
    href: whatsappUrl(),
    note: "En hızlısı. Yazılı ya da sesli mesaj at.",
  },
  {
    label: "Telefon",
    value: site.phoneDisplay,
    href: `tel:${site.phone}`,
    note: "Açamazsam geri dönüyorum.",
  },
  {
    label: "E-posta",
    value: site.email,
    href: `mailto:${site.email}`,
    note: "Uzun anlatım ve dosya için.",
  },
];

export default function Contact() {
  return (
    <>
      <JsonLd
        data={graph(
          {
            ...webPageNode({ path: "/iletisim/", title, description, type: "ContactPage", crumbs }),
            about: { "@id": absoluteUrl("/#hizmet") },
          },
          personNode(),
          breadcrumbNode("/iletisim/", crumbs),
        )}
      />
      <Opening
        crumbs={crumbs}
        title="Fikrini anlat, gerisini ben çıkarayım"
        lede="Ne yapmak istediğini iki üç cümleyle yaz. Ne kadar süreceğini ve ne tutacağını yazılı göndereyim."
      >
        <Button href={whatsappUrl()}>WhatsApp’tan yaz</Button>
      </Opening>
      <div className="wrap section contact">
        <ul className="channels" role="list">
          {channels.map((c) => (
            <li key={c.label}>
              <p>{c.label}</p>
              <a href={c.href}>{c.value}</a>
              <p>{c.note}</p>
            </li>
          ))}
          <li>
            <p>Nerede</p>
            <strong>Samsun</strong>
            <p>Buradaysan yüz yüze; değilsen uzaktan çalışıyoruz.</p>
          </li>
        </ul>
        <section className="brief" aria-labelledby="brief">
          <h2 id="brief">Mesajda şunlar olsun</h2>
          <ul>
            <li>
              <strong>Ne istiyorsun.</strong> “Müşterilerim telefondan randevu alsın” yeter.
            </li>
            <li>
              <strong>Kim kullanacak.</strong> Müşterilerin mi, çalışanların mı?
            </li>
            <li>
              <strong>Beğendiğin bir örnek.</strong> Varsa bağlantısı çok iş görür.
            </li>
            <li>
              <strong>Tarih.</strong> Yetişmesi gereken bir gün varsa.
            </li>
          </ul>
          <p>Bütçen belliyse yaz, kapsamı ona göre önereyim. Belli değilse de sorun yok.</p>
        </section>
      </div>
    </>
  );
}
