"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/gsap-scroll-sections";

gsap.registerPlugin(ScrollTrigger);

interface SubSectionTitleProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  counter?: string | number;
  align?: "center" | "left";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SubSectionTitle({
  title,
  subtitle,
  icon,
  counter,
  align = "left",
  size = "md",
  className = ""
}: SubSectionTitleProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: "text-xl md:text-2xl",
    md: "text-2xl md:text-3xl",
    lg: "text-3xl md:text-4xl"
  };

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`flex items-center ${align === "center" ? "justify-center" : "justify-between"} gap-6 mb-8 pb-4 border-b border-border ${className}`}
    >
      <div className="flex items-center gap-4">
        {icon && <div className="flex-shrink-0 text-primary">{icon}</div>}

        <div>
          <h3 className={`font-display font-bold text-foreground tracking-tight ${sizeClasses[size]}`}>
            {title}
          </h3>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </div>
      </div>

      {counter !== undefined && (
        <span className="timecode text-muted-foreground hidden md:block">
          {typeof counter === "number" ? String(counter).padStart(2, "0") : counter}
        </span>
      )}
    </div>
  );
}
