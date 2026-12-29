# Bilgin Web

Emre Bilgin'in kişisel sitesi. Next.js ile kuruldu, açılış sahnesi three.js (WebGL) ile
çiziliyor, Vercel'de yayınlanıyor.

**Yayında:** https://bilgin-web.vercel.app/

## Site nasıl kurulu

| Ne                       | Nerede                                                     |
| ------------------------ | ---------------------------------------------------------- |
| Ana sayfa                | `app/page.tsx`                                             |
| 3B dalış sahnesi         | `components/Dive.tsx`, `lib/scene/`, ayarı `lib/worlds.ts` |
| Hizmet sayfaları (×3)    | `app/[hizmet]/`, metinler `content/pages/*.md`             |
| İşler                    | `app/isler/`, içerik `content/work/*.md`                   |
| Yazılar                  | `app/yazilar/`, içerik `content/posts/*.md`                |
| Ortak parçalar           | `components/ui.tsx`                                        |
| Renkler ve bütün stiller | `app/globals.css`                                          |
| İletişim bilgileri, menü | `lib/site.ts`                                              |

Siteye giren kişi işletme sahibi; teknik terim kullanılmıyor. Bir metin ekleyeceksen
ölçüt şu: **bilgisayarla arası olmayan bir esnaf bunu ilk okuyuşta anlıyor mu?**
Anlamıyorsa o cümle siteye girmez.

## Yeni proje eklemek

`content/work/` içine bir `.md` dosyası aç; alanlar `lib/content.ts` içindeki `WorkData`'da
tanımlı, `order` sıralamayı belirliyor (küçük olan önce). Görselleri `public/work/<proje>/`
altına koy. Projenin zemin rengini `lib/worlds.ts` içindeki `workColors`'a ekle.

Projenin ana sayfadaki dalışa da girmesi için `scripts/make-textures.mjs` ile ekran dokusunu
üret (`npm run textures`) ve `lib/worlds.ts` içindeki `worlds` listesine ekle. `app/globals.css`
içindeki `.gl .dive` yüksekliği dünya başına 180vh hesabıyla yazıldı; onu da büyüt.

## Yeni yazı eklemek

`content/posts/` içine bir `.md` dosyası aç. Başlık, açıklama (70-170 karakter), tarih ve ilgili
hizmet sayfası yeterli; liste, site haritası, paylaşım görseli ve yapılandırılmış veri
kendiliğinden oluşuyor.

## Dalış nasıl çalışıyor

Kaydırma kamerayı ileri götürüyor. Cihaza yaklaşınca ekran ortasından açılıyor ve ardındaki dünya
görünüyor; kamera ekrandan geçince o dünyaya girilmiş oluyor. Metinler gerçek HTML, sahne yalnızca
arkalarında duruyor. WebGL yoksa aynı metinler düz görsellerle alt alta diziliyor; "animasyonları
azalt" açıksa kamera hareket etmiyor. Yavaş cihazda çözünürlük kendiliğinden düşüyor.

## Günlük işler

```bash
npm install
npm run dev        # geliştirme
npm run build      # derle
npm run start      # derlenmiş hâli aç
npm run check      # tip kontrolü
npm run verify     # açık siteyi denetle (önce: npx next start -p 4400)
```

`npm run verify` her sayfanın başlığını, açıklamasını, canonical adresini, tek h1'ini, paylaşım
görselini, yapılandırılmış verisini ve iç bağlantılarını kontrol ediyor. Canlı siteye de
çalışıyor: `node scripts/verify-site.mjs https://bilgin-web.vercel.app`

## Yayınlama

`main` dalına atılan her commit Vercel tarafından otomatik derlenip yayınlanıyor. Diğer dallar
önizleme adresi alıyor. Ayarlar `vercel.json` içinde.

## Alan adı değiştirmek

Alan adını Vercel'de projeye bağla, sonra `lib/site.ts` içindeki `url` değerini değiştir. Eski
adresi yenisine yönlendirmek için `vercel.json` içindeki `redirects` bölümüne bak.
