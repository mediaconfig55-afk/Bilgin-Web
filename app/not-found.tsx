import { Button, Opening } from "@/components/ui";

export const metadata = {
  title: "Sayfa bulunamadı | Emre Bilgin",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Opening
      crumbs={[
        { name: "Ana sayfa", href: "/" },
        { name: "Sayfa bulunamadı", href: "/404/" },
      ]}
      title="Bu adreste bir sayfa yok"
      lede="Bağlantı eskimiş ya da adres yanlış yazılmış olabilir. Aradığın şey büyük ihtimalle işlerin arasında."
    >
      <Button href="/isler/">İşleri gör</Button>
      <Button href="/" tone="clear">
        Ana sayfaya dön
      </Button>
    </Opening>
  );
}
