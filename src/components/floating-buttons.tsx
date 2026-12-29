"use client"

import { useEffect, useRef } from "react"
import { ArrowUp } from "lucide-react"
import { ScrollTrigger, getLenis, isTouch } from "@/lib/motion"
import { useLanguage } from "@/components/language-provider"

/** Back-to-top button with a scroll-progress ring. */
export function FloatingNav() {
  const { language } = useLanguage()
  const btn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const touch = isTouch()
    const st = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (s) => {
        const el = btn.current
        if (!el) return
        el.style.setProperty("--p", s.progress.toFixed(3))
        el.classList.toggle("show", s.scroll() > window.innerHeight * 1.2 && s.progress < 0.96 && (!touch || s.direction < 0))
      },
    })
    return () => st.kill()
  }, [])

  const up = () => { const l = getLenis(); if (l) l.scrollTo(0, { duration: 2 }); else window.scrollTo({ top: 0, behavior: "smooth" }) }

  return (
    <button ref={btn} className="fab" onClick={up} aria-label={language === "es" ? "Volver arriba" : "Back to top"}>
      <svg className="fab-ring" viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="27" /></svg>
      <ArrowUp size={18} />
    </button>
  )
}
