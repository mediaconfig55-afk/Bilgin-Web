import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { imageSize, type Work } from "@/lib/content";
import type { Crumb, FaqItem, JsonLd as Json } from "@/lib/schema";
import { workColors } from "@/lib/worlds";

export function JsonLd({ data }: { data: Json }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Kabartma tuş. Basınca yüzeyi yuvasına iniyor. */
export function Button({
  href,
  children,
  tone = "sun",
}: {
  href: string;
  children: ReactNode;
  tone?: "sun" | "clear";
}) {
  const className = `btn btn--${tone}`;
  const face = <span className="btn__face">{children}</span>;
  return href.startsWith("/") ? (
    <Link className={className} href={href}>
      {face}
    </Link>
  ) : (
    <a className={className} href={href}>
      {face}
    </a>
  );
}

export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Sayfa yolu">
      <ol role="list">
        {items.map((item, i) => (
          <li key={item.href}>
            {i < items.length - 1 ? (
              <Link href={item.href}>{item.name}</Link>
            ) : (
              <span aria-current="page">{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** İç sayfaların açılışı: başlığın arkasında içeri doğru uzanan çerçeveler. */
export function Opening({
  crumbs,
  title,
  lede,
  color = "#0b4a45",
  children,
}: {
  crumbs: Crumb[];
  title: string;
  lede?: ReactNode;
  color?: string;
  children?: ReactNode;
}) {
  return (
    <header className="opening" style={{ "--world": color } as CSSProperties}>
      <div className="corridor" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <div className="wrap opening__text">
        <Crumbs items={crumbs} />
        <h1>{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {children && <div className="actions">{children}</div>}
      </div>
    </header>
  );
}

export async function Shot({
  src,
  alt,
  sizes,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const size = await imageSize(src);
  return <Image src={src} alt={alt} {...size} sizes={sizes} preload={priority} />;
}

export function Device({
  work,
  sizes,
  priority,
  src,
  alt,
}: {
  work: Work;
  sizes: string;
  priority?: boolean;
  src?: string;
  alt?: string;
}) {
  return (
    <span className={`device device--${work.data.kind === "android" ? "phone" : "pane"}`}>
      <Shot
        src={src ?? work.data.screen ?? work.data.cover}
        alt={alt ?? work.data.coverAlt}
        sizes={sizes}
        priority={priority}
      />
    </span>
  );
}

export function WorkGrid({ items }: { items: Work[] }) {
  return (
    <ul className="works" role="list">
      {items.map((work) => (
        <li key={work.id} className={`works__item works__item--${work.data.kind}`}>
          <Link href={`/isler/${work.id}/`}>
            <span className="niche" style={{ "--world": workColors[work.id] } as CSSProperties}>
              <Device
                work={work}
                sizes={
                  work.data.kind === "android"
                    ? "(min-width: 48rem) 16rem, 55vw"
                    : "(min-width: 48rem) 36rem, 84vw"
                }
              />
            </span>
            <span className="works__name">{work.data.title}</span>
            <span className="works__what">{work.data.tagline}</span>
            {work.data.status === "offline" && (
              <span className="works__status">Şu an yayında değil</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq">
      {items.map((item) => (
        <details key={item.q}>
          <summary>
            <h3>{item.q}</h3>
            <span className="faq__key" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Prose({ html }: { html: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
