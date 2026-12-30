"use client"

import { useEffect, useRef, useState } from "react"
import { Monitor, Smartphone, X } from "lucide-react"
import { PREVIEW, type PreviewMessage, type SiteSettings } from "@/lib/settings"

export interface Spot { path: string; at: string; label: string }

const SIZE = { desktop: { w: 1440, min: 820 }, phone: { w: 390, min: 700 } } as const
type Device = keyof typeof SIZE

/** The real site in a frame, told about every change before it is published. On small screens it loads only when opened. */
export function LivePreview({ settings, spot, lang, onLang, open, onClose }: { settings: SiteSettings; spot: Spot & { jump: number }; lang: "es" | "en"; onLang: (l: "es" | "en") => void; open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [device, setDevice] = useState<Device>("desktop")
  const [load, setLoad] = useState(false)
  const [ready, setReady] = useState(0)
  const [room, setRoom] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1101px)")
    const on = () => {
      if (!wide.matches) setDevice("phone")
      if (!wide.matches && !open) return
      try { sessionStorage.setItem("de:intro", "1") } catch {} // the short intro
      setLoad(true)
    }
    on()
    wide.addEventListener("change", on)
    return () => wide.removeEventListener("change", on)
  }, [open])

  useEffect(() => {
    if (!open) return
    close.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.documentElement.style.overflow = "hidden"
    window.addEventListener("keydown", key)
    return () => { document.documentElement.style.overflow = ""; window.removeEventListener("keydown", key) }
  }, [open, onClose])

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setRoom({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    // the site says it is listening each time it loads inside the frame
    const on = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.source === frame.current?.contentWindow && e.data?.kind === PREVIEW && e.data.ready) setReady((n) => n + 1)
    }
    window.addEventListener("message", on)
    return () => window.removeEventListener("message", on)
  }, [])

  useEffect(() => {
    if (!ready) return
    const m: PreviewMessage = { kind: PREVIEW, settings, lang, path: spot.path, at: spot.at, jump: spot.jump }
    frame.current?.contentWindow?.postMessage(m, window.location.origin)
  }, [settings, lang, spot, ready])

  const { w, min } = SIZE[device]
  const scale = room.w ? Math.min(1, room.w / w, device === "phone" ? room.h / min : 1) : 0
  const h = scale ? Math.min(device === "phone" ? 844 : 4000, Math.floor(room.h / scale)) : 0

  return (
    <aside className="pn-live grid-bg" data-open={open ? "" : undefined} aria-label="Vista previa del portafolio">
      <div className="pn-live-bar">
        <p className="mono"><i />{spot.label}</p>
        <div className="pn-live-t" role="group" aria-label="Idioma de la vista previa">
          {(["es", "en"] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => onLang(l)} aria-label={l === "es" ? "Español" : "Inglés"}>{l}</button>)}
        </div>
        <div className="pn-live-t dev" role="group" aria-label="Tamaño de la vista previa">
          <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")} aria-label="Computador"><Monitor size={16} /></button>
          <button type="button" aria-pressed={device === "phone"} onClick={() => setDevice("phone")} aria-label="Celular"><Smartphone size={16} /></button>
        </div>
        <button type="button" ref={close} className="pn-live-x" onClick={onClose} aria-label="Cerrar vista previa"><X size={20} /></button>
      </div>
      <div className="pn-live-box" ref={box}>
        <div className="pn-live-f" data-device={device} data-ready={ready ? "" : undefined} style={{ width: w * scale, height: h * scale }}>
          {load && scale > 0 && <iframe ref={frame} src="/" title="Tu portafolio con los cambios sin publicar" style={{ width: w, height: h, transform: `scale(${scale})` }} />}
        </div>
      </div>
    </aside>
  )
}
