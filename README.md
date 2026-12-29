# Bilgin Web

Emre Bilgin'in kişisel sitesi. Astro ile kuruldu, Vercel'de yayınlanıyor.

**Yayında:** https://bilgin-web.vercel.app/

## Site nasıl kurulu

| Sayfa                        | Dosya                                                        |
| ---------------------------- | ------------------------------------------------------------ |
| Ana sayfa                    | `src/pages/index.astro`, sahne `src/components/Stage.astro`  |
| Hizmet sayfaları (×3)        | `src/pages/*.astro`, iskelet `src/layouts/ServicePage.astro` |
| İşler listesi ve projeler    | `src/pages/isler/`, içerik `src/content/work/*.md`           |
| Yazılar                      | `src/pages/yazilar/`, içerik `src/content/posts/*.md`        |
| Hakkımda, İletişim, Gizlilik | `src/pages/`                                                 |

Siteye giren kişi işletme sahibi; teknik terim kullanılmıyor. Bir metin ekleyeceksen
ölçüt şu: **bilgisayarla arası olmayan bir esnaf bunu ilk okuyuşta anlıyor mu?**
Anlamıyorsa o cümle siteye girmez.

## Yeni proje eklemek

`src/content/work/` içine bir `.md` dosyası aç. Frontmatter alanları
`src/content.config.ts` içinde tanımlı; `order` sıralamayı belirliyor (küçük olan önce).
Görseller `src/assets/work/<proje>/` altına konuyor ve frontmatter'dan göreli yolla
bağlanıyor.

`tone`, projenin sahne zemin rengi. Telefon çerçevesine kapaktan farklı bir ekran girecekse
`screen` alanına veriliyor.

## Yeni yazı eklemek

`src/content/posts/` içine bir `.md` dosyası aç. Başlık, açıklama (70-170 karakter), tarih ve
ilgili hizmet sayfası yeterli; liste, site haritası, paylaşım görseli ve yapılandırılmış veri
kendiliğinden oluşuyor.

## Hareket

- Açılış sahnesi CSS 3B dönüşümleriyle çiziliyor; imleç ve kaydırmayla derinlik kazanıyor.
- Hizmetler bölümündeki çerçeve tarayıcıdan telefona dönüşüyor.
- Karttan proje sayfasına geçişte sahne taşınıyor (tarayıcının kendi View Transitions desteği).
- Hepsi telefonun "animasyonları azalt" ayarına uyuyor; animasyon kütüphanesi yok.

## Günlük işler

```bash
npm install
npm run dev        # geliştirme
npm run build      # derle + dist denetimi
npm run preview    # derlenmiş hâli aç
npm run check      # tip kontrolü
```

`npm run build`, derlemeden sonra `scripts/verify-dist.mjs` çalıştırıyor: her sayfanın
başlığı, açıklaması, canonical adresi, tek bir h1'i, OG görseli, JSON-LD'si ve iç
bağlantıları kontrol ediliyor. Kırık bir bağlantı varsa derleme kırmızıya düşüyor.

## Yayınlama

`main` dalına atılan her commit Vercel tarafından otomatik derlenip yayınlanıyor. Ayarlar
`vercel.json` içinde.

## Alan adı değiştirmek

Alan adını Vercel'de projeye bağla, sonra `astro.config.mjs` içindeki `SITE_URL` değerini
değiştir. Canonical, site haritası ve paylaşım adresleri oradan üretiliyor. Eski adresi yenisine
yönlendirmek için `vercel.json` içindeki `redirects` bölümüne bak.

## Tasarım

Renkler, yazı tipleri ve boşluklar `src/styles/tokens.css` içinde tek yerden
yönetiliyor. Kodun hiçbir yerinde doğrudan renk kodu yazılmıyor; her şey bu
dosyadaki değişkenlere bağlı. Yazı tipleri derleme sırasında indirilip site ile
birlikte sunuluyor, ziyaretçinin tarayıcısı Google'a istek atmıyor.
