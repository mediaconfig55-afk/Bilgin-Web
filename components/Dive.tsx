"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { outro } from "@/lib/worlds";

/** Sahneyi, sayfanın metni göründükten sonra yükler. WebGL yoksa düz görseller kalır. */
export function Dive({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = track.current;
    const surface = canvas.current;
    const page = document.documentElement;
    if (!element || !surface || !page.classList.contains("gl")) return;

    let stop: (() => void) | undefined;
    let cancelled = false;
    const captions = [...element.querySelectorAll<HTMLElement>("[data-caption]")];

    // Klavyeyle gelen, bulanık bir metne odaklanmasın: ilgili dünyaya götür.
    const onFocus = (event: FocusEvent) => {
      const index = captions.findIndex((c) => c.contains(event.target as Node));
      if (index < 0 || Number(captions[index].style.opacity || 1) > 0.6) return;
      const scale = (element.offsetHeight - innerHeight * (1 + outro)) / captions.length;
      scrollTo({ top: element.offsetTop + scale * (index + (index ? 0.38 : 0)), behavior: "auto" });
    };
    element.addEventListener("focusin", onFocus);

    const start = async () => {
      try {
        const { createDive } = await import("@/lib/scene/dive");
        if (cancelled) return;
        const dispose = await createDive({
          canvas: surface,
          track: element,
          captions,
          reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => surface.classList.add("is-ready"),
        });
        if (cancelled) dispose();
        else stop = dispose;
      } catch (error) {
        console.warn("3B sahne açılamadı, görsellerle devam ediliyor.", error);
        page.classList.remove("gl");
      }
    };
    const handle = requestAnimationFrame(() => setTimeout(start, 0));

    return () => {
      cancelled = true;
      cancelAnimationFrame(handle);
      element.removeEventListener("focusin", onFocus);
      stop?.();
    };
  }, []);

  return (
    <div className="dive" ref={track}>
      <canvas ref={canvas} className="dive__canvas" aria-hidden="true" />
      {children}
    </div>
  );
}
