"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp, ArrowUpRight } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useSettings } from "@/components/settings-provider"
import { footerContent, navItems } from "@/constants"
import { gsap, useGSAP, getLenis, prefersReduced } from "@/lib/motion"

export default function Footer() {
  const { language } = useLanguage()
  const c = footerContent[language]
  const site = useSettings()
  const social = [
    { name: "LinkedIn", url: site.linkedin },
    { name: "GitHub", url: site.github },
    { name: "Instagram", url: site.instagram },
  ].filter((x) => x.url)
  const root = useRef<HTMLElement>(null)
  const [year, setYear] = useState(2025)
  useEffect(() => setYear(new Date().getFullYear()), [])

  useGSAP(() => {
    if (prefersReduced()) return
    const chars = root.current!.querySelectorAll(".ft-name .ch")
    gsap.fromTo(chars, { yPercent: 100, rotate: (i) => (i % 2 ? 8 : -8) }, {
      yPercent: 0, rotate: 0, ease: "none", stagger: 0.04,
      scrollTrigger: { trigger: root.current!.querySelector(".ft-name"), start: "top bottom", end: "bottom bottom", scrub: true },
    })
  }, { scope: root })

  const toTop = () => { const l = getLenis(); if (l) l.scrollTo(0, { duration: 2 }); else window.scrollTo({ top: 0, behavior: "smooth" }) }
  const cv = language === "es" ? "/pdf/Daniel Escorcia - Desarrollador Web.pdf" : "/pdf/Daniel Escorcia - Web Developer.pdf"

  return (
    <footer className="ft" ref={root}>
      <div className="ft-top">
        <div className="ft-cta disp">
          {language === "es" ? "¿Tienes un proyecto?" : "Got a project?"}<br />
          <a href="#contact">{language === "es" ? "Escríbeme" : "Write me"} <ArrowUpRight size={48} /></a>
        </div>
        <div className="ft-col">
          <h6 className="mono">{language === "es" ? "Navegación" : "Navigation"}</h6>
          {navItems.map((n) => <a key={n.href} href={n.href}>{language === "es" ? n.name : n.nameEn}</a>)}
        </div>
        <div className="ft-col">
          <h6 className="mono">{language === "es" ? "Redes" : "Social"}</h6>
          {social.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer">{s.name} ↗</a>)}
          <a href={cv} download>{language === "es" ? "Descargar CV" : "Download CV"} ↓</a>
        </div>
      </div>

      <div className="ft-name disp" aria-label="Daniel Escorcia" style={{ overflow: "hidden" }}>
        {"ESCORCIA".split("").map((ch, i) => <span key={i} className="ch">{ch}</span>)}
      </div>

      <div className="ft-bot mono">
        <span>© {year} Daniel Escorcia. {c.rights}</span>
        <span>{c.madeWith} Next.js + GSAP {c.by} Daniel</span>
        <button className="ft-up" onClick={toTop} aria-label={language === "es" ? "Volver arriba" : "Back to top"}><ArrowUp size={20} /></button>
      </div>
    </footer>
  )
}
