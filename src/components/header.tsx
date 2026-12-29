"use client"

import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import { ArrowUpRight, Moon, Sun } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { navItems } from "@/constants"
import { getLenis, scramble, ScrollTrigger, onIntroReady, gsap } from "@/lib/motion"
import { revealTheme } from "@/lib/theme-reveal"

function Clock({ className }: { className?: string }) {
  const [t, setT] = useState("")
  useEffect(() => {
    const f = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
    const tick = () => setT(f.format(new Date()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return className ? <span className={className}>BAQ {t}</span> : <span className="hd-clock hd-desk">BAQ <b>●</b> {t}</span>
}

export function Header() {
  const { theme, setTheme } = useTheme()
  const { language, setLanguage } = useLanguage()
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("home")
  const hd = useRef<HTMLElement>(null)
  const nav = useRef<HTMLElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const dock = useRef<HTMLElement>(null)
  const prog = useRef<HTMLDivElement>(null)

  useEffect(() => setMounted(true), [])

  // Intro, solid background once scrolled, progress. The nav never hides: every section stays one click away
  useEffect(() => {
    const el = hd.current!
    gsap.set(el, { yPercent: -120 })
    const off = onIntroReady(() => gsap.to(el, { yPercent: 0, duration: 1.1, ease: "expo.out", delay: 0.6, clearProps: "transform" }))
    const st = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (s) => {
        const y = s.scroll()
        el.classList.toggle("solid", y > 40)
        if (prog.current) prog.current.style.transform = `scaleX(${s.progress})`
      },
    })
    return () => { off(); st.kill() }
  }, [])

  // The bar takes the tone of the inverted sections while they pass under it
  useEffect(() => {
    const el = hd.current!
    let io: IntersectionObserver | undefined, t: ReturnType<typeof setTimeout>
    const under = new Set<Element>()
    const watch = () => {
      io?.disconnect(); under.clear()
      const mid = Math.round(el.offsetHeight / 2)
      io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) under.add(e.target); else under.delete(e.target) })
        const has = (c: string) => [...under].some((s) => s.classList.contains(c))
        el.classList.toggle("inv", has("sk") || has("ft"))
        el.classList.toggle("stage", has("rl-pin")) // the reel's stage is dark in both themes
      }, { rootMargin: `${-mid}px 0px ${mid + 1 - window.innerHeight}px 0px` })
      document.querySelectorAll(".sk, .ft, .rl-pin").forEach((s) => io!.observe(s))
    }
    const later = () => { clearTimeout(t); t = setTimeout(watch, 200) }
    watch()
    window.addEventListener("resize", later)
    return () => { io?.disconnect(); clearTimeout(t); window.removeEventListener("resize", later) }
  }, [])

  // Active section tracking
  useEffect(() => {
    const ids = navItems.map((n) => n.href.slice(1))
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id) })
    }, { rootMargin: "-45% 0px -50% 0px" })
    ids.forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s) })
    return () => io.disconnect()
  }, [])

  // Sliding pill under the active link
  useEffect(() => {
    const a = nav.current?.querySelector(`a[href="#${active}"]`) as HTMLElement | null
    if (!a || !pill.current) return
    pill.current.style.width = `${a.offsetWidth}px`
    pill.current.style.transform = `translateX(${a.offsetLeft - 5}px)`
  }, [active, language, mounted])

  // Mobile dock: keep the active section's chip in view
  useEffect(() => {
    const d = dock.current
    const a = d?.querySelector(`a[href="#${active}"]`) as HTMLElement | null
    if (d && a && getComputedStyle(d).display !== "none") d.scrollTo({ left: a.offsetLeft - (d.clientWidth - a.offsetWidth) / 2, behavior: "smooth" })
  }, [active])

  useEffect(() => {
    const l = getLenis()
    if (open) l?.stop(); else l?.start()
    if (open) gsap.fromTo(".mm a.mm-l", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.05, delay: 0.25 })
  }, [open])

  const label = (n: (typeof navItems)[number]) => (language === "es" ? n.name : n.nameEn)
  const toggleTheme = (e: React.MouseEvent<HTMLElement>) => revealTheme(theme === "dark" ? "light" : "dark", setTheme, e)
  const toggleLang = () => setLanguage(language === "es" ? "en" : "es")

  return (
    <>
      <div className="hd-prog" ref={prog} />
      <header className="hd" ref={hd}>
        <a href="#home" className="hd-logo" aria-label="Daniel Escorcia">
          <span className="hd-mark">DE</span>
          <span className="hd-name">Daniel Escorcia<small>{language === "es" ? "Ingeniero de Sistemas · Web" : "Systems Engineer · Web"}</small></span>
        </a>

        <nav className="hd-nav" ref={nav} aria-label={language === "es" ? "Navegación principal" : "Main navigation"}>
          <span className="hd-pill" ref={pill} />
          {navItems.map((n) => (
            <a key={n.href} href={n.href} className={active === n.href.slice(1) ? "on" : ""}
              onMouseEnter={(e) => scramble(e.currentTarget.querySelector("span")!, label(n), 420)}>
              <span key={language}>{label(n)}</span>
            </a>
          ))}
        </nav>

        <div className="hd-right">
          <Clock />
          <a href={`/cotizar${language === "en" ? "?lang=en" : ""}`} className="hd-btn hd-cta" data-cursor={language === "es" ? "COTIZAR" : "QUOTE"}>
            <ArrowUpRight size={14} /><span className="t">{language === "es" ? "Cotizar" : "Get a quote"}</span>
          </a>
          <button className="hd-btn hd-desk" onClick={toggleLang} aria-label={language === "es" ? "Switch to English" : "Cambiar a español"}>
            <span className={language === "es" ? "on" : "off"}>ES</span>/<span className={language === "en" ? "on" : "off"}>EN</span>
          </button>
          <button className="hd-btn" onClick={toggleTheme} aria-label={language === "es" ? "Cambiar tema" : "Toggle theme"}>
            {mounted && theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button className={`hd-btn hd-ham ${open ? "open" : ""}`} onClick={() => setOpen(!open)} aria-label={language === "es" ? (open ? "Cerrar menú" : "Abrir menú") : open ? "Close menu" : "Open menu"} aria-expanded={open}>
            <i /><i /><i />
          </button>
        </div>
      </header>

      <nav className={`dock ${open ? "off" : ""}`} ref={dock} aria-label={language === "es" ? "Secciones" : "Sections"}>
        {navItems.map((n, i) => (
          <a key={n.href} href={n.href} className={active === n.href.slice(1) ? "on" : ""} aria-current={active === n.href.slice(1) ? "true" : undefined}>
            <small>0{i + 1}</small>{label(n)}
          </a>
        ))}
      </nav>

      <div className={`mm ${open ? "open" : ""}`} aria-hidden={!open}>
        {navItems.map((n, i) => (
          <a key={n.href} href={n.href} className="mm-l disp" onClick={() => setOpen(false)}>
            <small>0{i + 1}</small>{label(n)}
          </a>
        ))}
        <div className="mm-foot">
          <button className="hd-btn" onClick={toggleLang}>{language === "es" ? "English" : "Español"}</button>
          <button className="hd-btn" onClick={toggleTheme}>{mounted && theme === "dark" ? (language === "es" ? "Claro" : "Light") : language === "es" ? "Oscuro" : "Dark"}</button>
          <a className="hd-btn" href={`/cotizar${language === "en" ? "?lang=en" : ""}`}>{language === "es" ? "Cotizar proyecto" : "Get a quote"}</a>
          <Clock className="hd-btn" />
        </div>
      </div>
    </>
  )
}
