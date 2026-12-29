"use client"

import { Fragment, useRef, useState } from "react"
import { ArrowUpRight, Github, Server } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useSettings } from "@/components/settings-provider"
import { projectsContent } from "@/constants"
import { gsap, useGSAP, ScrollTrigger, prefersReduced, isTouch, opt, optSet } from "@/lib/motion"

type Moment = { image: string; label: string; path?: string }
type Project = {
  title: string; description: string; image: string; tags: string[]
  liveUrl?: string; githubUrl?: string; backendUrl?: string; featured?: boolean
  moments?: Moment[]
}

const valid = (u?: string) => !!u && u !== "#"
const host = (u?: string) => { try { return new URL(u!).hostname.replace(/^www\./, "") } catch { return "localhost:3000" } }
const momentsOf = (p: Project): Moment[] => (p.moments?.length ? p.moments : [{ image: p.image, label: p.title, path: "/" }])
/** Scroll distance (in vh) each extra moment gets while its card is pinned. */
const HOLD_VH = 55
/** Share of each moment's slot spent "scrolling" the captured page inside the frame. */
const DRIFT = 14

/**
 * Paint one card's frame: which capture is on, how far the story-style progress
 * bar has run, the URL path and the moment label. `local` (0–1) is progress
 * inside the current moment and drives the simulated page scroll.
 */
function paint(card: HTMLElement, base: string, ms: Moment[], idx: number, local: number) {
  if (card.dataset.idx !== String(idx)) {
    card.dataset.idx = String(idx)
    card.querySelectorAll<HTMLElement>(".vp img").forEach((im, k) => {
      im.classList.toggle("on", k === idx)
      im.classList.toggle("past", k < idx)
    })
    const url = card.querySelector(".pj-url")
    if (url) url.textContent = base + (ms[idx]?.path && ms[idx].path !== "/" ? ms[idx].path : "")
    const lab = card.querySelector(".pj-mlabel")
    if (lab) lab.innerHTML = `<em>${String(idx + 1).padStart(2, "0")}</em>${ms[idx]?.label ?? ""}`
  }
  card.querySelectorAll<HTMLElement>(".pj-prog b").forEach((b, k) => {
    b.style.transform = `scaleX(${k < idx ? 1 : k === idx ? local : 0})`
  })
  const on = card.querySelectorAll<HTMLElement>(".vp img")[idx]
  if (on) on.style.transform = `translate3d(0, ${-local * DRIFT}%, 0)`
}

export function Projects() {
  const { language } = useLanguage()
  const c = projectsContent[language]
  const { hiddenProjects } = useSettings()
  const shown = (p: Project) => !hiddenProjects.includes(p.image)
  const pro = (c.projects.professional as Project[]).filter(shown)
  const per = (c.projects.personal as Project[]).filter(shown)
  const root = useRef<HTMLElement>(null)
  const float = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState(-1)

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    const cards = q(".pj-card") as HTMLElement[]
    const mm = gsap.matchMedia()

    // Every screen size: cards stay pinned (sticky) while their "hold" scrolls by; the
    // hold's progress plays the site's moments inside the browser frame.
    mm.add({ desktop: "(min-width: 1101px) and (prefers-reduced-motion: no-preference)", mobile: "(max-width: 1100px) and (prefers-reduced-motion: no-preference)" }, (ctx) => {
      const top = ctx.conditions?.mobile ? 66 : 90 // matches .pj-card { top } in CSS
      cards.forEach((card, i) => {
        const p = pro[i]
        const ms = momentsOf(p)
        const base = host(p.liveUrl)
        paint(card, base, ms, 0, 0)
        const hold = card.nextElementSibling as HTMLElement | null
        if (ms.length > 1 && hold?.classList.contains("pj-hold")) {
          ScrollTrigger.create({
            trigger: hold, start: "top bottom", end: "bottom bottom", scrub: true,
            onUpdate: (st) => {
              const f = st.progress * ms.length
              const idx = Math.min(ms.length - 1, Math.floor(f))
              paint(card, base, ms, idx, Math.min(1, f - idx))
            },
          })
        }
        const next = cards[i + 1]
        if (next) {
          const st = { trigger: next, start: "top 70%", end: `top ${top}px`, scrub: true }
          gsap.to(card, { scale: ctx.conditions?.mobile ? 0.9 : 0.92, ease: "none", scrollTrigger: st })
          gsap.to(card.querySelector(".shade"), { opacity: 0.55, ease: "none", scrollTrigger: st })
        }
        gsap.fromTo(card.querySelector(".pj-n"), { xPercent: -30, opacity: 0 }, { xPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: card, start: "top 85%", end: "top 30%", scrub: true } })
      })
    })

    // Cursor-following preview for the personal list
    if (!isTouch() && !prefersReduced() && float.current) {
      const f = float.current
      const fx = gsap.quickTo(f, "x", { duration: 0.6, ease: "power3" })
      const fy = gsap.quickTo(f, "y", { duration: 0.6, ease: "power3" })
      const list = root.current!.querySelector(".pj-list") as HTMLElement
      const move = (e: MouseEvent) => { fx(e.clientX - 190); fy(e.clientY - 120) }
      const enter = () => gsap.to(f, { opacity: 1, scale: 1, duration: 0.5, ease: "expo.out" })
      const leave = () => gsap.to(f, { opacity: 0, scale: 0.6, duration: 0.4, ease: "power3.in" })
      list.addEventListener("mousemove", move)
      list.addEventListener("mouseenter", enter)
      list.addEventListener("mouseleave", leave)
      return () => { list.removeEventListener("mousemove", move); list.removeEventListener("mouseenter", enter); list.removeEventListener("mouseleave", leave) }
    }
  }, { scope: root, dependencies: [language] })


  return (
    <section id="projects" className="pj sec" ref={root} style={{ paddingLeft: 0, paddingRight: 0 }}>
      <div className="sec-head wrap">
        <div>
          <span className="lbl" data-rv="left">03 — {c.professionalTitle}</span>
          <h2 className="sec-title disp" data-rv="lines" style={{ marginTop: 20 }}>
            {c.title.split(" ").map((w, i) => (
              <span className="lm" key={`${language}-${i}`}><span className={i === 1 ? "acc" : ""}>{w}</span></span>
            ))}
          </h2>
        </div>
        <p className="sec-sub" data-rv="up">{c.description}</p>
      </div>

      <div className="pj-stack">
        {pro.map((p, i) => {
          const ms = momentsOf(p)
          return (
            <Fragment key={`${language}-${i}`}>
              <article className={`pj-card ${i % 2 ? "alt" : ""}`}>
                <div className="shade" />
                <div className="pj-info">
                  <div className="pj-top">
                    <span className="pj-n disp">{String(i + 1).padStart(2, "0")}</span>
                    <span className="mono" style={{ opacity: 0.6 }}>{String(i + 1).padStart(2, "0")} / {String(pro.length).padStart(2, "0")}</span>
                  </div>
                  <h3 className="pj-title disp">{p.title}</h3>
                  <p className="pj-desc">{p.description}</p>
                  <div className="pj-tags">{p.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                  <div className="pj-links">
                    {valid(p.liveUrl) && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-acc" data-cursor={language === "es" ? "ABRIR" : "OPEN"}>{c.viewProject}<ArrowUpRight size={16} className="arr" /></a>}
                    {valid(p.githubUrl) && p.githubUrl !== p.liveUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="btn"><Github size={15} />{c.viewCode}</a>}
                  </div>
                  {ms.length > 1 && (
                    <span className="pj-hint mono">{language === "es" ? `${ms.length} momentos · sigue bajando` : `${ms.length} moments · keep scrolling`}</span>
                  )}
                </div>
                <a className="pj-shot" href={valid(p.liveUrl) ? p.liveUrl : undefined} target="_blank" rel="noopener noreferrer" data-cursor={language === "es" ? "VISITAR" : "VISIT"} aria-label={`${c.viewProject}: ${p.title}`}>
                  <div className="bar"><i /><i /><i /><span className="pj-url">{host(p.liveUrl)}</span></div>
                  {ms.length > 1 && <div className="pj-prog" aria-hidden="true">{ms.map((mo, k) => <i key={k} data-k={k} title={mo.label}><b /></i>)}</div>}
                  <div className="vp">
                    {ms.map((mo, k) => (
                      <img key={mo.image} src={opt(mo.image)} srcSet={optSet(mo.image)} sizes="(max-width: 1100px) 92vw, 55vw" alt={`${p.title} — ${mo.label}`} loading={k === 0 ? "lazy" : "lazy"} className={k === 0 ? "on" : ""} style={{ zIndex: k + 1 }} />
                    ))}
                  </div>
                  <span className="pj-mlabel" aria-hidden="true"><em>01</em>{ms[0].label}</span>
                  {p.featured && <span className="pj-feat mono">{language === "es" ? "Destacado" : "Featured"}</span>}
                </a>
              </article>
              {ms.length > 1 && <div className="pj-hold" style={{ height: `${(ms.length - 1) * HOLD_VH}vh` }} aria-hidden="true" />}
            </Fragment>
          )
        })}
      </div>

      {per.length > 0 && <div className="pj-personal">
        <div className="sec-head" style={{ marginBottom: 0 }}>
          <h3 className="disp" style={{ fontSize: "clamp(48px, 7vw, 120px)" }} data-rv="lines">
            <span className="lm"><span>{c.personalTitle.split(" ")[0]}</span></span>
            <span className="lm"><span className="acc">{c.personalTitle.split(" ").slice(1).join(" ")}</span></span>
          </h3>
        </div>
        <div className="pj-list">
          {per.map((p, i) => (
            <div className="pj-row" key={`${language}-${i}`} onMouseEnter={() => setHover(i)} data-rv="up">
              <span className="n mono">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <div className="thumb"><img src={opt(p.image, "sm")} alt="" loading="lazy" /></div>
                <h4 className="disp">{p.title}</h4>
                <p className="pj-row-d">{p.description}</p>
                <div className="pj-tags" style={{ margin: "14px 0 0" }}>{p.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
              </div>
              <div className="links">
                {valid(p.liveUrl) && <a className="lk" href={p.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={c.viewProject}><ArrowUpRight size={20} /></a>}
                {valid(p.githubUrl) && <a className="lk" href={p.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={c.viewCode}><Github size={18} /></a>}
                {valid(p.backendUrl) && <a className="lk" href={p.backendUrl} target="_blank" rel="noopener noreferrer" aria-label="Backend"><Server size={18} /></a>}
              </div>
            </div>
          ))}
        </div>
      </div>}

      <div className="pj-float" ref={float} aria-hidden="true">
        {per.map((p, i) => <img key={p.image} src={opt(p.image, "sm")} alt="" className={hover === i ? "on" : ""} />)}
      </div>
    </section>
  )
}
