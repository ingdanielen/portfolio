"use client"

import { Fragment, useRef } from "react"
import { Code, Palette, Video, Lightbulb } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { aboutContent } from "@/constants"
import { gsap, useGSAP, ScrollTrigger, prefersReduced, opt } from "@/lib/motion"

const ICONS = { code: Code, palette: Palette, video: Video, lightbulb: Lightbulb } as const
const HL = /^(ingeniero|sistemas|titulado|engineer|graduated|frontend|contenido|content|experiencias|experiences|interfaces|visuales|visual|impactantes|impactful|usuario|user)/i
/** Latest first, whatever order the content lists them in: ongoing roles ("Actualidad"/"Present") lead, then the latest year in each range. */
const endYear = (y: string) => (/actualidad|present/i.test(y) ? 9999 : Math.max(0, ...(y.match(/\d{4}/g) ?? []).map(Number)))
const byYear = <T extends { year: string }>(l: T[]) => [...l].sort((a, b) => endYear(b.year) - endYear(a.year))
const PILLS = ["/me-no-bg2.png", "/projects/zentro-figma.png", "/projects/IMG_0173.jpg"]

export function About() {
  const { language } = useLanguage()
  const c = aboutContent[language]
  const root = useRef<HTMLElement>(null)
  const mf = useRef<HTMLParagraphElement>(null)

  // Manifesto units: words + inline image pills
  const words = `${c.description} ${c.passion}`.split(/\s+/)
  const pillAt = [3, Math.round(words.length * 0.42), Math.round(words.length * 0.78)]
  const units: { t: "w" | "p"; v: string }[] = []
  words.forEach((w, i) => {
    units.push({ t: "w", v: w })
    const k = pillAt.indexOf(i)
    if (k > -1) units.push({ t: "p", v: PILLS[k] })
  })

  useGSAP(() => {
    const reduced = prefersReduced()
    const q = gsap.utils.selector(root)

    // Manifesto scrub drives --p; spans read it in CSS
    ScrollTrigger.create({
      trigger: mf.current, start: "top 75%", end: "bottom 45%", scrub: true,
      onUpdate: (s) => mf.current?.style.setProperty("--p", s.progress.toFixed(4)),
    })

    if (!reduced) {
      gsap.fromTo(q(".ab-frame img"), { yPercent: 8 }, { yPercent: -4, ease: "none", scrollTrigger: { trigger: q(".ab-split")[0], start: "top bottom", end: "bottom top", scrub: true } })
      gsap.fromTo(q(".ab-frame .big"), { yPercent: 30 }, { yPercent: -30, ease: "none", scrollTrigger: { trigger: q(".ab-split")[0], start: "top bottom", end: "bottom top", scrub: true } })
    }

    // Stacked cards: each card recedes as the next one slides over it
    const mm = gsap.matchMedia()
    mm.add({ desktop: "(min-width: 1101px) and (prefers-reduced-motion: no-preference)", mobile: "(max-width: 1100px) and (prefers-reduced-motion: no-preference)" }, (ctx) => {
      const mobile = ctx.conditions?.mobile
      const cards = q(".ab-card")
      cards.forEach((card, i) => {
        const next = cards[i + 1]
        if (!next) return
        gsap.to(card, { scale: mobile ? 0.9 : 0.93, filter: "brightness(0.6)", ease: "none", scrollTrigger: { trigger: next, start: "top 65%", end: mobile ? "top 90px" : "top 140px", scrub: true } })
      })
    })

    // Journey lines draw with scroll
    q(".jr-list").forEach((list) => {
      const el = list as HTMLElement
      const items = Array.from(el.querySelectorAll<HTMLElement>(".jr-item"))
      let at: number[] = []
      const paint = (p: number) => {
        el.style.setProperty("--p", p.toFixed(3))
        items.forEach((it, i) => it.classList.toggle("on", p > 0 && p >= at[i])) // the line reaches the dot: it lights up
      }
      ScrollTrigger.create({
        trigger: list, start: "top 75%", end: "bottom 60%", scrub: true,
        onRefresh: (s) => { at = items.map((it) => (it.offsetTop + 8) / el.offsetHeight); paint(s.progress) },
        onUpdate: (s) => paint(s.progress),
      })
    })
  }, { scope: root })

  return (
    <section id="about" className="ab" ref={root}>
      <h2 className="sr-only">{c.title} — {c.subtitle}</h2>
      {/* Manifesto */}
      <div className="mf">
        <span className="lbl" data-rv="left">02 — {c.title}</span>
        <p className="mf-text" ref={mf} style={{ ["--n" as string]: units.length, marginTop: 28 }}>
          {units.map((u, i) => (
            <Fragment key={`${language}-${i}`}>
              {u.t === "w"
                ? <span className={`w ${HL.test(u.v) ? "hl" : ""}`} style={{ ["--i" as string]: i }}>{u.v}</span>
                : <span className="mf-pill" style={{ ["--i" as string]: i }}><img src={opt(u.v, "sm")} alt="" loading="lazy" /></span>}
              {" "}
            </Fragment>
          ))}
        </p>
        <div className="mf-foot">
          <span className="mono" style={{ color: "var(--fg-2)" }}>— Daniel Escorcia / {c.subtitle}</span>
          <a href="#projects" className="btn">{language === "es" ? "Ver mi trabajo" : "See my work"} <span className="arr">→</span></a>
        </div>
      </div>

      {/* Areas */}
      <div className="ab-split">
        <div className="ab-photo">
          <div className="ab-frame" data-rv="clip">
            <span className="big disp" aria-hidden="true">DE</span>
            <img src={opt("/me-no-bg2.png")} alt={language === "es" ? "Retrato de Daniel Escorcia" : "Portrait of Daniel Escorcia"} loading="lazy" />
          </div>
          <div className="ab-cap mono"><span>Barranquilla — CO</span><span>{language === "es" ? "Desde 2017" : "Since 2017"}</span></div>
        </div>

        <div>
          <h3 className="ab-sub disp" data-rv="lines">
            {c.subtitle.split(" + ").map((l, i) => (
              <span className="lm" key={`${language}-${i}`}><span className={i === 1 ? "acc" : ""}>{i === 1 ? "+ " : ""}{l}</span></span>
            ))}
          </h3>
          <div className="ab-cards">
            {c.tabs.map((t, i) => {
              const Icon = ICONS[t.iconKey as keyof typeof ICONS] ?? Code
              return (
                <article className="ab-card" key={i}>
                  <div>
                    <div className="ix mono"><Icon size={18} /> {String(i + 1).padStart(2, "0")} / {String(c.tabs.length).padStart(2, "0")}</div>
                    <h4 className="disp" style={{ fontSize: "clamp(36px, 3.4vw, 58px)", marginBottom: 16 }}>{t.title}</h4>
                    <p>{t.description}</p>
                    <ul>{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  </div>
                  <div className="im"><img src={opt(t.image, "sm")} alt={t.title} loading="lazy" /></div>
                </article>
              )
            })}
          </div>
        </div>
      </div>

      {/* Journey */}
      <div className="jr">
        <div className="sec-head">
          <h3 className="sec-title disp" data-rv="lines">
            <span className="lm"><span>{c.journey.split(" ")[0]}</span></span>
            <span className="lm"><span className="acc">{c.journey.split(" ").slice(1).join(" ")}</span></span>
          </h3>
          <p className="sec-sub" data-rv="up">{c.journeyDescription}</p>
        </div>
        <div className="jr-cols">
          <div className="jr-col">
            <h4 className="lbl">{language === "es" ? "Experiencia" : "Experience"}</h4>
            <div className="jr-list">
              <div className="jr-line"><i /></div>
              {byYear(c.experience).map((e) => (
                <div className={`jr-item ${/actual|present/i.test(e.year) ? "now" : ""}`} key={e.year + e.company} data-rv="up">
                  <span className="y mono">{e.year.replace(/\s*[-–—]\s*/, " – ")}</span>
                  <h5 className="disp">{e.title}</h5>
                  <span className="co">@ {e.company}</span>
                  <p>{e.description}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="jr-col">
            <h4 className="lbl">{language === "es" ? "Formación" : "Education"}</h4>
            <div className="jr-list">
              <div className="jr-line"><i /></div>
              {byYear(c.education).map((e) => (
                <div className="jr-item" key={e.year + e.institution} data-rv="up">
                  <span className="y mono">{e.year.replace(/\s*[-–—]\s*/, " – ")}</span>
                  <h5 className="disp">{e.title}</h5>
                  <span className="co">@ {e.institution}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
