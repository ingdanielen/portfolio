"use client"

import { useEffect, useRef } from "react"
import { gsap, isTouch } from "@/lib/motion"

/** Dot + lagging ring. Elements with data-cursor="LABEL" turn the ring into an accent label. */
export default function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (isTouch()) return
    document.body.classList.add("has-cursor")
    const d = dot.current!, r = ring.current!
    gsap.set([d, r], { x: -100, y: -100 })
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3" })
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3" })
    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" })
    const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" })
    const move = (e: MouseEvent) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY) }
    const SEL = "[data-cursor], a, button, [role='button'], input, textarea, label"
    const over = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest(SEL) as HTMLElement | null
      const txt = el?.getAttribute("data-cursor") || ""
      r.classList.toggle("is-label", !!txt)
      r.classList.toggle("is-hover", !!el && !txt)
      if (label.current) label.current.textContent = txt
    }
    const leave = () => gsap.to([d, r], { opacity: 0, duration: 0.3 })
    const enter = () => gsap.to([d, r], { opacity: 1, duration: 0.3 })
    window.addEventListener("mousemove", move, { passive: true })
    document.addEventListener("mouseover", over)
    document.documentElement.addEventListener("mouseleave", leave)
    document.documentElement.addEventListener("mouseenter", enter)
    return () => {
      document.body.classList.remove("has-cursor")
      window.removeEventListener("mousemove", move)
      document.removeEventListener("mouseover", over)
      document.documentElement.removeEventListener("mouseleave", leave)
      document.documentElement.removeEventListener("mouseenter", enter)
    }
  }, [])

  return (
    <>
      <div ref={dot} className="cur-dot hidden md:block" aria-hidden="true" />
      <div ref={ring} className="cur-ring hidden md:flex" aria-hidden="true"><span ref={label} /></div>
    </>
  )
}
