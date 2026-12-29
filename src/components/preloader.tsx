"use client"

import { useEffect, useRef, useState } from "react"
import { gsap, prefersReduced, getLenis, opt } from "@/lib/motion"
import { useLanguage } from "@/components/language-provider"

const THUMBS = ["/projects/msc-surveyors.webp", "/projects/fervor-web.png", "/projects/jin-img.png", "/projects/landing-litsight.png", "/projects/zentro-img.png"]

const LINES = {
  es: [
    ["const ", "daniel", " = new Developer()"],
    ["daniel.", "build", "('experiencias')"],
    ["await ", "render", "(<Portafolio />)"],
  ],
  en: [
    ["const ", "daniel", " = new Developer()"],
    ["daniel.", "build", "('experiences')"],
    ["await ", "render", "(<Portfolio />)"],
  ],
}

const HERO = { src: "", srcset: "/opt/me-no-bg3-sm.webp 820w, /opt/me-no-bg3.webp 1800w", sizes: "(max-width: 768px) 80vw, 45vw" }

function finish() {
  if (document.documentElement.dataset.intro === "done") return
  document.documentElement.dataset.intro = "done"
  window.dispatchEvent(new Event("intro:done"))
}

export function Preloader() {
  const { language } = useLanguage()
  const root = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    if (prefersReduced()) { setGone(true); finish(); return }
    const lenis = getLenis()
    lenis?.stop()
    document.documentElement.style.overflow = "hidden"
    window.scrollTo(0, 0)

    const el = root.current!
    const num = el.querySelector(".pl-num") as HTMLElement
    const bar = el.querySelector(".pl-bar") as HTMLElement
    const imgs = Array.from(el.querySelectorAll(".pl-thumbs img")) as HTMLImageElement[]
    const total = LINES.es.flat().join("").length

    // Real loading progress over critical images, with a minimum show time
    const critical = [HERO, ...THUMBS.map((t) => ({ src: opt(t, "sm"), srcset: "", sizes: "" }))]
    let loaded = 0
    critical.forEach((s) => {
      const im = new Image()
      im.onload = im.onerror = () => { loaded++ }
      // same srcset/sizes as the <img> in the hero, so a phone never also downloads the desktop cut
      if (s.srcset) { im.sizes = s.sizes; im.srcset = s.srcset } else im.src = s.src
    })
    // Full show on the first visit; coming back within the same session it plays quicker
    let seen = false
    try { seen = sessionStorage.getItem("de:intro") === "1" } catch {}
    const minMs = seen ? 800 : 2000

    const t0 = performance.now()
    let shown = 0
    let raf = 0
    let flash = 0
    const loop = () => {
      const minT = Math.min(1, (performance.now() - t0) / minMs)
      const target = Math.min(loaded / critical.length, minT) * 100
      shown += (target - shown) * 0.1
      if (target >= 100 && shown > 99.3) shown = 100
      num.textContent = String(Math.round(shown)).padStart(3, "0")
      bar.style.transform = `scaleX(${shown / 100})`
      setTyped(Math.round((shown / 100) * total))
      const f = Math.floor(shown / 21) % imgs.length
      if (f !== flash) { imgs.forEach((im, i) => { im.style.opacity = i === f ? "1" : "0" }); flash = f }
      if (shown >= 100) { outro(); return }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const hard = setTimeout(() => { cancelAnimationFrame(raf); outro() }, 7000)

    let done = false
    function outro() {
      if (done) return
      done = true
      clearTimeout(hard)
      let closed = false
      const close = () => {
        if (closed) return
        closed = true
        try { sessionStorage.setItem("de:intro", "1") } catch {}
        finish()
        document.documentElement.style.overflow = ""
        getLenis()?.start()
        setGone(true)
      }
      // Safety net: never block the page if the animation frame loop is throttled
      setTimeout(close, 2600)
      const tl = gsap.timeline({ onComplete: close })
      tl.to(el.querySelector(".pl-in"), { opacity: 0, y: -40, duration: 0.5, ease: "power3.in" }, 0.15)
        .add(() => finish(), 0.55)
        .to(el.querySelectorAll(".pl-col"), { yPercent: -100, duration: 1.05, ease: "expo.inOut", stagger: 0.06 }, 0.45)
    }
    return () => { cancelAnimationFrame(raf); clearTimeout(hard) }
  }, [])

  if (gone) return null

  // Typewriter over the three code lines
  let budget = typed
  const lines = LINES[language].map((parts, li) => {
    const out = parts.map((p, pi) => {
      const take = Math.max(0, Math.min(p.length, budget))
      budget -= take
      const txt = p.slice(0, take)
      return <span key={pi} className={pi === 1 ? "k" : undefined}>{txt}</span>
    })
    return <div key={li}><span style={{ opacity: 0.4 }}>{String(li + 1).padStart(2, "0")}  </span>{out}{budget <= 0 && typed > 0 && li === LINES[language].findIndex((_, i) => {
      const len = LINES[language].slice(0, i + 1).flat().join("").length
      return len >= typed
    }) ? <span className="caret" /> : null}</div>
  })

  return (
    <div className="pl" ref={root} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => <div key={i} className="pl-col" />)}
      <div className="pl-in">
        <div className="pl-code">{lines}</div>
        <div className="pl-thumbs">
          {THUMBS.map((t) => <img key={t} src={opt(t, "sm")} alt="" />)}
        </div>
        <div className="pl-bot">
          <div className="pl-num disp">000</div>
          <div className="pl-meta">Daniel Escorcia<br />{language === "es" ? "Ingeniero de Sistemas" : "Systems Engineer"}<br />Barranquilla — CO</div>
        </div>
      </div>
      <div className="pl-bar" />
    </div>
  )
}
