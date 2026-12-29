// Ana sayfadaki dalış: her dünya bir proje, her projenin kendi derin rengi var.
// Kamera sırayla her ekranın içinden geçip bir sonraki dünyaya giriyor.
export type PropKind = "pin" | "pill" | "petal" | "coin";

export interface World {
  id: string;
  device: "phone" | "pane";
  texture: string;
  color: string;
  /** Ekranın çevresinden yayılan ışık; rengin kendi tonunda, daha açık. */
  glow: string;
  prop: PropKind;
  props: [string, string];
}

export const worlds: World[] = [
  {
    id: "ayik-sofor",
    device: "phone",
    texture: "/scene/ayik-sofor.webp",
    color: "#0b4a45",
    glow: "#12806f",
    prop: "pin",
    props: ["#ffb454", "#f4ead8"],
  },
  {
    id: "hatirlat",
    device: "phone",
    texture: "/scene/hatirlat.webp",
    color: "#3d4f16",
    glow: "#5f7c19",
    prop: "pill",
    props: ["#c9ee5a", "#f6f4e6"],
  },
  {
    id: "defne-organizasyon",
    device: "pane",
    texture: "/scene/defne-organizasyon.webp",
    color: "#6b1f36",
    glow: "#b03f5e",
    prop: "petal",
    props: ["#f4b9c4", "#f9dcd6"],
  },
  {
    id: "finans",
    device: "phone",
    texture: "/scene/finans.webp",
    color: "#87390f",
    glow: "#c05c14",
    prop: "coin",
    props: ["#ffc24a", "#ffdf94"],
  },
];

/** Dalışın sonunda ulaşılan aydınlık; sayfanın geri kalanının zemini. */
export const surface = "#e6eeeb";

/** Bir dünyanın kaydırma payı içindeki anlar (0-1). */
export const beat = { arrive: 0.26, leave: 0.56 } as const;

export const workColors: Record<string, string> = {
  ...Object.fromEntries(worlds.map((w) => [w.id, w.color])),
  "ikon-klima": "#12406e",
  "majka-artisan": "#5b3417",
  "dijital-davetiye": "#6a4a12",
};
