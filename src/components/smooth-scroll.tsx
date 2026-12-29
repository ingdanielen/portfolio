"use client"

import { useEffect, type ReactNode } from "react"
import Lenis from "lenis"
import { gsap, ScrollTrigger, prefersReduced } from "@/lib/motion"
import { useLanguage } from "@/components/language-provider"

/**
 * Lenis smooth scroll synced to GSAP's ticker, plus the [data-rv] reveal system:
 * IntersectionObserver + CSS transitions, with a timer sweep as a safety net so
 * content never stays hidden on slow or throttled devices.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const { language } = useLanguage()

  useEffect(() => {
    if (prefersReduced()) {
      document.documentElement.classList.add("reduced")
      return
    }
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false })
    ;(window as unknown as { __lenis?: Lenis }).__lenis = lenis
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!a) return
      const href = a.getAttribute("href")
      if (!href || href.length < 2) return
      const el = document.querySelector(href)
      if (!el) return
      e.preventDefault()
      lenis.scrollTo(el as HTMLElement, { duration: 1.6 })
    }
    document.addEventListener("click", onAnchor)

    return () => {
      document.removeEventListener("click", onAnchor)
      gsap.ticker.remove(tick)
      lenis.destroy()
      delete (window as unknown as { __lenis?: Lenis }).__lenis
    }
  }, [])

  // Reveal system
  useEffect(() => {
    const reduced = prefersReduced()
    const pending = new Set<HTMLElement>()

    const show = (el: HTMLElement, k: number) => {
      if (el.dataset.rvState) return
      el.dataset.rvState = "in"
      el.style.setProperty("--rv-delay", `${k * 0.08}s`)
      io?.unobserve(el)
      pending.delete(el)
      setTimeout(() => { el.dataset.rvState = "done" }, 1800 + k * 80)
    }
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          let k = 0
          entries.forEach((e) => { if (e.isIntersecting) show(e.target as HTMLElement, k++) })
        }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 })
      : null

    const sweep = () => {
      const vh = window.innerHeight
      let k = 0
      pending.forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top < vh * 0.94 && r.bottom > 0 && (r.width || r.height)) show(el, k++)
      })
    }
    const track = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>("[data-rv]").forEach((el) => {
        if (el.dataset.rvState || pending.has(el)) return
        if (reduced) { el.dataset.rvState = "done"; return }
        pending.add(el)
        io?.observe(el)
      })
    }
    track(document)
    const mo = new MutationObserver((muts) => {
      muts.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) track(n as Element) }))
    })
    mo.observe(document.body, { childList: true, subtree: true })
    const timer = setInterval(sweep, 300)

    return () => { mo.disconnect(); io?.disconnect(); clearInterval(timer) }
  }, [])

  // Text changes width/height: re-measure every trigger in page order
  useEffect(() => {
    const t = setTimeout(() => { ScrollTrigger.sort(); ScrollTrigger.refresh() }, 120)
    return () => clearTimeout(t)
  }, [language])

  useEffect(() => {
    let rt: ReturnType<typeof setTimeout>
    let last = 0
    const height = () => document.documentElement.scrollHeight
    const refresh = () => { ScrollTrigger.refresh(); last = height() }
    // A lazy image usually lands in a box that already has its size: re-measure only if the page actually moved
    const onLoad = (e: Event) => {
      if ((e.target as HTMLElement).tagName !== "IMG") return
      clearTimeout(rt)
      rt = setTimeout(() => { if (Math.abs(height() - last) > 2) refresh() }, 250)
    }
    document.addEventListener("load", onLoad, true)
    window.addEventListener("load", refresh)
    document.fonts?.ready.then(refresh)
    return () => {
      clearTimeout(rt)
      document.removeEventListener("load", onLoad, true)
      window.removeEventListener("load", refresh)
    }
  }, [])

  // Warm lazy images two screens before their section arrives (instead of downloading the whole page up front),
  // so pinned media is decoded before the scroll reaches it.
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return
      io.unobserve(e.target)
      e.target.querySelectorAll<HTMLImageElement>("img[loading='lazy']").forEach((im) => { im.loading = "eager"; im.decode?.().catch(() => {}) })
    }), { rootMargin: "200% 0px" })
    const t = setTimeout(() => document.querySelectorAll("main > *:not(#projects), .pj-stack > *, .pj-personal, footer").forEach((el) => io.observe(el)), 1200)
    return () => { clearTimeout(t); io.disconnect() }
  }, [])

  // Looping CSS animations rest while their section is off screen
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.toggleAttribute("data-off", !e.isIntersecting)), { rootMargin: "10% 0px" })
    document.querySelectorAll("main > *, footer").forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return <>{children}</>
}
