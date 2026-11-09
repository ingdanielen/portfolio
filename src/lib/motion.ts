"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
  ScrollTrigger.config({ ignoreMobileResize: true })
}

export { gsap, ScrollTrigger, useGSAP }

export const isTouch = () =>
  typeof window !== "undefined" && !window.matchMedia("(hover: hover) and (pointer: fine)").matches

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Scrub smoothing: tighter on touch so pinned scenes follow the finger. */
export const scrubAmt = () => (isTouch() ? 0.35 : 1)

/** Optimized image path: /projects/jin-img.png -> /opt/jin-img.webp (or -sm). */
export function opt(src: string, size: "lg" | "sm" = "lg") {
  const name = src.split("/").pop()!.replace(/\.(png|jpe?g|webp)$/i, "")
  return `/opt/${name}${size === "sm" ? "-sm" : ""}.webp`
}

export function optSet(src: string) {
  return `${opt(src, "sm")} 820w, ${opt(src)} 1800w`
}

type LenisLike = {
  scrollTo: (t: Element | number | string, o?: Record<string, unknown>) => void
  stop: () => void
  start: () => void
}

export function getLenis(): LenisLike | null {
  if (typeof window === "undefined") return null
  return ((window as unknown as { __lenis?: LenisLike }).__lenis) ?? null
}

export function scrollToId(href: string) {
  const el = document.querySelector(href)
  if (!el) return
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(el, { duration: 1.6 })
  else el.scrollIntoView({ behavior: "smooth" })
}

/** Fires once the preloader has cleared the screen (or immediately if it never ran). */
export function onIntroReady(cb: () => void) {
  if (typeof window === "undefined") return () => {}
  if (document.documentElement.dataset.intro === "done") {
    cb()
    return () => {}
  }
  const h = () => cb()
  window.addEventListener("intro:done", h, { once: true })
  return () => window.removeEventListener("intro:done", h)
}

/** Text "decode" effect for mono labels. */
const GLYPHS = "!<>-_\\/[]{}=+*^?#01"
export function scramble(el: HTMLElement, finalText?: string, duration = 700) {
  const target = finalText ?? el.dataset.text ?? el.textContent ?? ""
  el.dataset.text = target
  const start = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / duration)
    const reveal = Math.floor(p * target.length)
    let out = ""
    for (let i = 0; i < target.length; i++) {
      if (i < reveal || target[i] === " ") out += target[i]
      else out += GLYPHS[(Math.random() * GLYPHS.length) | 0]
    }
    el.textContent = out
    if (p < 1) requestAnimationFrame(step)
    else el.textContent = target
  }
  requestAnimationFrame(step)
}
