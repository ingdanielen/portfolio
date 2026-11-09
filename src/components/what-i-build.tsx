"use client"

import { useRef } from "react"
import { Globe, Smartphone, Palette, Zap, Code2, Layers } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { gsap, useGSAP, scrubAmt, prefersReduced, opt } from "@/lib/motion"

const content = {
  es: {
    title: "Lo que construyo",
    subtitle: "Experiencias digitales que combinan diseño, código y estrategia",
    hint: "Sigue bajando",
    services: [
      { icon: Globe, title: "Sitios Web Premium", description: "Landing pages y sitios corporativos con animaciones de alto impacto.", tags: ["Next.js", "GSAP", "SEO"], shot: "/projects/msc-surveyors.webp" },
      { icon: Smartphone, title: "Aplicaciones Web", description: "Plataformas interactivas con interfaces intuitivas y UX excepcional.", tags: ["React", "TypeScript", "API"], shot: "/projects/app-litsight.png" },
      { icon: Palette, title: "Diseño de Interfaces", description: "Interfaces modernas con sistemas de diseño consistentes.", tags: ["UI/UX", "Figma", "Design System"], shot: "/projects/zentro-figma.png" },
      { icon: Zap, title: "Animaciones & Motion", description: "Microinteracciones y animaciones scroll-driven impactantes.", tags: ["GSAP", "Framer Motion", "CSS"], shot: "/projects/fervor-web.png" },
      { icon: Code2, title: "Desarrollo Frontend", description: "Código limpio, escalable con arquitectura sólida.", tags: ["Clean Code", "Testing", "Performance"], shot: "/projects/jin-img.png" },
      { icon: Layers, title: "Integraciones", description: "Conexión con APIs, CMS headless y servicios externos.", tags: ["REST API", "CMS", "Stripe"], shot: "/projects/landing-litsight.png" },
    ],
  },
  en: {
    title: "What I Build",
    subtitle: "Digital experiences that combine design, code, and strategy",
    hint: "Keep scrolling",
    services: [
      { icon: Globe, title: "Premium Websites", description: "Landing pages and corporate sites with high-impact animations.", tags: ["Next.js", "GSAP", "SEO"], shot: "/projects/msc-surveyors.webp" },
      { icon: Smartphone, title: "Web Applications", description: "Interactive platforms with intuitive interfaces and exceptional UX.", tags: ["React", "TypeScript", "API"], shot: "/projects/app-litsight.png" },
      { icon: Palette, title: "Interface Design", description: "Modern interfaces with consistent design systems.", tags: ["UI/UX", "Figma", "Design System"], shot: "/projects/zentro-figma.png" },
      { icon: Zap, title: "Animations & Motion", description: "Microinteractions and impactful scroll-driven animations.", tags: ["GSAP", "Framer Motion", "CSS"], shot: "/projects/fervor-web.png" },
      { icon: Code2, title: "Frontend Development", description: "Clean, scalable code with solid architecture.", tags: ["Clean Code", "Testing", "Performance"], shot: "/projects/jin-img.png" },
      { icon: Layers, title: "Integrations", description: "Connection with APIs, headless CMS, and external services.", tags: ["REST API", "CMS", "Stripe"], shot: "/projects/landing-litsight.png" },
    ],
  },
}

const VARIANTS = ["", "v-acc", "", "v-inv", "", "v-acc"]

export function WhatIBuild() {
  const { language } = useLanguage()
  const c = content[language]
  const root = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (prefersReduced()) return
    const track = trackRef.current!
    const cards = gsap.utils.toArray<HTMLElement>(".svc-card", track)
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth)
    // Card centres measured once per refresh, never inside the scroll loop:
    // reading layout every frame (getBoundingClientRect) forced a reflow per frame on phones.
    let centres: number[] = []
    let total = 0
    let shown = -1
    const measure = () => { centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2); total = dist() }
    measure()
    const tw = gsap.to(track, {
      x: () => -dist(),
      ease: "none",
      onUpdate() {
        const p = this.progress()
        if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`
        const mid = window.innerWidth / 2 + p * total
        let best = 0, bd = Infinity
        for (let i = 0; i < centres.length; i++) { const d = Math.abs(centres[i] - mid); if (d < bd) { bd = d; best = i } }
        if (best !== shown && numRef.current) { shown = best; numRef.current.textContent = String(best + 1).padStart(2, "0") }
      },
      scrollTrigger: {
        trigger: root.current!.querySelector(".svc-pin"),
        pin: true, start: "top top", end: () => "+=" + dist(),
        scrub: scrubAmt(), invalidateOnRefresh: true, anticipatePin: 1,
        onRefresh: measure,
      },
    })
    cards.forEach((card) => {
      const img = card.querySelector(".svc-shot img")
      if (img) gsap.fromTo(img, { xPercent: 0 }, { xPercent: -14, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tw, start: "left right", end: "right left", scrub: true } })
      gsap.fromTo(card.querySelector(".svc-num"), { yPercent: 40 }, { yPercent: -10, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tw, start: "left right", end: "right left", scrub: true } })
      gsap.fromTo(card, { rotate: 3, y: 40 }, { rotate: 0, y: 0, ease: "power2.out", scrollTrigger: { trigger: card, containerAnimation: tw, start: "left 95%", end: "left 45%", scrub: true } })
    })
  }, { scope: root })

  return (
    <section id="services" className="svc" ref={root}>
      <div className="svc-pin">
        <div className="svc-track" ref={trackRef}>
          <div className="svc-intro">
            <span className="lbl">01 — {language === "es" ? "Servicios" : "Services"}</span>
            <h2 className="sec-title disp" style={{ marginTop: 20 }}>
              {c.title.split(" ").map((w, i, a) => (
                <span key={i} className={i === a.length - 1 ? "acc" : ""}>{w}{i < a.length - 1 ? " " : ""}{i === 1 ? <br /> : null}</span>
              ))}
            </h2>
            <p className="sec-sub">{c.subtitle}</p>
            <div className="svc-hint mono" style={{ color: "var(--fg-2)" }}><i />{c.hint}</div>
          </div>

          {c.services.map((s, i) => {
            const Icon = s.icon
            return (
              <article key={i} className={`svc-card ${VARIANTS[i]}`}>
                <span className="svc-num disp">{String(i + 1).padStart(2, "0")}</span>
                <div className="svc-ico"><Icon size={22} /></div>
                <h3 className="svc-title disp">{s.title}</h3>
                <p className="svc-desc">{s.description}</p>
                <div className="svc-tags">{s.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                <div className="svc-shot">
                  <div className="bar"><i /><i /><i /></div>
                  <img src={opt(s.shot, "sm")} alt="" decoding="async" />
                </div>
              </article>
            )
          })}
        </div>
        <div className="svc-bar mono">
          <span><span ref={numRef}>01</span> / 06</span>
          <div className="t"><div className="f" ref={fillRef} /></div>
          <span>{c.title}</span>
        </div>
      </div>
    </section>
  )
}
