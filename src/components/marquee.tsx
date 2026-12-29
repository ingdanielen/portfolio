"use client"

import { Fragment, useEffect, useRef, type ReactNode } from "react"
import { gsap, prefersReduced } from "@/lib/motion"
import { useLanguage } from "@/components/language-provider"

/** Separator glyph: a code-comment slash pair. */
export const Glyph = () => <span className="glyph" aria-hidden="true">//</span>

/**
 * Infinite track whose speed and direction follow the scroll velocity (Lenis).
 * `dir` 1 = moves left, -1 = moves right.
 */
export function VelocityTrack({ items, dir = 1, speed = 1, skew = false, filledEvery = 0 }: {
  items: ReactNode[]; dir?: 1 | -1; speed?: number; skew?: boolean; filledEvery?: number
}) {
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = track.current!
    const set = el.firstElementChild as HTMLElement
    el.querySelectorAll(".clone").forEach((n) => n.remove())
    const w0 = set.offsetWidth || 1
    const copies = Math.ceil((window.innerWidth * 2) / w0) + 1
    for (let i = 0; i < copies; i++) {
      const c = set.cloneNode(true) as HTMLElement
      c.classList.add("clone"); c.setAttribute("aria-hidden", "true")
      el.appendChild(c)
    }
    if (prefersReduced()) return
    let w = w0, x = dir > 0 ? 0 : -w, vel = 0
    const ro = new ResizeObserver(() => { w = set.offsetWidth || w })
    ro.observe(set)
    const tick = (_t: number, dt: number) => {
      const lenis = (window as unknown as { __lenis?: { velocity: number; direction: number } }).__lenis
      const v = lenis ? lenis.velocity : 0
      vel += (v - vel) * 0.1
      const sdir = lenis && lenis.direction ? lenis.direction : 1
      const boost = 1 + Math.min(Math.abs(vel) * 0.3, 7)
      x -= speed * dir * sdir * boost * (dt / 16.67)
      if (x <= -w) x += w
      if (x > 0) x -= w
      el.style.transform = `translate3d(${x}px,0,0)${skew ? ` skewX(${Math.max(-12, Math.min(12, -vel * 0.5))}deg)` : ""}`
    }
    // Only tick while the band is (nearly) on screen: four tracks writing transforms forever cost every idle frame
    const io = new IntersectionObserver(([e]) => { gsap.ticker.remove(tick); if (e.isIntersecting) gsap.ticker.add(tick) }, { rootMargin: "20% 0px" })
    io.observe(el.parentElement!)
    return () => { gsap.ticker.remove(tick); io.disconnect(); ro.disconnect() }
  }, [items.length, dir, speed, skew])

  return (
    <div className="mq-track" ref={track}>
      <div className="mq-set">
        {items.map((it, i) => (
          <Fragment key={i}>
            <span className={`disp ${filledEvery && i % filledEvery === 0 ? "f" : ""}`}>{it}</span>
            <Glyph />
          </Fragment>
        ))}
      </div>
    </div>
  )
}

const WORDS = {
  es: {
    a: ["Frontend", "Motion", "Next.js", "GSAP", "Interfaces", "Contenido", "TypeScript"],
    b: ["Si lo puedes imaginar", "lo puedo construir", "Código limpio", "Detalle obsesivo"],
  },
  en: {
    a: ["Frontend", "Motion", "Next.js", "GSAP", "Interfaces", "Content", "TypeScript"],
    b: ["If you can imagine it", "I can build it", "Clean code", "Obsessive detail"],
  },
}

export function Marquee() {
  const { language } = useLanguage()
  const w = WORDS[language]
  return (
    <div className="mq" aria-hidden="true">
      <div className="mq-band r"><VelocityTrack key={`a-${language}`} items={w.a} dir={1} speed={1.1} skew /></div>
      <div className="mq-band d"><VelocityTrack key={`b-${language}`} items={w.b} dir={-1} speed={0.9} filledEvery={2} /></div>
    </div>
  )
}
