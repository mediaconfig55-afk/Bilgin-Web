import type { CSSProperties } from "react";
import Link from "next/link";
import { Dive } from "@/components/Dive";
import { Button, Device, Faq, JsonLd, WorkGrid } from "@/components/ui";
import { getWorkById } from "@/lib/content";
import { businessNode, faqNode, graph, personNode, webPageNode, websiteNode } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { whatsappUrl } from "@/lib/site";
import { worlds } from "@/lib/worlds";

const title = "Samsun Web Tasarım ve Android Uygulama | Emre Bilgin";
const description =
  "Samsun’da web sitesi tasarımı ve Android uygulaması yapıyorum. Tasarımdan yayına tek kişiyle çalış, Google’da bulunan ve telefonda hızlı açılan bir sitenin sahibi ol.";
export const metadata = pageMeta({ path: "/", title, description });

const services = [
  {
    href: "/web-sitesi-tasarimi/",
    name: "Web sitesi tasarımı",
    text: "Kurumsal site, ürün kataloğu ya da tanıtım sayfası. Telefonda hızlı açılır, Google’da bulunur, ziyaretçiyi tek dokunuşla sana getirir.",
    items: [
      "İşine göre çizilen tasarım, hazır tema yok",
      "Her hizmetin için ayrı sayfa",
      "Alan adı ve yayın kurulumu",
      "Sonradan kolay güncellenen yapı",
    ],
    link: "Web sitesi tasarımını incele",
    work: "defne-organizasyon",
    color: "#6b1f36",
  },
  {
    href: "/android-uygulama-gelistirme/",
    name: "Android uygulaması",
    text: "Fikrini telefonda çalışan bir uygulamaya çeviriyorum. Ekran tasarımından Google Play’e yüklemeye kadar işin tamamı bende.",
    items: [
      "Ekran tasarımı ve kullanım akışı",
      "Bildirim, internetsiz çalışma, ödeme",
      "Google Play’e yükleme ve mağaza metinleri",
      "Yayından sonra düzeltme ve güncelleme",
    ],
    link: "Uygulama sürecini incele",
    work: "finans",
    color: "#87390f",
  },
];

const steps = [
  [
    "Anlatıyorsun",
    "WhatsApp’tan birkaç cümle yeter. Ne istediğini, kimin kullanacağını ve elindeki malzemeyi konuşuyoruz.",
  ],
  [
    "Teklifi görüyorsun",
    "Ne yapılacağını madde madde yazıyorum. Fiyat ve teslim tarihi bu listeye göre çıkıyor.",
  ],
  [
    "Kendin deniyorsun",
    "Uygulamayı bitmeden telefonuna kuruyorum, siteyi önizleme adresinden açıyorsun. Beğenmediğin yeri erkenden söylüyorsun.",
  ],
  [
    "Yayına alıyorum",
    "Google Play’e yükleme ya da siteyi alan adına bağlama bende. Sonradan çıkan hataları düzeltiyorum.",
  ],
];

const faqs = [
  {
    q: "Web sitesi ya da uygulama ne kadara yapılıyor?",
    a: "Fiyatı en çok sayfa ya da ekran sayısı, üyelik ve ödeme gerekip gerekmediği ve içeriğin hazır olup olmadığı belirliyor. Hazır fiyat listesi vermiyorum; kısa bir görüşmeden sonra kalem kalem yazılı teklif hazırlıyorum.",
  },
  {
    q: "Samsun dışından da çalışıyor musun?",
    a: "Evet. Samsun’daysan yüz yüze görüşebiliyoruz. Başka bir şehirdeysen WhatsApp, telefon ve görüntülü görüşmeyle aynı şekilde ilerliyoruz.",
  },
  {
    q: "Bana web sitesi mi lazım, uygulama mı?",
    a: "Yeni müşteri seni Google’da arıyorsa önce web sitesi. Aynı müşteri sana sık sık dönüyorsa ve telefondan hızlıca bir şey yapması gerekiyorsa uygulama işe yarıyor. Emin değilsen anlat, birlikte karar verelim.",
  },
  {
    q: "Yazılarım ve fotoğraflarım hazır değil, sorun olur mu?",
    a: "Olmaz. Hazırsa daha hızlı ilerliyoruz; değilse sayfalarda ne yazacağını ve hangi fotoğrafların çekileceğini birlikte çıkarıyoruz.",
  },
];

export default function Home() {
  return (
    <>
      <JsonLd
        data={graph(
          websiteNode(),
          personNode(),
          businessNode(),
          webPageNode({ path: "/", title, description }),
          faqNode("/", faqs),
        )}
      />
      <Dive>
        {worlds.map((world, index) => {
          const work = getWorkById(world.id);
          return (
            <section
              key={world.id}
              className="world"
              style={{ "--world": world.color } as CSSProperties}
              aria-labelledby={`dunya-${world.id}`}
            >
              <div className="world__view">
                <div className="wrap world__in">
                  <div className="world__text" data-caption>
                    {index === 0 ? (
                      <>
                        <h1 id={`dunya-${world.id}`}>
                          Samsun’da web sitesi ve Android uygulaması yapıyorum.
                        </h1>
                        <p>
                          İşi alan, tasarlayan, kodlayan ve yayına çıkaran aynı kişi. Kaydır,
                          yaptığım ekranların içine gir.
                        </p>
                        <div className="actions">
                          <Button href={whatsappUrl()}>WhatsApp’tan yaz</Button>
                          <Button href="/isler/" tone="clear">
                            İşleri gör
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h2 id={`dunya-${world.id}`}>{work.data.title}</h2>
                        <p>{work.data.tagline}</p>
                        <div className="actions">
                          <Button href={`/isler/${work.id}/`}>Projeyi incele</Button>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="world__still">
                    <Device work={work} sizes="(min-width: 48rem) 34rem, 80vw" />
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </Dive>

      <section className="section" aria-labelledby="hizmet">
        <div className="wrap">
          <h2 id="hizmet" className="title">
            İki iş yapıyorum, ikisini de baştan sona
          </h2>
          <div className="services">
            {services.map((s) => (
              <article key={s.name} className={`service service--${getWorkById(s.work).data.kind}`}>
                <div className="niche niche--deep" style={{ "--world": s.color } as CSSProperties}>
                  <Device work={getWorkById(s.work)} sizes="(min-width: 62rem) 36rem, 84vw" />
                </div>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                  <ul>
                    {s.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <Link className="link" href={s.href}>
                    {s.link}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--night" aria-labelledby="surec">
        <div className="wrap">
          <h2 id="surec" className="title">
            Dört adımda yayındasın
          </h2>
          <ol className="steps" role="list">
            {steps.map(([name, text], i) => (
              <li key={name}>
                <span className="steps__key" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="diger">
        <div className="wrap">
          <div className="title-row">
            <h2 id="diger" className="title">
              Diğer işler
            </h2>
            <Link className="link" href="/isler/">
              Bütün işleri gör
            </Link>
          </div>
          <WorkGrid items={["ikon-klima", "majka-artisan"].map(getWorkById)} />
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="sss">
        <div className="wrap split">
          <div>
            <h2 id="sss" className="title">
              En çok sorulanlar
            </h2>
            <p className="lede">
              Fiyat konusunu{" "}
              <Link href="/yazilar/web-sitesi-fiyatini-ne-belirler/">
                web sitesi fiyatını ne belirler
              </Link>{" "}
              yazısında ayrıntılı anlattım.
            </p>
          </div>
          <Faq items={faqs} />
        </div>
      </section>
    </>
  );
}
