import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui";
import { footerNav, site, whatsappUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  authors: [{ name: site.name, url: site.url }],
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  ...(site.googleSiteVerification && { verification: { google: site.googleSiteVerification } }),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#062b28",
};

// Yükseklikler ilk boyamadan önce belli olsun diye WebGL desteği burada soruluyor.
const detect = `try{var c=document.createElement("canvas");if(c.getContext("webgl2"))document.documentElement.classList.add("gl")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={archivo.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: detect }} />
        <a className="skip" href="#icerik">
          İçeriğe geç
        </a>
        <Header />
        <main id="icerik" tabIndex={-1}>
          {children}
        </main>
        <footer className="foot">
          <div className="foot__world">
            <div className="corridor" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span key={i} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </div>
            <div className="wrap foot__in">
              <p className="foot__say">Sıradaki ekran seninki olsun.</p>
              <div className="actions">
                <Button href={whatsappUrl()}>WhatsApp’tan yaz</Button>
                <Button href={`tel:${site.phone}`} tone="clear">
                  {site.phoneDisplay}
                </Button>
              </div>
              <div className="foot__grid">
                {footerNav.map((group) => (
                  <nav key={group.title} aria-label={group.title}>
                    <h2>{group.title}</h2>
                    <ul role="list">
                      {group.links.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href}>{link.label}</Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
                <address>
                  <h2>İletişim</h2>
                  <ul role="list">
                    <li>
                      {site.city}, {site.country}
                    </li>
                    <li>
                      <a href={`mailto:${site.email}`}>{site.email}</a>
                    </li>
                    <li>
                      <a href={site.playDeveloper.url}>Google Play: {site.playDeveloper.name}</a>
                    </li>
                  </ul>
                </address>
              </div>
              <p className="foot__meta">
                © {new Date().getFullYear()} {site.name}
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
