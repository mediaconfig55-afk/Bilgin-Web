// Sitenin tek kaynaktan yönetilen bilgileri. İletişim ya da konum değişirse yalnızca burayı güncellemek yeterli.

export const site = {
  name: "Emre Bilgin",
  jobTitle: "Android uygulama ve web sitesi geliştirici",
  description:
    "Samsun’da Android uygulama ve web sitesi geliştiriyorum. Tasarımdan yayına, işin tamamı tek elden.",
  lang: "tr",
  locale: "tr_TR",
  city: "Samsun",
  country: "Türkiye",
  countryCode: "TR",
  email: "dibicemre.055@gmail.com",
  phone: "+905442946570",
  phoneDisplay: "+90 544 294 65 70",
  whatsappNumber: "905442946570",
  github: "https://github.com/mediaconfig55-afk",
  playDeveloper: {
    name: "Lokums",
    url: "https://play.google.com/store/apps/developer?id=Lokums",
  },
  // Search Console doğrulama kodu (HTML etiketi yöntemi). Boş bırakılırsa etiket basılmaz.
  googleSiteVerification: "" as string,
  /** Kalıcı adres: canonical, site haritası ve paylaşım adresleri buradan üretiliyor. */
  url: "https://bilgin-web.vercel.app",
} as const;

export const absoluteUrl = (path = "/") => new URL(path, site.url).href;

export const defaultWhatsappMessage = "Merhaba Emre, web sitenden yazıyorum.";

export function whatsappUrl(message: string = defaultWhatsappMessage): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const mailtoUrl = (subject = "Proje hakkında") =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;

export const primaryNav = [
  { href: "/web-sitesi-tasarimi/", label: "Web sitesi" },
  { href: "/android-uygulama-gelistirme/", label: "Android uygulaması" },
  { href: "/isler/", label: "İşler" },
  { href: "/yazilar/", label: "Yazılar" },
  { href: "/hakkimda/", label: "Hakkımda" },
  { href: "/iletisim/", label: "İletişim" },
] as const;

export const footerNav = [
  {
    title: "Hizmetler",
    links: [
      { href: "/web-sitesi-tasarimi/", label: "Web sitesi tasarımı" },
      { href: "/android-uygulama-gelistirme/", label: "Android uygulama geliştirme" },
      { href: "/samsun-web-tasarim/", label: "Samsun web tasarım" },
    ],
  },
  {
    title: "Site",
    links: [
      { href: "/isler/", label: "İşler" },
      { href: "/yazilar/", label: "Yazılar" },
      { href: "/hakkimda/", label: "Hakkımda" },
      { href: "/iletisim/", label: "İletişim" },
      { href: "/gizlilik/", label: "Gizlilik" },
    ],
  },
] as const;
