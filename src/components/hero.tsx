"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowDownRight, Download } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useSettings } from "@/components/settings-provider"
import { heroContent } from "@/constants"
import { availabilityLabel } from "@/lib/settings"
import { gsap, useGSAP, onIntroReady, scramble, isTouch, prefersReduced } from "@/lib/motion"

const ROLES = {
  es: ["Desarrollador Web", "Ingeniero de Sistemas", "Motion & GSAP", "Productor de contenido"],
  en: ["Web Developer", "Systems Engineer", "Motion & GSAP", "Content Producer"],
}

const Chars = ({ text }: { text: string }) => (
  <>{text.split("").map((c, i) => <span key={i} className="ch">{c}</span>)}</>
)

export function Hero(_props: { useProfileImage?: boolean }) {
  const { language, isReady } = useLanguage()
  const site = useSettings()
  const base = heroContent[language]
  const c = { ...base, tagline: site.tagline[language] || base.tagline, description: site.description[language] || base.description }
  const root = useRef<HTMLElement>(null)
  const greet = useRef<HTMLSpanElement>(null)
  const [role, setRole] = useState(0)
  const [first, ...rest] = c.name.split(" ")
  const cv = !isReady || language === "es" ? "/pdf/Daniel Escorcia - Desarrollador Web.pdf" : "/pdf/Daniel Escorcia - Web Developer.pdf"

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    const reduced = prefersReduced()
    gsap.set(q(".n1 .ch, .n2 .ch"), { yPercent: 110 })
    gsap.set(q(".hero-photo"), { yPercent: 18, opacity: 0 })
    gsap.set(q(".hero-info > *, .hero-side > *, .hero-coords, .hero-scroll"), { y: 30, opacity: 0 })
    gsap.set(q(".hero-chip"), { scale: 0.6, opacity: 0 })

    const off = onIntroReady(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } })
      tl.to(q(".n1 .ch"), { yPercent: 0, duration: 1.4, stagger: 0.05 }, 0)
        .to(q(".hero-block"), { clipPath: "inset(0% 0 0 0)", duration: 1.3, ease: "expo.inOut" }, 0.1)
        .to(q(".hero-photo"), { yPercent: 0, opacity: 1, duration: 1.6 }, 0.35)
        .to(q(".n2 .ch"), { yPercent: 0, duration: 1.4, stagger: 0.04 }, 0.5)
        .to(q(".hero-info > *, .hero-side > *, .hero-coords, .hero-scroll"), { y: 0, opacity: 1, duration: 1.1, stagger: 0.07 }, 0.8)
        .to(q(".hero-chip"), { scale: 1, opacity: 1, duration: 1, stagger: 0.12, ease: "back.out(1.7)" }, 1.1)
        .add(() => { if (greet.current) scramble(greet.current, undefined, 900) }, 0.9)
    })

    if (!reduced) {
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true }
      gsap.to(q(".n1"), { xPercent: -22, ease: "none", scrollTrigger: st })
      gsap.to(q(".n2"), { xPercent: 22, ease: "none", scrollTrigger: st })
      gsap.to(q(".hero-photo"), { scale: 1.1, yPercent: -6, ease: "none", scrollTrigger: st })
      gsap.to(q(".hero-block"), { yPercent: 25, ease: "none", scrollTrigger: st })
      gsap.to(q(".hero-info, .hero-side"), { y: -80, opacity: 0, ease: "none", scrollTrigger: { ...st, start: "15% top" } })
    }

    if (!isTouch() && !reduced) {
      const movers = q("[data-depth]").map((el) => ({
        d: parseFloat((el as HTMLElement).dataset.depth || "1"),
        x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }),
        y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
      }))
      const move = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5
        movers.forEach((m) => { m.x(nx * 40 * m.d); m.y(ny * 30 * m.d) })
      }
      root.current!.addEventListener("mousemove", move)
      return () => { off(); root.current?.removeEventListener("mousemove", move) }
    }
    return off
  }, { scope: root })

  useEffect(() => {
    if (prefersReduced()) return
    const id = setInterval(() => setRole((r) => (r + 1) % ROLES.es.length), 2400)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const el = root.current?.querySelector(".hero-roles span") as HTMLElement | null
    if (el) gsap.fromTo(el, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: "expo.out" })
  }, [role, language])

  return (
    <section id="home" className="hero grid-bg" ref={root}>
      <h1 className="sr-only">{c.name} — {c.greeting.replace("// ", "")}. {c.tagline}</h1>

      <div className="hero-coords mono" style={{ color: "var(--fg-2)" }}>10.96° N — 74.78° W · Barranquilla</div>

      {/* Stage: name + photo. display: contents on desktop; on phones a container sized by the space left */}
      <div className="hero-stage">
      <div className="hero-name n1 disp" aria-hidden="true" style={{ overflow: "hidden" }}><Chars text={first} /></div>
      <div className="hero-block" aria-hidden="true" />
      <div className="hero-photo" data-depth="0.35">
        <img src="/opt/me-no-bg3.webp" srcSet="/opt/me-no-bg3-sm.webp 820w, /opt/me-no-bg3.webp 1800w" sizes="(max-width: 768px) 80vw, 45vw" alt={language === "es" ? "Daniel Escorcia, Ingeniero de Sistemas y desarrollador web" : "Daniel Escorcia, Systems Engineer and web developer"} width={1002} height={1432} fetchPriority="high" />
      </div>
      {/* same tweens as n1 (shared class): a ghost of the name over the figure, so the covered letters still read */}
      <div className="hero-name n1 echo disp" aria-hidden="true" style={{ overflow: "hidden" }}><Chars text={first} /></div>
      <div className="hero-name n2 disp" aria-hidden="true" style={{ overflow: "hidden" }}><Chars text={rest.join(" ")} /></div>
      </div>

      <div className="hero-chip" data-depth="1.4" style={{ left: "27%", top: "66%" }}><span className="k">&lt;</span>Frontend <span className="k">/&gt;</span></div>
      <div className="hero-chip" data-depth="2" style={{ right: "17%", top: "28%" }}>gsap.<span className="k">to</span>(ideas)</div>
      <div className="hero-chip" data-depth="1" style={{ right: "22%", bottom: "26%" }}><span className="k">✓</span> next build</div>

      <div className="hero-info">
        <span className="lbl" ref={greet} key={language}>{c.greeting}</span>
        <p className="hero-tag">{c.tagline}</p>
        <p className="hero-desc">{c.description}</p>
        <div className="hero-cta">
          <a href="#projects" className="btn btn-acc" data-cursor={language === "es" ? "VER" : "VIEW"}>{c.cta}<ArrowDownRight size={16} className="arr" /></a>
          <a href={cv} download className="btn">{c.resume}<Download size={15} /></a>
        </div>
      </div>

      <div className="hero-side">
        <span className="hero-status mono" data-av={site.availability}><i />{availabilityLabel(site, language)}</span>
        <div className="hero-roles mono"><span key={`${role}-${language}`}>{ROLES[language][role]}</span></div>
      </div>

      <div className="hero-scroll mono" style={{ color: "var(--fg-2)" }}>{language === "es" ? "Desliza" : "Scroll"} <i /></div>
    </section>
  )
}
