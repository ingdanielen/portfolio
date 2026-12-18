"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Captions, Pause, Play, RotateCcw } from "lucide-react"
import { gsap, prefersReduced } from "@/lib/motion"
import type { ExplainerId, Lang } from "@/lib/quote/types"
import { SCENES } from "./explainers"

const W = 640
const H = 360

const fmt = (s: number) => {
  const v = Math.max(0, Math.floor(s))
  return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`
}

interface Props {
  id: ExplainerId
  lang: Lang
  /** Jump to a chapter (index) — used when the user points at a product card. */
  chapter?: number | null
  autoPlay?: boolean
  label?: string
}

/**
 * Plays a code-built motion scene like a short video: play/pause, scrub,
 * chapters, timecode and subtitles. Autoplays only while on screen.
 */
export function ExplainerPlayer({ id, lang, chapter = null, autoPlay = true, label }: Props) {
  const scene = SCENES[id]
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const visible = useRef(false)
  const dragging = useRef(false)

  const [scale, setScale] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [cap, setCap] = useState(0)
  const [chap, setChap] = useState(0)
  const [cc, setCc] = useState(true)
  const [reduced, setReduced] = useState(false)

  // Fit the fixed 640×360 canvas to the container
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Build the timeline for this scene + language
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const red = prefersReduced()
    setReduced(red)
    const q = gsap.utils.selector(el)
    let lastCap = -1
    let lastChap = -1
    const ctx = gsap.context(() => {
      const t = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.out" },
        onUpdate: () => {
          const now = t.time()
          if (fill.current) fill.current.style.transform = `scaleX(${t.progress()})`
          if (clock.current) clock.current.textContent = `${fmt(now)} / ${fmt(scene.duration)}`
          let ci = 0
          scene.captions.forEach((c, i) => { if (now >= c.t - 0.001) ci = i })
          if (ci !== lastCap) { lastCap = ci; setCap(ci) }
          if (scene.chapters) {
            let hi = 0
            scene.chapters.forEach((c, i) => { if (now >= c.t - 0.001) hi = i })
            if (hi !== lastChap) { lastChap = hi; setChap(hi) }
          }
        },
        onComplete: () => { setPlaying(false); setEnded(true) },
      })
      scene.build(t, q)
      // pad so the timeline length matches the scene's declared duration
      if (t.duration() < scene.duration) t.to({}, { duration: scene.duration - t.duration() })
      tl.current = t
      if (red) t.progress(1)
      else t.progress(0)
    }, el)
    setEnded(false)
    setPlaying(false)
    return () => { ctx.revert(); tl.current = null }
  }, [id, lang, scene])

  const play = useCallback(() => {
    const t = tl.current
    if (!t) return
    if (t.progress() >= 1) t.restart()
    else t.play()
    setPlaying(true)
    setEnded(false)
  }, [])

  const pause = useCallback(() => {
    tl.current?.pause()
    setPlaying(false)
  }, [])

  // Autoplay while visible; pause when scrolled away
  useEffect(() => {
    const el = box.current
    if (!el || !autoPlay) return
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting
      if (prefersReduced()) return
      if (e.isIntersecting) {
        const t = tl.current
        if (t && t.progress() < 1 && !dragging.current) { t.play(); setPlaying(true) }
      } else {
        tl.current?.pause()
        setPlaying(false)
      }
    }, { threshold: 0.45 })
    io.observe(el)
    return () => io.disconnect()
  }, [autoPlay, id, lang])

  // External chapter jump
  useEffect(() => {
    if (chapter === null || !scene.chapters) return
    const c = scene.chapters[chapter]
    const t = tl.current
    if (!c || !t) return
    t.seek(c.t + 0.01)
    if (!prefersReduced()) { t.play(); setPlaying(true); setEnded(false) }
  }, [chapter, scene])

  const seekTo = (clientX: number, bar: HTMLElement) => {
    const r = bar.getBoundingClientRect()
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
    tl.current?.progress(p)
    setEnded(p >= 1)
  }

  const onBarDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const bar = e.currentTarget
    bar.setPointerCapture(e.pointerId)
    dragging.current = true
    const wasPlaying = playing
    tl.current?.pause()
    seekTo(e.clientX, bar)
    const move = (ev: PointerEvent) => seekTo(ev.clientX, bar)
    const up = () => {
      dragging.current = false
      bar.removeEventListener("pointermove", move)
      bar.removeEventListener("pointerup", up)
      if (wasPlaying && (tl.current?.progress() ?? 1) < 1) tl.current?.play()
      else setPlaying(false)
    }
    bar.addEventListener("pointermove", move)
    bar.addEventListener("pointerup", up)
  }

  const onBarKey = (e: React.KeyboardEvent) => {
    const t = tl.current
    if (!t) return
    if (e.key === "ArrowRight") { t.seek(Math.min(scene.duration, t.time() + 1)); e.preventDefault() }
    if (e.key === "ArrowLeft") { t.seek(Math.max(0, t.time() - 1)); e.preventDefault() }
  }

  const jump = (i: number) => {
    const c = scene.chapters?.[i]
    const t = tl.current
    if (!c || !t) return
    t.seek(c.t + 0.01)
    if (!reduced) { t.play(); setPlaying(true); setEnded(false) }
  }

  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const caption = scene.captions[cap]?.text[lang] ?? ""

  return (
    <figure className={`xp ${playing ? "is-playing" : ""}`} aria-label={label ?? scene.title[lang]}>
      <div className="xp-screen" ref={box} style={{ aspectRatio: `${W} / ${H}` }}>
        <div className="xp-hud">
          <span className="xp-rec"><i />{playing ? "REC" : ended ? T("FIN", "END") : T("PAUSA", "PAUSED")}</span>
          <span className="xp-title">{scene.title[lang]}</span>
        </div>
        <div className="xs grid-bg" ref={stage} style={{ width: W, height: H, transform: `scale(${scale})` }} aria-hidden>
          {scene.render(lang)}
        </div>
        {cc && !reduced && (
          <div className="xp-cc in" aria-live="polite">
            <span key={`${cap}-${lang}`}>{caption}</span>
          </div>
        )}
        {(!playing) && !reduced && (
          <button type="button" className="xp-big" onClick={play} aria-label={ended ? T("Repetir", "Replay") : T("Reproducir", "Play")}>
            {ended ? <RotateCcw size={22} /> : <Play size={22} />}
          </button>
        )}
      </div>

      {cc && !reduced && (
        <div className="xp-cc out" aria-hidden>
          <span key={`${cap}-${lang}`}>{caption}</span>
        </div>
      )}
      <div className="xp-bar">
        <button type="button" className="xp-btn" onClick={playing ? pause : play} aria-label={playing ? T("Pausar", "Pause") : T("Reproducir", "Play")} disabled={reduced}>
          {playing ? <Pause size={14} /> : ended ? <RotateCcw size={14} /> : <Play size={14} />}
        </button>
        <div
          className="xp-track"
          role="slider"
          tabIndex={0}
          aria-label={T("Línea de tiempo", "Timeline")}
          aria-valuemin={0}
          aria-valuemax={Math.round(scene.duration)}
          onPointerDown={onBarDown}
          onKeyDown={onBarKey}
        >
          <div className="xp-rail"><div className="xp-fill" ref={fill} /></div>
          {scene.chapters?.map((c, i) => i > 0 && (
            <i key={i} className="xp-tick" style={{ left: `${(c.t / scene.duration) * 100}%` }} />
          ))}
        </div>
        <span className="xp-time mono" ref={clock}>{fmt(0)} / {fmt(scene.duration)}</span>
        <button type="button" className={`xp-btn ${cc ? "on" : ""}`} onClick={() => setCc(!cc)} aria-pressed={cc} aria-label={T("Subtítulos", "Subtitles")}>
          <Captions size={14} />
        </button>
      </div>

      {scene.chapters && (
        <div className="xp-chaps" role="tablist" aria-label={T("Capítulos", "Chapters")}>
          {scene.chapters.map((c, i) => (
            <button key={i} type="button" role="tab" aria-selected={chap === i} className={chap === i ? "on" : ""} onClick={() => jump(i)}>
              <small>0{i + 1}</small>{c.label[lang]}
            </button>
          ))}
        </div>
      )}

      {reduced && (
        <figcaption className="xp-transcript">
          {scene.captions.map((c, i) => <p key={i}>{c.text[lang]}</p>)}
        </figcaption>
      )}
    </figure>
  )
}
