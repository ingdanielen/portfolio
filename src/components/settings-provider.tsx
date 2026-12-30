"use client"

import { Fragment, createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { useLanguage } from "@/components/language-provider"
import { DEFAULT_SETTINGS, PREVIEW, cleanSettings, type PreviewMessage, type SiteSettings } from "@/lib/settings"

const Ctx = createContext<SiteSettings>(DEFAULT_SETTINGS)
export const useSettings = () => useContext(Ctx)

type Scroller = { scrollTo: (to: Element | number, o?: object) => void }

const LEAD = 40
let trip = 0

/** Scrolls to a part of the page once the intro has finished. Only the latest request counts. */
function show(at: string, id = ++trip, tries = 100, fixes = 3) {
  if (id !== trip) return
  const intro = document.querySelector(".pl") && document.documentElement.dataset.intro !== "done"
  const el = document.querySelector(at)
  if ((intro || !el) && tries) { window.setTimeout(() => show(at, id, tries - 1, fixes), 120); return }
  if (!el) return
  const lenis = (window as unknown as { __lenis?: Scroller }).__lenis
  if (lenis) lenis.scrollTo(el, { duration: 1.1, force: true, offset: -LEAD })
  else el.scrollIntoView({ behavior: "smooth" })
  // Sections above may still grow while the page loads: check the landing and correct it
  if (fixes) window.setTimeout(() => {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
    const off = el.getBoundingClientRect().top - LEAD
    if (id === trip && Math.abs(off) > 90 && !(atEnd && off > 0)) show(at, id, tries, fixes - 1)
  }, 1500)
}

/**
 * What Daniel changed from the panel, available to every public component.
 * Inside the panel's live preview (same site only) it also shows changes that are not published yet.
 */
export function SettingsProvider({ value, children }: { value: SiteSettings; children: ReactNode }) {
  const [draft, setDraft] = useState<SiteSettings | null>(null)
  const { setLanguage } = useLanguage()
  const speak = useRef(setLanguage)
  speak.current = setLanguage

  useEffect(() => {
    if (window.parent === window) return
    let jump = -1
    const on = (e: MessageEvent<PreviewMessage>) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.kind !== PREVIEW) return
      const m = e.data
      if (m.jump !== jump && window.location.pathname !== m.path) { window.location.replace(m.path); return }
      setDraft(cleanSettings(m.settings).settings)
      speak.current(m.lang, false)
      if (m.jump !== jump) { jump = m.jump; show(m.at) }
    }
    const free = () => { trip++ } // whoever scrolls the preview by hand is in charge
    window.addEventListener("message", on)
    window.addEventListener("wheel", free, { passive: true })
    window.addEventListener("touchmove", free, { passive: true })
    window.parent.postMessage({ kind: PREVIEW, ready: true }, window.location.origin)
    return () => {
      window.removeEventListener("message", on)
      window.removeEventListener("wheel", free)
      window.removeEventListener("touchmove", free)
    }
  }, [])

  // Hiding a project changes the pinned stack: in the preview the page is built again instead of patched
  const hidden = draft?.hiddenProjects.join("|")
  const key = hidden !== undefined && hidden !== value.hiddenProjects.join("|") ? hidden || "all" : ""
  return <Ctx.Provider value={draft ?? value}><Fragment key={key}>{children}</Fragment></Ctx.Provider>
}
