"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { primaryNav, site, whatsappUrl } from "@/lib/site";

export function Header() {
  const path = usePathname();
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (menu.current?.matches(":popover-open")) menu.current.hidePopover();
  }, [path]);

  const links = primaryNav.map((item) => (
    <li key={item.href}>
      <Link
        href={item.href}
        aria-current={path === item.href ? "page" : path.startsWith(item.href) ? "true" : undefined}
      >
        {item.label}
      </Link>
    </li>
  ));

  return (
    <header className="bar">
      <Link className="bar__name" href="/">
        {site.name}
      </Link>
      <nav className="bar__nav" aria-label="Ana menü">
        <ul role="list">{links}</ul>
      </nav>
      <a className="btn btn--sun btn--small" href={whatsappUrl()}>
        <span className="btn__face">WhatsApp</span>
      </a>
      <button className="bar__toggle" type="button" popoverTarget="menu" aria-label="Menüyü aç">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
            d="M4 8.5h16M4 15.5h16"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <div ref={menu} id="menu" className="menu" popover="auto">
        <nav aria-label="Mobil menü">
          <ul role="list">{links}</ul>
        </nav>
      </div>
    </header>
  );
}
