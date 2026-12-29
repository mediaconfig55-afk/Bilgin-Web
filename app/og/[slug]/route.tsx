// Sayfa başına paylaşım görseli (1200×630). Derlemede bir kez üretiliyor.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getPosts, getService, getWork, serviceIds } from "@/lib/content";
import { workColors } from "@/lib/worlds";

interface Card {
  title: string;
  subtitle: string;
  color?: string;
}

const cards = (): Record<string, Card> => ({
  varsayilan: {
    title: "Web sitesi ve Android uygulaması yapıyorum",
    subtitle: "Samsun’dan, tasarımdan yayına tek elden",
  },
  isler: {
    title: "Uygulamalar ve web siteleri",
    subtitle: "HatırLat, Finans, Ayık Şoför, Defne ve diğerleri",
  },
  yazilar: {
    title: "Yaptırmadan önce oku",
    subtitle: "Web sitesi ve uygulama yaptırma rehberi",
    color: "#3d4f16",
  },
  hakkimda: { title: "Emre Bilgin", subtitle: "Samsun’da web ve Android geliştirici" },
  iletisim: {
    title: "Fikrini anlat, gerisini ben çıkarayım",
    subtitle: "WhatsApp, telefon ya da e-posta",
  },
  gizlilik: { title: "Gizlilik", subtitle: "Bu sitede çerez ve izleme kodu yok" },
  ...Object.fromEntries(
    serviceIds.map((id) => [
      id,
      { title: getService(id).data.heading, subtitle: "Emre Bilgin, Samsun" },
    ]),
  ),
  ...Object.fromEntries(
    getWork().map((w) => [
      w.id,
      { title: w.data.title, subtitle: w.data.short, color: workColors[w.id] },
    ]),
  ),
  ...Object.fromEntries(
    getPosts().map((p) => [
      p.id,
      { title: p.data.title, subtitle: "Emre Bilgin’in yazısı", color: "#3d4f16" },
    ]),
  ),
});

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(cards()).map((slug) => ({ slug }));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const card = cards()[(await params).slug];
  const font = (name: string) => readFile(join(process.cwd(), "assets/og", name));
  const [regular, bold] = await Promise.all([font("plex-sans-400.ttf"), font("plex-sans-600.ttf")]);
  const color = card.color ?? "#0b4a45";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: color,
        color: "#fff",
        fontFamily: "Plex",
      }}
    >
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 520 + i * 75,
            top: 40 + i * 62,
            width: 640 - i * 150,
            height: 550 - i * 124,
            borderRadius: 60 - i * 12,
            border: `${12 - i * 2}px solid rgba(255,255,255,${0.09 + i * 0.05})`,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 803,
          top: 262,
          width: 74,
          height: 106,
          borderRadius: 14,
          backgroundColor: "#ffb454",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          width: 860,
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 600 }}>Emre Bilgin</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: card.title.length > 38 ? 62 : 80,
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: -2,
              width: 660,
            }}
          >
            {card.title}
          </div>
          <div style={{ marginTop: 24, fontSize: 29, width: 640 }}>{card.subtitle}</div>
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Plex", data: regular, weight: 400 },
        { name: "Plex", data: bold, weight: 600 },
      ],
    },
  );
}
