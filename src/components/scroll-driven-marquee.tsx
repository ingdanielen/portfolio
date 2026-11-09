"use client";

import { useRef, useEffect, useMemo, useId, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as Scrollytelling from "@bsmnt/scrollytelling";
import { prefersReducedMotion } from "@/lib/gsap-scroll-sections";

gsap.registerPlugin(ScrollTrigger);

const marqueeContent = {
  es: {
    row1: ["REACT", "NEXT.JS", "TYPESCRIPT", "TAILWIND", "GSAP", "FRAMER MOTION", "NODE.JS"],
    row2: ["INTERFACES PREMIUM", "ANIMACIONES DE ALTO IMPACTO", "EXPERIENCIAS INTERACTIVAS", "CÓDIGO LIMPIO", "DISEÑO RESPONSIVE"],
    row3: ["LANDING PAGES", "APLICACIONES WEB", "E-COMMERCE", "DASHBOARDS", "CMS HEADLESS", "API REST"],
  },
  en: {
    row1: ["REACT", "NEXT.JS", "TYPESCRIPT", "TAILWIND", "GSAP", "FRAMER MOTION", "NODE.JS"],
    row2: ["PREMIUM INTERFACES", "HIGH-IMPACT ANIMATIONS", "INTERACTIVE EXPERIENCES", "CLEAN CODE", "RESPONSIVE DESIGN"],
    row3: ["LANDING PAGES", "WEB APPLICATIONS", "E-COMMERCE", "DASHBOARDS", "HEADLESS CMS", "REST API"],
  }
};

interface MarqueeRowProps {
  items: string[];
  direction?: "left" | "right";
  size?: "sm" | "md" | "lg" | "xl";
  outlined?: boolean;
  rowId?: string;
}

function MarqueeRow({
  items,
  direction = "left",
  size = "lg",
  outlined = false,
  rowId = "row",
}: MarqueeRowProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const rowUid = useId().replace(/:/g, "");

  const sizeClasses = {
    sm: "text-2xl md:text-3xl",
    md: "text-4xl md:text-5xl",
    lg: "text-6xl md:text-7xl lg:text-8xl",
    xl: "text-7xl md:text-9xl lg:text-[12rem]",
  };

  const validItems = Array.isArray(items) ? items : [];

  useEffect(() => {
    if (!trackRef.current || validItems.length === 0) return;

    const track = trackRef.current;
    let tween: gsap.core.Tween | null = null;

    const measureSegmentWidth = (): number => {
      const first = track.children[0] as HTMLElement | undefined;
      if (!first) return 0;
      return Math.ceil(first.scrollWidth || first.offsetWidth);
    };

    const setup = () => {
      gsap.killTweensOf(track);

      while (track.children.length > 1) {
        track.removeChild(track.lastChild as Node);
      }

      const first = track.children[0] as HTMLElement | undefined;
      if (!first || first.offsetWidth === 0) return false;

      const clone = first.cloneNode(true) as HTMLElement;
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);

      const segmentW = measureSegmentWidth();
      if (segmentW <= 0) return false;

      gsap.set(track, { x: 0 });

      const duration = Math.max(22, Math.min(48, segmentW / 45));

      if (direction === "left") {
        tween = gsap.to(track, {
          x: -segmentW,
          duration,
          ease: "none",
          repeat: -1,
          modifiers: {
            x: gsap.utils.unitize((x) => {
              const num = parseFloat(x);
              if (num <= -segmentW) return (num + segmentW) + "px";
              return x as string;
            }),
          },
        });
      } else {
        gsap.set(track, { x: -segmentW });
        tween = gsap.to(track, {
          x: 0,
          duration,
          ease: "none",
          repeat: -1,
          modifiers: {
            x: gsap.utils.unitize((x) => {
              const num = parseFloat(x);
              if (num >= 0) return (num - segmentW) + "px";
              return x as string;
            }),
          },
        });
      }

      return true;
    };

    let attempts = 0;
    const maxAttempts = 40;
    const trySetup = () => {
      if (setup()) return;
      attempts++;
      if (attempts < maxAttempts) requestAnimationFrame(trySetup);
    };

    requestAnimationFrame(trySetup);

    const ro = new ResizeObserver(() => {
      gsap.killTweensOf(track);
      tween = null;
      trySetup();
    });
    ro.observe(track);

    const fontsDone = () => {
      gsap.killTweensOf(track);
      tween = null;
      trySetup();
    };
    if (document.fonts?.ready) document.fonts.ready.then(fontsDone);

    const onResize = () => {
      gsap.killTweensOf(track);
      tween = null;
      requestAnimationFrame(trySetup);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      gsap.killTweensOf(track);
    };
  }, [direction, items, rowId, rowUid]);

  if (!Array.isArray(items) || items.length === 0) return null;

  const segment = (
    <div
      className="flex shrink-0 items-center gap-0"
      data-marquee-segment={rowId}
    >
      {validItems.map((item, index) => (
        <div key={`${rowUid}-${item}-${index}`} className="flex shrink-0 items-center">
          <span
            className={`
              ${sizeClasses[size]}
              font-display font-black uppercase whitespace-nowrap px-4 md:px-6 lg:px-8
              transition-colors duration-300
              ${outlined ? "text-transparent" : "text-foreground hover:text-primary"}
            `}
            style={{
              ...(outlined
                ? {
                    WebkitTextStroke: "2px hsl(var(--primary))",
                    color: "transparent",
                  }
                : {}),
            }}
          >
            {item}
          </span>
          <span className="mx-2 text-xl text-primary opacity-60 md:mx-4 md:text-3xl lg:mx-6 lg:text-4xl">
            ✦
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className="relative w-full min-h-[2.5em] overflow-hidden"
      data-marquee-row={rowId}
    >
      <div
        ref={trackRef}
        className="flex w-max will-change-transform"
        style={{ transform: "translateZ(0)" }}
      >
        {segment}
      </div>
    </div>
  );
}

/**
 * Carrusel: se superpone al hacer scroll (panel desde abajo) y luego deja fluir el resto de la página.
 * Usa el mismo motor de pin que el Hero (@bsmnt/scrollytelling) en vez de un ScrollTrigger.create
 * manual — ese era el origen del bug de sincronía con Lenis (doble motor de pin peleando por el mismo scroll).
 */
export function ScrollDrivenMarquee() {
  const { language } = useLanguage();
  const content = useMemo(() => {
    const langContent = marqueeContent[language as keyof typeof marqueeContent] || marqueeContent.es;
    return {
      row1: Array.isArray(langContent?.row1) ? langContent.row1 : marqueeContent.es.row1,
      row2: Array.isArray(langContent?.row2) ? langContent.row2 : marqueeContent.es.row2,
      row3: Array.isArray(langContent?.row3) ? langContent.row3 : marqueeContent.es.row3,
    };
  }, [language]);

  const panelRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
  }, []);

  const rows = (
    <div className="relative z-10 mx-auto flex w-full max-w-[100vw] flex-col items-stretch justify-center space-y-6 px-2 md:space-y-10 md:px-4">
      <div className="marquee-row w-full">
        <MarqueeRow rowId="r1" items={content.row1} direction="left" size="xl" outlined={true} />
      </div>
      <div className="marquee-row w-full">
        <MarqueeRow rowId="r2" items={content.row2} direction="right" size="md" />
      </div>
      <div className="marquee-row w-full">
        <MarqueeRow rowId="r3" items={content.row3} direction="left" size="lg" outlined={true} />
      </div>
    </div>
  );

  const panelInner = (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `
          repeating-linear-gradient(0deg, transparent, transparent 2px, hsl(var(--foreground) / 0.15) 2px, hsl(var(--foreground) / 0.15) 4px),
          repeating-linear-gradient(90deg, transparent, transparent 2px, hsl(var(--foreground) / 0.15) 2px, hsl(var(--foreground) / 0.15) 4px)
        `,
          backgroundSize: "40px 40px, 40px 40px",
        }}
      />
    </div>
  );

  if (reduced) {
    return (
      <div className="relative w-full" id="marquee-scroll-driver">
        <div className="relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-background px-0 py-12 border-y border-border md:py-16">
          {panelInner}
          {rows}
        </div>
      </div>
    );
  }

  return (
    <Scrollytelling.Root start="top top" end="bottom top" scrub={0.6}>
      <Scrollytelling.Pin childHeight="100vh" pinSpacerHeight="200vh" childClassName="z-[80]">
        <div className="relative w-full h-screen" id="marquee-scroll-driver">
          {/* pinSpacerHeight 200vh / childHeight 100vh -> sticky releases at 50% of root progress;
              ending the reveal there (not 100) means it's fully visible exactly as it un-sticks. */}
          <Scrollytelling.Animation
            tween={{ start: 0, end: 50, target: panelRef, fromTo: [{ yPercent: 100 }, { yPercent: 0 }] }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" aria-hidden />

          <div
            ref={panelRef}
            className="relative flex h-screen w-full flex-col justify-center overflow-hidden bg-background px-0 py-12 border-y border-border md:py-16"
          >
            {panelInner}
            {rows}
          </div>
        </div>
      </Scrollytelling.Pin>
    </Scrollytelling.Root>
  );
}
