"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Play, ArrowUpRight, Volume2, VolumeX } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { contentGalleryContent, videosContent, socialContent } from "@/constants"
import { gsap, useGSAP, scrubAmt, prefersReduced, getLenis, opt, optSet } from "@/lib/motion"

type Shot = { src: string; title: string }

/** Four cuts of the reel: language x orientation (16:9 for wide screens, 9:16 for phones held upright). */
const reelSrc = (lang: "es" | "en", vert: boolean) => `/video/reel-${lang}${vert ? "-v" : ""}.mp4`
const reelPoster = (lang: "es" | "en", vert: boolean) => `/video/reel-${lang}${vert ? "-v" : ""}.jpg`
const REEL_COPY = {
  es: { label: "Reel 2026", meta: "Motion graphics · 42 s", play: "Ver el reel con sonido", credit: "Lo hice yo: diseñado, programado y animado por Daniel Escorcia en HTML y GSAP renderizados a video, con capturas reales de cada proyecto.", mute: "Silenciar", unmute: "Activar sonido" },
  en: { label: "Reel 2026", meta: "Motion graphics · 42 s", play: "Watch the reel with sound", credit: "I made it: designed, coded and animated by Daniel Escorcia in HTML and GSAP rendered to video, with real footage of every project.", mute: "Mute", unmute: "Unmute" },
}

const tc = (p: number) => {
  const f = Math.floor(p * 90 * 24) // 90s of "footage" at 24fps
  const s = Math.floor(f / 24), fr = f % 24
  return `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}:${String(fr).padStart(2, "0")}`
}

export function ContentGallery() {
  const { language } = useLanguage()
  const c = contentGalleryContent[language]
  const videos = videosContent[language]
  const social = socialContent[language]
  const root = useRef<HTMLElement>(null)
  const tcRef = useRef<HTMLSpanElement>(null)
  const [lb, setLb] = useState<{ items: Shot[]; i: number } | null>(null)
  const reel = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const rc = REEL_COPY[language]
  const [vert, setVert] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px), (max-aspect-ratio: 4/5)") // phones: always the 9:16 cut
    const on = () => setVert(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  const REEL = reelSrc(language, vert)
  const REEL_POSTER = reelPoster(language, vert)
  useEffect(() => { setPlaying(false) }, [REEL])

  const playReel = useCallback(() => {
    const v = reel.current
    if (!v) return
    v.muted = false
    setMuted(false)
    v.play().then(() => setPlaying(true)).catch(() => { v.muted = true; setMuted(true); v.play().then(() => setPlaying(true)).catch(() => {}) })
  }, [])
  const toggleMute = useCallback(() => {
    const v = reel.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }, [])

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    if (prefersReduced()) return
    const frames = q(".rl-frame video")
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: q(".rl-pin")[0], pin: true, start: "top top", end: "+=170%", scrub: scrubAmt(), anticipatePin: 1,
        onUpdate: (s) => { if (tcRef.current) tcRef.current.textContent = tc(s.progress) },
      },
    })
    tl.fromTo(q(".rl-frame"), { clipPath: () => (window.innerHeight > window.innerWidth ? "inset(16% 20% 16% 20% round 14px)" : "inset(22% 30% 22% 30% round 14px)") },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 1 }, 0)
      .fromTo(frames, { scale: 1.35 }, { scale: 1, duration: 1, ease: "none" }, 0)
      .fromTo(q(".rl-title h2"), { scale: 0.7, opacity: 0.3 }, { scale: 1, opacity: 1, duration: 0.6 }, 0.1)
      .fromTo(q(".rl-title p"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, 0.6)
      .fromTo(q(".rl-ui"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.55)
      .to(q(".rl-title, .rl-shade"), { opacity: 0, duration: 0.25, ease: "power2.in" }, 1.0)
    tl.to({}, { duration: 0.45 })

    // Social photos drift
    q(".so img").forEach((im) => {
      gsap.fromTo(im, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: im.parentElement, start: "top bottom", end: "bottom top", scrub: true } })
    })
  }, { scope: root })

  const open = useCallback((items: Shot[], i: number) => { setLb({ items, i }); getLenis()?.stop() }, [])
  const close = useCallback(() => { setLb(null); getLenis()?.start() }, [])
  useEffect(() => {
    if (!lb) return
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
      if (e.key === "ArrowRight") setLb((s) => s && { ...s, i: (s.i + 1) % s.items.length })
      if (e.key === "ArrowLeft") setLb((s) => s && { ...s, i: (s.i - 1 + s.items.length) % s.items.length })
    }
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [lb, close])

  const sItems: Shot[] = social.map((s) => ({ src: opt(s.image), title: s.title }))

  return (
    <section id="content" className="cg" ref={root}>
      {/* Reel */}
      <div className="rl-pin">
        <div className="rl-frame">
          <video key={REEL} src={REEL} poster={REEL_POSTER} muted loop autoPlay playsInline preload="metadata" aria-hidden="true" />
          <div className="rl-shade" />
        </div>
        <div className="rl-ui" aria-hidden="true">
          <i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" />
          <span className="rl-rec"><i />REC</span>
          <span className="rl-tc" ref={tcRef}>00:00:00:00</span>
        </div>
        <div className="rl-title">
          <span className="lbl" style={{ color: "#fff" }}>05 — {language === "es" ? "Contenido" : "Content"}</span>
          <h2 className="disp" style={{ marginTop: 16 }}>{c.title}</h2>
          <p>{c.description}</p>
        </div>
      </div>

      {/* Reel player */}
      <div className="cg-block">
        <div className="cg-head">
          <h3 className="disp" data-rv="lines"><span className="lm"><span className="acc">{rc.label}</span></span></h3>
          <span className="mono" style={{ color: "var(--fg-2)" }}>{rc.meta}</span>
        </div>
        <div className={`reel ${playing ? "is-playing" : ""} ${vert ? "is-vert" : ""}`} data-rv="clip">
          <video key={REEL} ref={reel} src={REEL} poster={REEL_POSTER} playsInline preload="none" controls={playing} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
          {!playing && (
            <button className="reel-play" onClick={playReel} data-cursor={language === "es" ? "VER" : "PLAY"}>
              <span className="ic"><Play size={26} fill="currentColor" /></span>
              <span>{rc.play}</span>
            </button>
          )}
          {playing && (
            <button className="reel-mute" onClick={toggleMute} aria-label={muted ? rc.unmute : rc.mute}>
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          )}
        </div>
        <p className="reel-credit">{rc.credit}</p>
      </div>

      {/* Videos */}
      <div className="cg-block">
        <div className="cg-head">
          <h3 className="disp" data-rv="lines"><span className="lm"><span>{c.tabs.videos}</span></span></h3>
          <span className="mono" style={{ color: "var(--fg-2)" }}>Instagram · Reels</span>
        </div>
        <div className="vd-grid">
          {videos.map((v) => (
            <a key={v.id} className="vd" href={v.link} target="_blank" rel="noopener noreferrer" data-rv="up" data-cursor={language === "es" ? "VER" : "PLAY"}>
              <img src={opt(v.thumbnail, "sm")} alt={v.title} loading="lazy" />
              <span className="tc"><span><i />REC</span><span>{v.duration}</span></span>
              <span className="play"><Play size={22} fill="currentColor" /></span>
              <span className="meta"><b>{v.title}</b><span>{v.description}</span></span>
            </a>
          ))}
        </div>
      </div>

      {/* Social */}
      <div className="cg-block" style={{ paddingBottom: "clamp(90px, 10vw, 150px)" }}>
        <div className="cg-head">
          <h3 className="disp" data-rv="lines"><span className="lm"><span>{c.tabs.social}</span></span></h3>
          {social.some((s) => s.link) && (
            <a className="btn" href={social.find((s) => s.link)?.link} target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight size={15} className="arr" /></a>
          )}
        </div>
        <div className="so-row">
          {social.map((s, i) => (
            <figure key={s.id} className="so" role="button" tabIndex={0} data-rv="clip" data-cursor={language === "es" ? "AMPLIAR" : "ZOOM"}
              onClick={() => open(sItems, i)} onKeyDown={(e) => { if (e.key === "Enter") open(sItems, i) }}>
              <img src={opt(s.image)} srcSet={optSet(s.image)} sizes="(max-width: 768px) 92vw, 55vw" alt={s.title} loading="lazy" />
              <figcaption className="mono">{s.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <div className={`lbx ${lb ? "open" : ""}`} role="dialog" aria-modal="true" aria-hidden={!lb} onClick={(e) => { if (e.target === e.currentTarget) close() }}>
        {lb && <img src={lb.items[lb.i].src} alt={lb.items[lb.i].title} />}
        <button className="x" onClick={close}>✕ {c.close}</button>
        {lb && lb.items.length > 1 && <>
          <button className="p" onClick={() => setLb({ ...lb, i: (lb.i - 1 + lb.items.length) % lb.items.length })}>←</button>
          <button className="n" onClick={() => setLb({ ...lb, i: (lb.i + 1) % lb.items.length })}>→</button>
        </>}
        {lb && <span className="c mono">{lb.i + 1} / {lb.items.length} — {lb.items[lb.i].title}</span>}
      </div>
    </section>
  )
}
