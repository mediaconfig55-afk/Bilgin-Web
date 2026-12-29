// Ana sayfadaki dalış: kamera sırayla her ekranın içinden geçip bir sonrakine varıyor.
// Zemin baştan sona aynı; değişen tek şey ekrandaki iş.
export interface World {
  id: string;
  device: "phone" | "pane";
  texture: string;
}

export const worlds: World[] = [
  { id: "ayik-sofor", device: "phone", texture: "/scene/ayik-sofor.webp" },
  { id: "defne-organizasyon", device: "pane", texture: "/scene/defne-organizasyon.webp" },
  { id: "hatirlat", device: "phone", texture: "/scene/hatirlat.webp" },
];

/** Sahnenin zemini ve cihazın arkasındaki ışık. CSS'teki --ground ile aynı olmalı. */
export const ground = { base: "#edf1f0", light: "#ffffff" };

/** Dalış bittikten sonra, sıradaki bölüm yükselirken geçen pay (ekran boyu). CSS'teki -55lvh ile aynı. */
export const outro = 0.55;

/** Bir ekranın kaydırma payı içindeki anlar (0-1). */
export const beat = { arrive: 0.24, leave: 0.54 } as const;
