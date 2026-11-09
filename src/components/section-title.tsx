"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/gsap-scroll-sections";

gsap.registerPlugin(ScrollTrigger);

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  className?: string;
}

export function SectionTitle({ title, subtitle, align = "center", className = "" }: SectionTitleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        [titleRef.current, subtitleRef.current].filter(Boolean),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [subtitle]);

  return (
    <div
      ref={containerRef}
      className={`${align === "center" ? "text-center" : "text-left"} mb-16 md:mb-20 ${className}`}
    >
      <h2
        ref={titleRef}
        className="font-display font-bold text-3xl md:text-4xl lg:text-5xl tracking-tight text-foreground inline-block relative pb-4 border-b-2 border-primary"
      >
        {title}
      </h2>

      {subtitle && (
        <p ref={subtitleRef} className="text-lg md:text-xl text-muted-foreground mt-6 max-w-2xl mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}
