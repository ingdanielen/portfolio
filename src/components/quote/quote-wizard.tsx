"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import emailjs from "@emailjs/browser"
import { useTheme } from "next-themes"
import { revealTheme } from "@/lib/theme-reveal"
import {
  AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, FileDown, Mic, MicOff, Moon, Pencil, Play, Printer, RotateCcw, Sparkles, Sun, Wand2, X,
} from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useSettings } from "@/components/settings-provider"
import { QUOTE_CLOSED } from "@/lib/settings"
import { gsap, prefersReduced } from "@/lib/motion"
import {
  ASSIST, BRAND, CHANNELS, CONTENT_KINDS, CONTENT_READY, DEADLINE, DESIGN_LEVEL, DOMAIN, FEATURE_GROUPS, FEATURES, FOLLOWUPS, GOALS,
  HOSTING, INDUSTRIES, MAINTENANCE, PLATFORMS, PRIORITIES, PRODUCTS, RECOMMENDED, ROLLOUT, SCOPE, STATUS, findOpt, productName, recommend,
} from "@/lib/quote/catalog"
import { briefText, estimate, makeRef } from "@/lib/quote/estimate"
import { analyze as analyzeBrief } from "@/lib/quote/analysis"
import { briefHtml, noticeHtml } from "@/lib/quote/email"
import { EXAMPLES, INDUSTRY_FEATURES, understand, type Understanding } from "@/lib/quote/infer"
import { emptyQuote, type ExplainerId, type L, type Lang, type ProductType, type QuoteState } from "@/lib/quote/types"
import { ExplainerModal } from "./explainer-modal"
import { ProductGlyph } from "./product-glyph"
import { SceneLoop } from "./scene-loop"
import { SCENES } from "./explainers"
import { Blueprint, BlueprintDrawer, ClientPlan, Coach } from "./guide"
import { Choice, ExplainBtn, Multi, Question, Segmented, Spark, TextField } from "./quote-ui"
import { CHANNEL_ICON, CONTENT_ICON, FEATURE_ICON, GOAL_ICON, INDUSTRY_ICON, PLATFORM_ICON, PRIORITY_ICON, optViz } from "./quote-viz"
import { Calendar, Globe, Palette, Rocket, Ruler, Wrench } from "lucide-react"

const EMAILJS_SERVICE_ID = "service_d3cyncg"
const EMAILJS_TEMPLATE_ID = "template_sgww83i"
const EMAILJS_PUBLIC_KEY = "NDMLroegWmMJC49G-"
const STORE = "de-quote-v1"

const DET_KIND: Record<string, L> = {
  goal: { es: "Objetivo", en: "Goal" }, feature: { es: "Función", en: "Feature" }, industry: { es: "Sector", en: "Industry" },
  scope: { es: "Tamaño", en: "Size" }, platform: { es: "Plataforma", en: "Platform" }, deadline: { es: "Fecha", en: "Date" },
  status: { es: "Punto de partida", en: "Starting point" }, design: { es: "Diseño", en: "Design" }, brand: { es: "Marca", en: "Brand" },
  tool: { es: "Integración", en: "Integration" }, type: { es: "Tipo", en: "Type" },
}
const DET_ICON: Record<string, ReactNode> = {
  scope: <Ruler size={16} />, platform: <Globe size={16} />, deadline: <Calendar size={16} />, status: <Rocket size={16} />,
  design: <Palette size={16} />, brand: <Palette size={16} />, tool: <Wrench size={16} />,
}

/** First subtitle of each chapter of the "types" clip, shown on its tile. */
const SCENES_TYPES_CAP: L[] = [0, 1, 2, 3, 4, 5].map((i) => SCENES.types.captions.filter((c) => c.t >= i * 5 && c.t < (i + 1) * 5)[0]?.text ?? { es: "", en: "" })

type StepId = "intro" | "type" | "goal" | "scope" | "features" | "design" | "tech" | "timing" | "contact" | "brief"
const ORDER: StepId[] = ["intro", "type", "goal", "scope", "features", "design", "tech", "timing", "contact", "brief"]

const STEP_META: Record<Exclude<StepId, "intro" | "brief">, { title: L; lead: L }> = {
  type: { title: { es: "¿Qué quieres construir?", en: "What do you want to build?" }, lead: { es: "Elige el formato. Si dudas, el video te muestra la diferencia o te ayudo a decidir.", en: "Pick the format. If unsure, the video shows the difference or I'll help you decide." } },
  goal: { title: { es: "¿Para qué lo necesitas?", en: "What do you need it for?" }, lead: { es: "El objetivo define todo lo demás: qué se prioriza y cómo se mide el éxito.", en: "The goal shapes everything else: what gets priority and how success is measured." } },
  scope: { title: { es: "¿De qué tamaño es?", en: "How big is it?" }, lead: { es: "Respuestas aproximadas bastan. Si no sabes, elige “No sé todavía”.", en: "Rough answers are enough. If you don't know, pick “Not sure yet”." } },
  features: { title: { es: "¿Qué debe poder hacer?", en: "What should it be able to do?" }, lead: { es: "Marca solo lo que necesitas desde el inicio. Cada término técnico tiene su video.", en: "Only mark what you need from day one. Every technical term has its own video." } },
  design: { title: { es: "Diseño y contenido", en: "Design and content" }, lead: { es: "Cómo se verá y quién aporta textos, fotos y videos.", en: "How it will look and who provides copy, photos and videos." } },
  tech: { title: { es: "Lo técnico, sin tecnicismos", en: "The technical part, minus the jargon" }, lead: { es: "Dónde vivirá y qué pasa después del lanzamiento.", en: "Where it will live and what happens after launch." } },
  timing: { title: { es: "Tiempos y prioridades", en: "Timing and priorities" }, lead: { es: "Para planear un calendario realista contigo.", en: "To plan a realistic timeline with you." } },
  contact: { title: { es: "¿A quién le respondo?", en: "Who should I reply to?" }, lead: { es: "Solo uso estos datos para enviarte la propuesta. Tu brief queda en mi panel privado; nadie más lo ve.", en: "I only use this to send you the proposal. Your brief stays in my private panel; nobody else sees it." } },
}

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

function missing(step: StepId, s: QuoteState, lang: Lang): string[] {
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const out: string[] = []
  const t = s.type
  switch (step) {
    case "type": if (!t) out.push(T("el tipo de proyecto", "the project type")); break
    case "goal": if (!s.goals.length) out.push(T("al menos un objetivo", "at least one goal")); break
    case "scope":
      if (t) SCOPE.filter((q) => q.types.includes(t)).forEach((q) => { if (!s.scope[q.id]) out.push(q.title[lang].replace(/^¿|\?$/g, "").toLowerCase()) })
      if ((t === "mobile" || t === "desktop") && !s.platforms.length) out.push(T("la plataforma", "the platform"))
      break
    case "design":
      if (!s.brand) out.push(T("tu marca", "your brand"))
      if (!s.designLevel) out.push(T("el nivel de diseño", "the design level"))
      if (CONTENT_KINDS.some((k) => !s.content[k.id])) out.push(T("quién aporta el contenido", "who provides the content"))
      break
    case "tech":
      if (!s.status) out.push(T("el punto de partida", "the starting point"))
      if (!s.domain) out.push(T("el dominio", "the domain"))
      if (!s.hosting) out.push("hosting")
      if (!s.maintenance) out.push(T("el mantenimiento", "maintenance"))
      break
    case "timing":
      if (!s.deadline) out.push(T("la fecha", "the date"))
      if (s.deadline === "date" && !s.date) out.push(T("el día exacto", "the exact day"))
      if (!s.rollout) out.push(T("cómo lanzar", "how to launch"))
      break
    case "contact":
      if (!s.contact.name.trim()) out.push(T("tu nombre", "your name"))
      if (!emailOk(s.contact.email)) out.push(T("un correo válido", "a valid email"))
      break
  }
  return out
}

export function QuoteWizard() {
  const { language, setLanguage } = useLanguage()
  const lang = language as Lang
  const T = useCallback((es: string, en: string) => (lang === "es" ? es : en), [lang])
  const { theme, setTheme } = useTheme()
  const site = useSettings()

  const [s, setS] = useState<QuoteState>(emptyQuote)
  const [step, setStep] = useState(0)
  const [hasDraft, setHasDraft] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [saved, setSaved] = useState(false)
  const [ref, setRef] = useState("")
  const [explainer, setExplainer] = useState<{ id: ExplainerId; feature?: string } | null>(null)
  const [tried, setTried] = useState(false)
  const [editing, setEditing] = useState(false)
  const [talk, setTalk] = useState("")
  const [got, setGot] = useState<Understanding | null>(null)
  const [removed, setRemoved] = useState<Set<string>>(new Set())
  const [listening, setListening] = useState(false)
  const [canSpeak, setCanSpeak] = useState(false)
  const [sug, setSug] = useState<string[]>([])
  const [hot, setHot] = useState<number | null>(null)
  const [centered, setCentered] = useState(0)
  const [isReel, setIsReel] = useState(false)
  const [exIdx, setExIdx] = useState(0)
  const rec = useRef<{ stop: () => void } | null>(null)
  const attempt = useRef<{ key: string; id: string } | null>(null)
  const trap = useRef<HTMLInputElement>(null)
  const reel = useRef<HTMLDivElement>(null)
  const [assist, setAssist] = useState<Record<string, boolean> | null>(null)
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [copied, setCopied] = useState(false)
  const [sendErr, setSendErr] = useState("")
  const [mounted, setMounted] = useState(false)

  const main = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const dir = useRef(1)
  const firstRender = useRef(true)

  const id = ORDER[step]
  const est = useMemo(() => estimate(s), [s])

  /* ── load draft / deep link ── */
  useEffect(() => {
    setMounted(true)
    const mq = window.matchMedia("(max-width: 760px)")
    setIsReel(mq.matches)
    mq.addEventListener("change", (e) => setIsReel(e.matches))
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }
    setCanSpeak(!!(w.SpeechRecognition || w.webkitSpeechRecognition))
    let draft: { s: QuoteState; ref: string; sug?: string[] } | null = null
    try { draft = JSON.parse(localStorage.getItem(STORE) || "null") } catch { draft = null }
    const tipo = new URLSearchParams(window.location.search).get("tipo") as ProductType | null
    const valid = PRODUCTS.some((p) => p.id === tipo)
    if (draft?.s && draft.s.type) {
      setS({ ...emptyQuote(), ...draft.s, contact: { ...emptyQuote().contact, ...draft.s.contact } })
      setRef(draft.ref || makeRef())
      setSug(draft.sug ?? [])
      setHasDraft(true)
    } else {
      setRef(makeRef())
      if (valid && tipo) setS((p) => ({ ...p, type: tipo }))
    }
    setLoaded(true)
  }, [])

  /* ── autosave ── */
  useEffect(() => {
    if (!loaded || !s.type) return
    const h = setTimeout(() => {
      localStorage.setItem(STORE, JSON.stringify({ s, ref, sug }))
      setSaved(true)
      setTimeout(() => setSaved(false), 1400)
    }, 400)
    return () => clearTimeout(h)
  }, [s, ref, sug, loaded])

  /* ── step transition + focus ── */
  useLayoutEffect(() => {
    if (!main.current) return
    if (firstRender.current) { firstRender.current = false; return }
    window.scrollTo({ top: 0, behavior: "auto" })
    heading.current?.focus({ preventScroll: true })
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(".qz-head > *", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "expo.out", stagger: 0.05 })
      gsap.fromTo(".qz-anim", { x: 28 * dir.current, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out", stagger: 0.06, delay: 0.08, clearProps: "transform" })
    }, main)
    return () => ctx.revert()
  }, [step])

  const set = <K extends keyof QuoteState>(k: K, v: QuoteState[K]) => setS((p) => ({ ...p, [k]: v }))

  const go = (n: number) => {
    dir.current = n > step ? 1 : -1
    setTried(false)
    setStep(Math.max(0, Math.min(ORDER.length - 1, n)))
  }

  const need = missing(id, s, lang)
  const next = () => {
    if (need.length) { setTried(true); return }
    if (editing) { setEditing(false); go(ORDER.indexOf("brief")); return }
    go(step + 1)
  }

  const pickType = (t: ProductType) => {
    setS((p) => {
      // switching type drops answers that no longer apply
      const scope: Record<string, string> = {}
      SCOPE.filter((q) => q.types.includes(t)).forEach((q) => { if (p.scope[q.id]) scope[q.id] = p.scope[q.id] })
      return { ...p, type: t, scope, platforms: p.type === t ? p.platforms : [], features: p.features.filter((f) => FEATURES.find((x) => x.id === f)?.types.includes(t)) }
    })
    setAssist(null)
  }

  const toggleFeature = (fid: string, on?: boolean) =>
    setS((p) => {
      const has = p.features.includes(fid)
      const want = on ?? !has
      return { ...p, features: want ? (has ? p.features : [...p.features, fid]) : p.features.filter((x) => x !== fid) }
    })

  const reset = () => {
    localStorage.removeItem(STORE)
    setS(emptyQuote())
    setRef(makeRef())
    setHasDraft(false)
    setSendState("idle")
    setSug([]); setGot(null); setTalk("")
    go(0)
  }

  const brief = useMemo(() => briefText(s, est, lang, ref), [s, est, lang, ref])

  /** Saves the complete quote in Daniel's private panel. Returns its id, or null when it couldn't. */
  const store = async (): Promise<string | null> => {
    // same answers = same id, so a retry after a dropped connection never duplicates
    const key = JSON.stringify([ref, s])
    if (attempt.current?.key !== key) attempt.current = { key, id: crypto.randomUUID() }
    const { id: qid } = attempt.current
    try {
      const r = await fetch("/api/cotizaciones", {
        method: "POST", headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(20_000),
        body: JSON.stringify({ id: qid, ref, lang, state: s, web: trap.current?.value ?? "" }),
      })
      if (r.ok) return qid
      console.warn("quote not stored:", r.status)
    } catch (e) { console.warn("quote not stored:", (e as Error).message) }
    return null
  }

  const send = async () => {
    setSendState("sending")
    // Everything Daniel reads is in Spanish, whatever language the visitor used
    const a = analyzeBrief(s, est)
    const qid = await store()
    const url = `${window.location.origin}/admin/cotizaciones/${qid}`
    // Stored: a short notice with the link. Not stored: the full analysis travels in the email, so nothing is lost.
    const html = qid ? noticeHtml(s, est, a, ref, url) : briefHtml(s, est, a, ref)
    const plain = qid ? `Nueva cotización ${ref} de ${s.contact.name}. Ver completa: ${url}` : briefText(s, est, "es", ref).slice(0, Math.max(2000, 46000 - html.length))
    try {
      const r = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        name: s.contact.name,
        email: s.contact.email,
        subject: `Cotización ${ref} · ${productName(s.type, "es")}`,
        message: "",
        message_plain: plain,
        kind: `Nueva cotización · claridad ${a.readiness.score}/100${lang === "en" ? " · cliente en inglés" : ""}`,
        content_html: html,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
      }, EMAILJS_PUBLIC_KEY)
      if (r.status !== 200) throw new Error(String(r.status))
      setSendState("sent")
    } catch (e) {
      // EmailJS rejects with { status, text }; keep the real reason visible instead of "{}"
      const err = e as { status?: number; text?: string; message?: string }
      const why = [err.status, err.text || err.message].filter(Boolean).join(" · ") || "network"
      console.warn("quote email failed:", why)
      // Already in the panel: for the client it did arrive
      if (qid) { setSendState("sent"); return }
      setSendErr(why)
      setSendState("error")
    }
  }

  const download = () => {
    const blob = new Blob([brief], { type: "text/plain;charset=utf-8" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = `brief-${ref}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(brief); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* clipboard blocked */ }
  }

  const openEx = (x: ExplainerId) => setExplainer({ id: x })
  const stepTitle = (n: number) => {
    const sid = ORDER[n]
    if (sid === "intro") return T("Tu idea", "Your idea")
    if (sid === "brief") return T("Tu brief", "Your brief")
    return STEP_META[sid as keyof typeof STEP_META].title[lang].replace(/^¿/, "").replace(/\?$/, "")
  }

  /* ── understanding: free, local, instant ── */
  const analyze = () => {
    const u = understand(talk)
    setGot(u)
    setRemoved(new Set())
  }

  const applyGot = () => {
    if (!got) return
    const keep = (k: string) => !removed.has(k)
    const pt = got.patch
    setS((p) => {
      const n: QuoteState = { ...p, pitch: pt.pitch ?? p.pitch }
      if (pt.type && keep("type")) n.type = pt.type
      if (pt.goals) n.goals = Array.from(new Set([...p.goals, ...pt.goals.filter((g) => keep(`goal:${g}`))])).slice(0, 3)
      if (pt.features) n.features = Array.from(new Set([...p.features, ...pt.features.filter((f) => keep(`feature:${f}`))]))
      if (pt.industry && keep("industry")) n.industry = INDUSTRIES.find((i) => i.es === pt.industry)?.[lang] ?? pt.industry
      if (pt.scope) { n.scope = { ...p.scope }; Object.entries(pt.scope).forEach(([k, v]) => { if (keep(`scope:${k}`)) n.scope[k] = v }) }
      if (pt.platforms) n.platforms = pt.platforms.filter((x) => keep(`platform:${x}`))
      if (pt.deadline && keep("deadline")) n.deadline = pt.deadline
      if (pt.status && keep("status")) n.status = pt.status
      if (pt.designLevel && keep("designLevel")) n.designLevel = pt.designLevel
      if (pt.brand && keep("brand")) n.brand = pt.brand
      if (pt.integrations && keep("tools")) n.integrations = pt.integrations
      return n
    })
    setSug(got.found.map((d) => d.key).filter(keep))
    const firstType = PRODUCTS.findIndex((x) => x.id === got.patch.type)
    if (firstType >= 0) setCentered(firstType)
    go(1)
  }

  const dictate = () => {
    if (listening) { rec.current?.stop(); return }
    const w = window as unknown as Record<string, unknown>
    const SR = (w.SpeechRecognition || w.webkitSpeechRecognition) as (new () => {
      lang: string; interimResults: boolean; continuous: boolean
      onresult: (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void
      onend: () => void; onerror: () => void; start: () => void; stop: () => void
    }) | undefined
    if (!SR) return
    const r = new SR()
    r.lang = lang === "es" ? "es-CO" : "en-US"
    r.interimResults = true
    r.continuous = true
    const base = talk ? `${talk.trim()} ` : ""
    let finals = ""
    r.onresult = (e) => {
      let interim = ""
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) finals += res[0].transcript
        else interim += res[0].transcript
      }
      setTalk((base + finals + interim).slice(0, 600))
    }
    r.onend = () => setListening(false)
    r.onerror = () => setListening(false)
    rec.current = r
    setListening(true)
    r.start()
  }

  // rotate the placeholder example
  useEffect(() => {
    if (id !== "intro" || talk) return
    const h = setInterval(() => setExIdx((i) => (i + 1) % EXAMPLES.length), 4200)
    return () => clearInterval(h)
  }, [id, talk])

  // mobile reel: the centred tile is the one that plays
  useEffect(() => {
    const el = reel.current
    if (!el || id !== "type") return
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setCentered(Number((e.target as HTMLElement).dataset.i)) })
    }, { root: el, threshold: 0.6 })
    el.querySelectorAll("[data-i]").forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [id])

  // land the reel on the detected / chosen type
  useEffect(() => {
    if (id !== "type" || !reel.current) return
    const i = PRODUCTS.findIndex((x) => x.id === s.type)
    const tile = reel.current.querySelector(`[data-i="${i}"]`) as HTMLElement | null
    if (tile && getComputedStyle(reel.current).display === "flex") reel.current.scrollTo({ left: tile.offsetLeft - (reel.current.clientWidth - tile.offsetWidth) / 2, behavior: "auto" })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const sugHas = (k: string) => sug.includes(k)
  const STEP_SUG: Record<string, (k: string) => boolean> = {
    type: (k) => k === "type",
    goal: (k) => k.startsWith("goal:") || k === "industry",
    scope: (k) => k.startsWith("scope:") || k.startsWith("platform:"),
    features: (k) => k.startsWith("feature:"),
    design: (k) => k === "designLevel" || k === "brand",
    tech: (k) => k === "status" || k === "tools",
    timing: (k) => k === "deadline",
  }
  const stepSug = STEP_SUG[id] ? sug.filter(STEP_SUG[id]).length : 0
  const indIdx = INDUSTRIES.findIndex((i) => i.es === s.industry || i.en === s.industry)
  const indRec = indIdx >= 0 ? INDUSTRY_FEATURES[indIdx] : []
  const t = s.type
  const stepNo = step >= 1 && step <= 8 ? step : null

  /* ════════════════ RENDER ════════════════ */
  return (
    <div className="qz">
      <header className="qz-top">
        <a href={lang === "en" ? "/?lang=en" : "/"} className="hd-logo" aria-label={T("Volver al portafolio", "Back to portfolio")}>
          <span className="hd-mark">DE</span>
          <span className="hd-name">{T("Cotizador", "Project brief")}<small>Daniel Escorcia</small></span>
        </a>
        <div className="qz-top-mid mono">
          <span>{id === "intro" ? T("Tu idea", "Your idea") : stepNo ? <>{T("Paso", "Step")} <b>{String(stepNo).padStart(2, "0")}</b></> : T("Tu brief", "Your brief")}</span>
          <span className={`qz-saved ${saved ? "on" : ""}`}><Check size={11} /> {T("Guardado", "Saved")}</span>
        </div>
        <div className="hd-right">
          <button className="hd-btn" onClick={() => setLanguage(lang === "es" ? "en" : "es")} aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}>
            <span className={lang === "es" ? "on" : "off"}>ES</span>/<span className={lang === "en" ? "on" : "off"}>EN</span>
          </button>
          <button className="hd-btn" onClick={(e) => revealTheme(theme === "dark" ? "light" : "dark", setTheme, e)} aria-label={T("Cambiar tema", "Toggle theme")}>
            {mounted && theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
        <div className="qz-prog" aria-hidden><i style={{ transform: `scaleX(${step / (ORDER.length - 1)})` }} /></div>
      </header>

      <div className={`qz-body ${id === "brief" ? "is-brief" : ""} ${stepNo && t ? "has-side" : ""}`}>
        {/* ── side rail ── */}
        {(
          <aside className={`qz-rail ${est ? "" : "no-est"}`} aria-label={T("Progreso", "Progress")}>
            {/* Only where you come from and where you go next — never the whole list */}
            <nav className="qz-trail" aria-label={T("Pasos", "Steps")}>
              {step > 0 && (
                <button type="button" className="qz-trail-i prev" onClick={() => go(step - 1)}>
                  <span className="mono"><ArrowLeft size={11} /> {T("Anterior", "Previous")}</span>
                  <b>{stepTitle(step - 1)}</b>
                </button>
              )}
              <div className="qz-trail-i cur" aria-current="step">
                <span className="mono"><i className="qz-trail-dot" /> {T("Ahora", "Now")}</span>
                <b>{stepTitle(step)}</b>
              </div>
              {step < ORDER.length - 1 && (
                <button type="button" className="qz-trail-i next" onClick={() => (id === "intro" ? go(1) : next())}>
                  <span className="mono">{T("Sigue", "Next")} <ArrowRight size={11} /></span>
                  <b>{stepTitle(step + 1)}</b>
                </button>
              )}
            </nav>
            {est && (
              <div className="qz-live">
                <span className="lbl">{T("Estimado en vivo", "Live estimate")}</span>
                <div className="qz-meter"><i style={{ transform: `scaleX(${est.level})` }} /></div>
                <div className="qz-live-row"><span>{T("Complejidad", "Complexity")}</span><b>{est.tier.label[lang]}</b></div>
                <div className="qz-live-row"><span>{T("Esfuerzo", "Effort")}</span><b>{est.weeks[0]}–{est.weeks[1]} {T("sem", "wk")}</b></div>
                <p className="qz-live-note">{T("Orientativo, no es un precio. Se ajusta con cada respuesta.", "Orientative, not a price. It updates with every answer.")}</p>
              </div>
            )}
          </aside>
        )}

        <main className="qz-main" ref={main}>
          {/* ════ 00 · YOUR IDEA — same anatomy as every step ════ */}
          {id === "intro" && !site.quoteOpen && (
            <div className="qz-closed">
              <h1 className="disp qz-h1 sm" ref={heading} tabIndex={-1}>{T("Cotizador en pausa", "Briefs on hold")}</h1>
              <p className="qz-lead">{site.quoteClosedText[lang] || QUOTE_CLOSED[lang]}</p>
              <div className="qz-send-alt">
                <a className="btn btn-acc" href={`mailto:${site.email}`}>{T("Escribirme", "Write to me")} <ArrowUpRight size={18} className="arr" /></a>
                <a className="btn" href={lang === "en" ? "/?lang=en" : "/"}>{T("Volver al portafolio", "Back to portfolio")}</a>
              </div>
            </div>
          )}
          {id === "intro" && site.quoteOpen && (
            <div className="qz-intro">
              <div className="qz-head">
                <span className="lbl">00 — {T("Tu idea", "Your idea")}</span>
                <h1 className="disp qz-h1 sm" ref={heading} tabIndex={-1}>{T("Cuéntame tu idea", "Tell me your idea")}</h1>
                <p className="qz-lead">
                  {T(
                    "Como se la contarías a un amigo. Yo traduzco lo técnico, prelleno tu brief y tú solo confirmas. Sin precios ni compromisos.",
                    "The way you'd tell a friend. I translate the technical part, pre-fill your brief and you just confirm. No prices, no commitment.",
                  )}
                </p>
                <ol className="qz-how" aria-label={T("Cómo funciona", "How it works")}>
                  <li><span className="qz-how-i"><Mic size={16} /></span><b>{T("Descríbela", "Describe it")}</b><small>{T("Escribe o dicta", "Type or dictate")}</small></li>
                  <li><span className="qz-how-i"><Wand2 size={16} /></span><b>{T("La entiendo", "I understand it")}</b><small>{T("Detecto cada detalle", "I spot every detail")}</small></li>
                  <li><span className="qz-how-i"><Check size={16} /></span><b>{T("Confirmas", "You confirm")}</b><small>{T("Con videos que explican", "With explainer videos")}</small></li>
                </ol>
              </div>

              <Question n="Q1" title={T("Descríbelo con tus palabras", "Describe it in your own words")} why={T("Qué debe hacer, para quién y para cuándo. Entre más cuentes, más entiendo.", "What it should do, for whom and by when. The more you share, the more I understand.")}>
                <div className={`qz-talk ${listening ? "is-rec" : ""}`}>
                  <label htmlFor="talk" className="sr-only">{T("Describe tu proyecto", "Describe your project")}</label>
                  <textarea
                    id="talk"
                    value={talk}
                    onChange={(e) => { setTalk(e.target.value.slice(0, 600)); setGot(null) }}
                    placeholder={EXAMPLES[exIdx][lang]}
                    rows={4}
                    onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && talk.trim().length > 7) analyze() }}
                  />
                  <div className="qz-talk-bar">
                    {canSpeak && (
                      <button type="button" className={`qz-mic ${listening ? "on" : ""}`} onClick={dictate} aria-pressed={listening}>
                        {listening ? <MicOff size={16} /> : <Mic size={16} />}
                        <span>{listening ? T("Escuchando… toca para parar", "Listening… tap to stop") : T("Dictar", "Dictate")}</span>
                        {listening && <i className="qz-wave" aria-hidden><b /><b /><b /><b /><b /></i>}
                      </button>
                    )}
                    <div className="qz-talk-meter" aria-hidden><i style={{ transform: `scaleX(${Math.min(1, talk.trim().length / 160)})` }} /></div>
                    <span className="qz-count mono">{EXAMPLES.some((x) => x.es === talk.trim() || x.en === talk.trim()) ? T("Es un ejemplo: cámbialo por tu idea", "That's an example: make it yours") : talk.trim().length < 40 ? T("Cuéntame un poco más", "Tell me a bit more") : talk.trim().length < 120 ? T("¡Vas bien!", "Good start!") : T("Excelente detalle", "Great detail")}</span>
                  </div>
                </div>
              </Question>

              {!got ? (
                <Question n="Q2" title={T("¿Sin inspiración? Toca un ejemplo", "No inspiration? Tap an example")}>
                  <div className="qz-ideas">
                    {EXAMPLES.map((e, i) => (
                      <button key={i} type="button" className="qz-idea" onClick={() => { setTalk(e[lang]); setGot(null); requestAnimationFrame(() => { const el = document.getElementById("talk") as HTMLTextAreaElement | null; el?.focus(); el?.select() }) }}>
                        <span className="qz-idea-g"><ProductGlyph type={(["website", "ecommerce", "mobile", "landing"] as const)[i]} /></span>
                        <span className="qz-idea-t">{e[lang]}</span>
                      </button>
                    ))}
                  </div>
                </Question>
              ) : (
                <section className="qz-q qz-got-q" aria-live="polite">
                  <header className="qz-qh">
                    <span className="qz-qn mono">Q2</span>
                    <div>
                      <h3 className="qz-qt">{T("Esto entendí", "Here's what I understood")}</h3>
                      <p className="qz-why">{T(`${got.found.filter((d) => !removed.has(d.key)).length} detalles detectados. Quita lo que no aplique con ✕.`, `${got.found.filter((d) => !removed.has(d.key)).length} details detected. Remove anything that doesn't apply with ✕.`)}</p>
                    </div>
                  </header>
                  <div className="qz-got-grid">
                    {got.patch.type && !removed.has("type") ? (
                      <div className="qz-got-type">
                        <SceneLoop id="types" chapter={PRODUCTS.find((x) => x.id === got.patch.type)!.chapter} lang={lang} playing />
                        <div className="qz-got-type-m">
                          <span className="mono qz-det-k">{T("Formato", "Format")}</span>
                          <b className="disp">{productName(got.patch.type, lang)}</b>
                          <span>{got.typeConfidence > 0.6 ? T("Encaja con lo que describes.", "It fits what you describe.") : T("Es mi mejor apuesta — en el paso 1 ves los demás en video.", "My best guess — step 1 shows the others on video.")}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="qz-got-type empty">
                        <ProductGlyph type="unsure" />
                        <span>{T("Aún no sé el formato. En el paso 1 lo eliges viendo los videos.", "I can't tell the format yet. In step 1 you'll pick it watching the videos.")}</span>
                      </div>
                    )}
                    <ul className="qz-dets">
                      {got.found.filter((d) => d.key !== "type").map((d) => {
                        const icon = d.kind === "feature" ? FEATURE_ICON[d.key.slice(8)] : d.kind === "goal" ? GOAL_ICON[d.key.slice(5)] : d.kind === "industry" ? INDUSTRY_ICON[INDUSTRIES.findIndex((x) => x.es === got.patch.industry)] : DET_ICON[d.kind]
                        return (
                          <li key={d.key} className={removed.has(d.key) ? "off" : ""}>
                            <span className="qz-det-i">{icon}</span>
                            <span className="qz-det-k mono">{T(DET_KIND[d.kind].es, DET_KIND[d.kind].en)}</span>
                            <b>{d.label[lang]}</b>
                            {d.evidence && <q>{d.evidence}</q>}
                            <button type="button" className="qz-det-x" onClick={() => setRemoved((r) => { const n = new Set(r); if (n.has(d.key)) n.delete(d.key); else n.add(d.key); return n })} aria-label={removed.has(d.key) ? T("Restaurar", "Restore") : T("Quitar", "Remove")}>
                              {removed.has(d.key) ? <RotateCcw size={12} /> : <X size={12} />}
                            </button>
                          </li>
                        )
                      })}
                      {got.found.filter((d) => d.key !== "type").length === 0 && (
                        <li className="qz-det-empty">{T("Agrega más detalles (qué debe hacer, para quién, en cuánto tiempo) y entiendo más.", "Add more detail (what it should do, for whom, by when) and I'll pick up more.")}</li>
                      )}
                    </ul>
                  </div>
                </section>
              )}

              {hasDraft && <button type="button" className="qz-link qz-mob qz-anim" onClick={reset}><RotateCcw size={13} /> {T("Empezar de cero", "Start over")}</button>}
              <nav className="qz-nav" aria-label={T("Navegación del cotizador", "Brief navigation")}>
                {hasDraft ? (
                  <button type="button" className="btn" onClick={() => go(1)}><RotateCcw size={15} /> {T("Retomar", "Resume")}</button>
                ) : (
                  <button type="button" className="btn" onClick={() => go(1)}>{T("Paso a paso", "Step by step")} <ArrowRight size={16} className="arr" /></button>
                )}
                <div className="qz-nav-r">
                  {hasDraft && <button type="button" className="qz-link qz-desk" onClick={reset}>{T("Empezar de cero", "Start over")}</button>}
                  {got ? (
                    <button type="button" className="btn btn-acc" onClick={applyGot} data-cursor={T("SEGUIR", "GO")}>
                      {T("Perfecto, continuar", "Looks right, continue")} <ArrowRight size={18} className="arr" />
                    </button>
                  ) : (
                    <button type="button" className={`btn btn-acc ${talk.trim().length < 8 ? "is-off" : ""}`} onClick={() => talk.trim().length >= 8 && analyze()} aria-disabled={talk.trim().length < 8} data-cursor={T("ENTENDER", "READ")}>
                      <Wand2 size={16} /> {T("Entender mi proyecto", "Understand my project")}
                    </button>
                  )}
                </div>
              </nav>
            </div>
          )}

          {/* ════ STEPS ════ */}
          {stepNo && (
            <div className="qz-head">
              <span className="lbl">{String(stepNo).padStart(2, "0")} — {STEP_META[id as keyof typeof STEP_META].title[lang].replace(/^¿|\?$/g, "")}</span>
              <h1 className="disp qz-h1 sm" ref={heading} tabIndex={-1}>{STEP_META[id as keyof typeof STEP_META].title[lang]}</h1>
              <p className="qz-lead">{STEP_META[id as keyof typeof STEP_META].lead[lang]}</p>
              {stepSug > 0 && (
                <p className="qz-sugbar"><Sparkles size={14} /> {T(
                  `Prellené ${stepSug === 1 ? "1 respuesta" : `${stepSug} respuestas`} a partir de tu descripción. Revisa y continúa.`,
                  `I pre-filled ${stepSug === 1 ? "1 answer" : `${stepSug} answers`} from your description. Review and continue.`,
                )}</p>
              )}
            </div>
          )}

          {/* 01 · TYPE — the options ARE the videos */}
          {id === "type" && (
            <div className="qz-type">
              <div className="qz-reel qz-anim" ref={reel} role="radiogroup" aria-label={T("Tipo de proyecto", "Project type")}>
                {PRODUCTS.map((p, i) => {
                  const on = t === p.id
                  const playing = isReel ? centered === i : hot === i || (hot === null && on)
                  const cap = SCENES_TYPES_CAP[i]
                  return (
                    <div key={p.id} className={`qz-vt ${on ? "on" : ""} ${playing ? "is-play" : ""}`} data-i={i}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={on}
                        className="qz-vt-b"
                        onClick={() => pickType(p.id)}
                        onMouseEnter={() => setHot(i)}
                        onMouseLeave={() => setHot(null)}
                        onFocus={() => setHot(i)}
                        onBlur={() => setHot(null)}
                        aria-label={`${p.name[lang]} — ${p.tagline[lang]}`}
                      >
                        <span className="qz-vt-v">
                          <SceneLoop id="types" chapter={p.chapter} lang={lang} playing={playing} />
                          <span className="qz-vt-play" aria-hidden><Play size={14} /></span>
                          <span className="qz-vt-cap">{cap?.[lang]}</span>
                        </span>
                        <span className="qz-vt-m">
                          <span className="qz-vt-n">{p.name[lang]}{on && sugHas("type") && <Spark lang={lang} />}</span>
                          <span className="qz-vt-t">{p.tagline[lang]}</span>
                          <span className="qz-vt-b2 mono">{p.bestFor[lang]}</span>
                        </span>
                        <span className="qz-tick">{on && <Check size={12} />}</span>
                      </button>
                    </div>
                  )
                })}
                <div className={`qz-vt unsure ${assist ? "on" : ""}`} data-i={PRODUCTS.length}>
                  <button type="button" className="qz-vt-b" onClick={() => setAssist(assist ? null : {})} aria-expanded={!!assist}>
                    <span className="qz-vt-v glyph"><ProductGlyph type="unsure" /></span>
                    <span className="qz-vt-m">
                      <span className="qz-vt-n">{T("No estoy seguro", "I'm not sure")}</span>
                      <span className="qz-vt-t">{T("Te ayudo a decidir con 4 preguntas de sí o no", "I'll help you decide with 4 yes/no questions")}</span>
                    </span>
                  </button>
                </div>
              </div>
              <div className="qz-dots" aria-hidden>
                {[...PRODUCTS, null].map((_, i) => <i key={i} className={centered === i ? "on" : ""} />)}
              </div>
              <p className="qz-swipe mono">{T("Desliza · cada opción es un video", "Swipe · every option is a video")}</p>

              {assist && (
                <div className="qz-assist qz-anim">
                  <span className="lbl">{T("Asistente", "Assistant")}</span>
                  {ASSIST.map((a) => (
                    <div key={a.id} className="qz-assist-q">
                      <p>{a.q[lang]}</p>
                      <Segmented
                        name={a.q[lang]}
                        lang={lang}
                        value={assist[a.id] === undefined ? undefined : assist[a.id] ? "y" : "n"}
                        onChange={(v) => setAssist({ ...assist, [a.id]: v === "y" })}
                        options={[{ id: "y", label: { es: "Sí", en: "Yes" } }, { id: "n", label: { es: "No", en: "No" } }]}
                      />
                    </div>
                  ))}
                  {Object.keys(assist).length === ASSIST.length && (() => {
                    const rec = recommend(assist)
                    const p = PRODUCTS.find((x) => x.id === rec)!
                    return (
                      <div className="qz-rec">
                        <Sparkles size={16} />
                        <div>
                          <b>{T("Te recomiendo:", "My recommendation:")} {p.name[lang]}</b>
                          <span>{p.tagline[lang]} — {p.bestFor[lang].toLowerCase()}.</span>
                        </div>
                        <button type="button" className="btn btn-acc" onClick={() => { pickType(rec); setCentered(PRODUCTS.indexOf(p)); setHot(PRODUCTS.indexOf(p)) }}>
                          {T("Elegir", "Choose")} <ArrowRight size={16} className="arr" />
                        </button>
                      </div>
                    )
                  })()}
                </div>
              )}

              <button type="button" className="qz-link qz-anim" onClick={() => openEx("types")}>
                <Play size={12} /> {T("Ver los 6 comparados en un solo video (30 s)", "Watch all 6 compared in one video (30 s)")}
              </button>
            </div>
          )}

          {/* 02 · GOAL */}
          {id === "goal" && (
            <>
              <Question n="Q1" title={T("¿Qué debe lograr? (hasta 3)", "What should it achieve? (up to 3)")} why={T("Si eliges más de 3, conservo las últimas.", "If you pick more than 3, I keep the latest.")}>
                <Multi name="goals" options={GOALS} value={s.goals} onChange={(v) => set("goals", v)} lang={lang} max={3} suggest={sug.filter((k) => k.startsWith("goal:")).map((k) => k.slice(5))} icons={GOAL_ICON} />
                {s.goals.some((g) => FOLLOWUPS[g]) && (
                  <div className="qz-follow" aria-live="polite">
                    <p className="qz-follow-h mono">{T("Un detalle más por cada objetivo", "One more detail per goal")}</p>
                    {s.goals.flatMap((g) => (FOLLOWUPS[g] ?? []).map((q) => (
                      <div key={`${g}:${q.id}`} className="qz-follow-q">
                        <span className="qz-follow-g"><i>{GOAL_ICON[g]}</i>{findOpt(GOALS, g)?.label[lang]}</span>
                        <b className="qz-follow-t">{q.title[lang]}</b>
                        <Choice name={q.title[lang]} options={q.options} value={s.followups[`${g}:${q.id}`]} lang={lang} cols={q.options.length > 3 ? 4 : 3}
                          onChange={(v) => setS((p) => ({ ...p, followups: { ...p.followups, [`${g}:${q.id}`]: v } }))} />
                      </div>
                    )))}
                  </div>
                )}
              </Question>
              <Question n="Q2" title={T("¿Para quién es?", "Who is it for?")} why={T("Tu cliente ideal en una frase: edad, qué busca, qué le preocupa. Define el tono y los mensajes.", "Your ideal customer in one sentence: who they are, what they want, what worries them. It sets tone and messaging.")}>
                <TextField id="audience" area label={T("Mi público", "My audience")} value={s.audience} onChange={(v) => set("audience", v)}
                  placeholder={T("Ej: Mujeres de 25 a 40 años que quieren aprender cerámica como hobby, sin experiencia previa.", "E.g. Women aged 25–40 who want to learn ceramics as a hobby, with no prior experience.")} />
              </Question>
              <Question n="Q3" title={T("¿En qué sector estás?", "What industry are you in?")} why={T("Opcional. Me ayuda a traer referencias del sector.", "Optional. It helps me bring industry references.")}>
                <div className="qz-chips">
                  {INDUSTRIES.map((i) => (
                    <button key={i.es} type="button" className={`qz-chip ${s.industry === i.es || s.industry === i.en ? "on" : ""}`} aria-pressed={s.industry === i.es || s.industry === i.en} onClick={() => set("industry", s.industry === i.es || s.industry === i.en ? "" : i[lang])}><span className="qz-chip-i">{INDUSTRY_ICON[INDUSTRIES.indexOf(i)]}</span>{i[lang]}{(s.industry === i.es || s.industry === i.en) && sugHas("industry") && <Spark lang={lang} />}</button>
                  ))}
                </div>
                <TextField id="industry" label={T("Otro sector", "Other industry")} value={INDUSTRIES.some((i) => i.es === s.industry || i.en === s.industry) ? "" : s.industry} onChange={(v) => set("industry", v)} />
              </Question>
              <Question n="Q4" title={T("Descríbelo en una frase", "Describe it in one sentence")} why={EXAMPLES.some((x) => x.es === s.pitch.trim() || x.en === s.pitch.trim())
                ? T("Este texto es uno de los ejemplos: cámbialo por tu idea real para que la propuesta sea tuya.", "This text is one of the examples: change it to your real idea so the proposal fits you.")
                : T("Opcional, como se lo contarías a un amigo.", "Optional, the way you'd tell a friend.")}>
                <TextField id="pitch" area label={T("Tu proyecto", "Your project")} value={s.pitch} onChange={(v) => set("pitch", v)}
                  placeholder={T("Ej: Una web para que mis pacientes agenden citas y paguen en línea.", "E.g. A site where my patients book appointments and pay online.")} />
              </Question>
            </>
          )}

          {/* 03 · SCOPE */}
          {id === "scope" && t && (
            <>
              {SCOPE.filter((q) => q.types.includes(t)).map((q, i) => (
                <Question key={q.id} n={`Q${i + 1}`} title={q.title[lang]} why={q.why[lang]}
                  aside={q.explainer ? <ExplainBtn id={q.explainer} lang={lang} onOpen={openEx} /> : undefined}>
                  <Choice name={q.title[lang]} options={q.options} value={s.scope[q.id]} onChange={(v) => setS((p) => ({ ...p, scope: { ...p.scope, [q.id]: v } }))} lang={lang} cols={q.options.length > 4 ? 3 : 2} suggest={sugHas(`scope:${q.id}`) ? s.scope[q.id] : null} viz={optViz("scope")} />
                </Question>
              ))}
              {(t === "mobile" || t === "desktop") && (
                <Question n={`Q${SCOPE.filter((q) => q.types.includes(t)).length + 1}`} title={PLATFORMS[t].title[lang]} why={PLATFORMS[t].why[lang]}>
                  <Multi name="platforms" options={PLATFORMS[t].options} value={s.platforms} onChange={(v) => set("platforms", v)} lang={lang} suggest={sug.filter((k) => k.startsWith("platform:")).map((k) => k.slice(9))} icons={PLATFORM_ICON} />
                </Question>
              )}
              <div className="qz-note qz-anim">
                <span><b>{T("Siempre incluido:", "Always included:")}</b> {T("se adapta a celular, tablet y computador.", "it adapts to phone, tablet and desktop.")}</span>
                <ExplainBtn id="responsive" lang={lang} onOpen={openEx} label={T("Ver cómo", "See how")} />
              </div>
            </>
          )}

          {/* 04 · FEATURES */}
          {id === "features" && t && (
            <>
              <div className="qz-feat-top qz-anim">
                <span className="mono">{s.features.length} {T("seleccionadas", "selected")}</span>
                <button type="button" className="qz-link" onClick={() => set("features", Array.from(new Set([...s.features, ...RECOMMENDED[t], ...indRec.filter((f) => FEATURES.find((x) => x.id === f)?.types.includes(t))])))}>
                  <Sparkles size={13} /> {indIdx >= 0
                    ? T(`Agregar las recomendadas para tu ${productName(t, lang).toLowerCase()} de ${INDUSTRIES[indIdx].es.toLowerCase()}`, `Add the ones recommended for a ${INDUSTRIES[indIdx].en.toLowerCase()} ${productName(t, lang).toLowerCase()}`)
                    : T(`Agregar las recomendadas para ${productName(t, lang).toLowerCase()}`, `Add the ones recommended for a ${productName(t, lang).toLowerCase()}`)}
                </button>
              </div>
              {FEATURE_GROUPS.map((g, gi) => {
                const list = FEATURES.filter((f) => f.group === g.id && f.types.includes(t))
                if (!list.length) return null
                return (
                  <section key={g.id} className="qz-q qz-anim">
                    <header className="qz-qh"><span className="qz-qn mono">G{gi + 1}</span><div><h3 className="qz-qt">{g.label[lang]}</h3></div></header>
                    <div className="qz-feats">
                      {list.map((f) => {
                        const on = s.features.includes(f.id)
                        return (
                          <div key={f.id} className={`qz-feat ${on ? "on" : ""}`}>
                            <button type="button" role="checkbox" aria-checked={on} className="qz-feat-b" onClick={() => toggleFeature(f.id)}>
                              <span className="qz-feat-i">{FEATURE_ICON[f.id]}<span className="qz-tick">{on && <Check size={10} />}</span></span>
                              <span className="qz-feat-l">
                                {f.label[lang]}
                                {on && sugHas(`feature:${f.id}`) ? <Spark lang={lang} />
                                  : indRec.includes(f.id) ? <em className="qz-rec-tag">{T("Para tu sector", "For your industry")}</em>
                                  : RECOMMENDED[t].includes(f.id) && <em className="qz-rec-tag">{T("Recomendado", "Recommended")}</em>}
                              </span>
                              <span className="qz-feat-d">{f.desc[lang]}</span>
                              <span className="qz-w" aria-label={`${T("Esfuerzo", "Effort")} ${f.weight}/3`}>
                                {[1, 2, 3].map((k) => <i key={k} className={k <= f.weight ? "f" : ""} />)}
                              </span>
                            </button>
                            {f.explainer && (
                              <button type="button" className="qz-ex" onClick={() => setExplainer({ id: f.explainer!, feature: f.id })} data-cursor={T("VER", "WATCH")}>
                                <ArrowRight size={11} /><span>{T("Video", "Video")}</span>
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </section>
                )
              })}
              <p className="qz-why qz-anim">{T("Los puntos ●●● indican cuánto esfuerzo suma cada función.", "The ●●● dots show how much effort each feature adds.")}</p>
            </>
          )}

          {/* 05 · DESIGN */}
          {id === "design" && (
            <>
              <Question n="Q1" title={T("¿Tienes identidad de marca?", "Do you have a brand identity?")} why={T("Logo, colores y tipografías que ya te representan.", "A logo, colors and fonts that already represent you.")}>
                <Choice name="brand" options={BRAND} value={s.brand} onChange={(v) => set("brand", v)} lang={lang} suggest={sugHas("brand") ? s.brand : null} viz={optViz("brand")} />
              </Question>
              <Question n="Q2" title={T("¿Qué nivel de diseño buscas?", "What design level are you after?")} why={T("Mira el video: muestra los tres niveles uno al lado del otro.", "Watch the clip: it shows the three levels side by side.")}
                aside={<ExplainBtn id="design" lang={lang} onOpen={openEx} />}>
                <Choice name="design" options={DESIGN_LEVEL} value={s.designLevel} onChange={(v) => set("designLevel", v)} lang={lang} suggest={sugHas("designLevel") ? s.designLevel : null} viz={optViz("design")} cols={4} />
              </Question>
              <Question n="Q3" title={T("¿Quién aporta el contenido?", "Who provides the content?")} why={T("El contenido suele ser lo que más retrasa un proyecto: mejor saberlo desde ya.", "Content is usually what delays a project the most: better to know now.")}>
                <div className="qz-content">
                  {CONTENT_KINDS.map((k) => (
                    <div key={k.id} className="qz-content-r">
                      <span className="qz-content-k"><i>{CONTENT_ICON[k.id]}</i>{k.label[lang]}</span>
                      <Segmented name={k.label[lang]} options={CONTENT_READY} value={s.content[k.id]} onChange={(v) => setS((p) => ({ ...p, content: { ...p.content, [k.id]: v } }))} lang={lang} />
                    </div>
                  ))}
                </div>
              </Question>
              <Question n="Q4" title={T("Referencias que te gusten", "References you like")} why={T("Opcional. Enlaces y qué te gusta de cada uno (colores, estructura, animaciones…).", "Optional. Links and what you like about each (colors, structure, animations…).")}>
                <TextField id="refs" area label={T("Referencias", "References")} value={s.references} onChange={(v) => set("references", v)}
                  placeholder={T("Ej: apple.com — lo limpio; stripe.com — las animaciones", "E.g. apple.com — how clean it is; stripe.com — the animations")} />
              </Question>
            </>
          )}

          {/* 06 · TECH */}
          {id === "tech" && (
            <>
              <Question n="Q1" title={T("¿Cuál es el punto de partida?", "What's the starting point?")}>
                <Choice name="status" options={STATUS} value={s.status} onChange={(v) => set("status", v)} lang={lang} cols={3} suggest={sugHas("status") ? s.status : null} viz={optViz("status")} />
                {(s.status === "redesign" || s.status === "migrate") && (
                  <div className="qz-follow qz-follow-tight">
                    <TextField id="current-url" type="url" label={T("Dirección del sitio actual", "Current site address")} value={s.currentUrl} onChange={(v) => set("currentUrl", v)}
                      placeholder={T("Ej: www.tumarca.com", "E.g. www.yourbrand.com")} />
                    <TextField id="current-pain" area label={T("¿Qué no te gusta o no funciona hoy?", "What don't you like or doesn't work today?")} value={s.currentPain} onChange={(v) => set("currentPain", v)}
                      placeholder={T("Ej: se ve antiguo, no llegan contactos, es lento en el celular…", "E.g. it looks dated, no leads come in, it's slow on phones…")} />
                  </div>
                )}
              </Question>
              <Question n="Q2" title={T("¿Tienes dominio?", "Do you have a domain?")} why={T("El dominio es tu dirección: tumarca.com.", "The domain is your address: yourbrand.com.")}
                aside={<ExplainBtn id="domain" lang={lang} onOpen={openEx} />}>
                <Choice name="domain" options={DOMAIN} value={s.domain} onChange={(v) => set("domain", v)} lang={lang} onExplain={openEx} cols={3} viz={optViz("domain")} />
              </Question>
              <Question n="Q3" title={T("¿Y hosting?", "And hosting?")} why={T("El hosting es donde vive tu web, encendido 24/7.", "Hosting is where your site lives, on 24/7.")}>
                <Choice name="hosting" options={HOSTING} value={s.hosting} onChange={(v) => set("hosting", v)} lang={lang} onExplain={openEx} cols={3} viz={optViz("hosting")} />
              </Question>
              <Question n="Q4" title={T("Después del lanzamiento…", "After launch…")} why={T("Actualizaciones, respaldos, seguridad y mejoras continuas.", "Updates, backups, security and ongoing improvements.")}>
                <Choice name="maintenance" options={MAINTENANCE} value={s.maintenance} onChange={(v) => set("maintenance", v)} lang={lang} viz={optViz("maintenance")} cols={4} />
              </Question>
              <Question n="Q5" title={T("¿Con qué herramientas debe conectarse?", "Which tools should it connect to?")} why={T("Opcional. Ej: HubSpot, Siigo, Google Sheets, WhatsApp Business, Calendly…", "Optional. E.g. HubSpot, QuickBooks, Google Sheets, WhatsApp Business, Calendly…")}
                aside={<ExplainBtn id="api" lang={lang} onOpen={openEx} />}>
                <TextField id="integrations" label={T("Herramientas", "Tools")} value={s.integrations} onChange={(v) => set("integrations", v)} />
              </Question>
            </>
          )}

          {/* 07 · TIMING */}
          {id === "timing" && (
            <>
              <Question n="Q1" title={T("¿Para cuándo lo necesitas?", "When do you need it?")}>
                <Choice name="deadline" options={DEADLINE} value={s.deadline} onChange={(v) => set("deadline", v)} lang={lang} cols={3} suggest={sugHas("deadline") ? s.deadline : null} viz={optViz("deadline")} />
                {s.deadline === "date" && (
                  <div className="fld qz-fld qz-date">
                    <input id="date" type="date" value={s.date} onChange={(e) => set("date", e.target.value)} min={new Date().toISOString().slice(0, 10)} />
                    <label htmlFor="date">{T("Fecha", "Date")}</label>
                    <span className="ln" />
                  </div>
                )}
                {est?.deadlineRisk && (
                  <div className="qz-warn" role="status">
                    <AlertTriangle size={16} />
                    <span>
                      {T(
                        `Tu fecha es más corta que el esfuerzo estimado (${est.weeks[0]}–${est.weeks[1]} semanas). Podemos lanzar por etapas: lo esencial primero.`,
                        `Your date is shorter than the estimated effort (${est.weeks[0]}–${est.weeks[1]} weeks). We can launch in stages: essentials first.`,
                      )}
                    </span>
                  </div>
                )}
              </Question>
              <Question n="Q2" title={T("¿Qué priorizas? (elige 2)", "What do you prioritize? (pick 2)")} why={T("No se pueden maximizar las tres a la vez: el video explica por qué.", "You can't max out all three at once: the clip explains why.")}
                aside={<ExplainBtn id="triangle" lang={lang} onOpen={openEx} />}>
                <Multi name="priorities" options={PRIORITIES.map((p) => ({ ...p, explainer: undefined }))} value={s.priorities} onChange={(v) => set("priorities", v)} lang={lang} max={2} icons={PRIORITY_ICON} />
              </Question>
              <Question n="Q3" title={T("¿Cómo prefieres lanzar?", "How would you rather launch?")}
                aside={<ExplainBtn id="mvp" lang={lang} onOpen={openEx} />}>
                <Choice name="rollout" options={ROLLOUT} value={s.rollout} onChange={(v) => set("rollout", v)} lang={lang} cols={3} viz={optViz("rollout")} />
              </Question>
            </>
          )}

          {/* 08 · CONTACT */}
          {id === "contact" && (
            <>
              <section className="qz-q qz-anim">
                <div className="qz-form">
                  <TextField id="c-name" label={T("Nombre *", "Name *")} value={s.contact.name} onChange={(v) => setS((p) => ({ ...p, contact: { ...p.contact, name: v } }))} autoComplete="name"
                    error={tried && !s.contact.name.trim() ? T("Obligatorio", "Required") : undefined} />
                  <TextField id="c-email" type="email" label={T("Correo *", "Email *")} value={s.contact.email} onChange={(v) => setS((p) => ({ ...p, contact: { ...p.contact, email: v } }))} autoComplete="email"
                    error={tried && !emailOk(s.contact.email) ? T("Correo no válido", "Invalid email") : undefined} />
                  <TextField id="c-company" label={T("Empresa o marca", "Company or brand")} value={s.contact.company} onChange={(v) => setS((p) => ({ ...p, contact: { ...p.contact, company: v } }))} autoComplete="organization" />
                  <TextField id="c-phone" type="tel" label={T("WhatsApp / teléfono", "WhatsApp / phone")} value={s.contact.phone} onChange={(v) => setS((p) => ({ ...p, contact: { ...p.contact, phone: v } }))} autoComplete="tel" />
                </div>
              </section>
              <Question n="Q2" title={T("¿Cómo prefieres que te contacte?", "How should I contact you?")}>
                <Segmented name="channel" options={CHANNELS} value={s.contact.channel} onChange={(v) => setS((p) => ({ ...p, contact: { ...p.contact, channel: v } }))} lang={lang} icons={CHANNEL_ICON} />
              </Question>
              <Question n="Q3" title={T("¿Algo más que deba saber?", "Anything else I should know?")} why={T("Opcional.", "Optional.")}>
                <TextField id="c-notes" area label={T("Notas", "Notes")} value={s.contact.notes} onChange={(v) => setS((p) => ({ ...p, contact: { ...p.contact, notes: v } }))} />
              </Question>
            </>
          )}

          {/* ════ BRIEF ════ */}
          {id === "brief" && est && (
            <div className="qz-brief">
              <div className="qz-head">
                <span className="lbl">{T("Tu brief", "Your brief")} · {ref}</span>
                <h1 className="disp qz-h1 sm" ref={heading} tabIndex={-1}>{productName(t, lang)}</h1>
                {s.pitch && <p className="qz-lead">“{s.pitch}”</p>}
              </div>

              <div className="qz-est qz-anim">
                <div className="qz-est-a">
                  <span className="lbl">{T("Complejidad", "Complexity")}</span>
                  <b className="disp">{est.tier.label[lang]}</b>
                  <div className="qz-meter lg"><i style={{ transform: `scaleX(${est.level})` }} /></div>
                  <p>{est.tier.desc[lang]}</p>
                </div>
                <div className="qz-est-b">
                  <span className="lbl">{T("Esfuerzo estimado", "Estimated effort")}</span>
                  <b className="disp">{est.weeks[0]}–{est.weeks[1]}<small>{T("semanas", "weeks")}</small></b>
                  <div className="qz-phases">
                    {est.phases.map((p, i) => (
                      <div key={i} className="qz-ph" style={{ flexGrow: p.weeks }}>
                        <i />
                        <span>{p.label[lang]}</span>
                        <small className="mono">~{p.weeks} {T("sem", "wk")}</small>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="qz-est-note mono">{T("Estimado orientativo de esfuerzo · no es un precio · se confirma en la propuesta", "Orientative effort estimate · not a price · confirmed in the proposal")}</p>
              </div>

              {est.deadlineRisk && (
                <div className="qz-warn qz-anim" role="status">
                  <AlertTriangle size={16} />
                  <span>{T("La fecha deseada es más corta que el esfuerzo estimado. Te propondré un lanzamiento por etapas.", "The desired date is shorter than the estimated effort. I'll propose a staged launch.")}</span>
                </div>
              )}

              <div className="qz-sum qz-anim">
                <SumBlock title={T("Proyecto", "Project")} onEdit={() => { setEditing(true); go(1) }} lang={lang} rows={[
                  [T("Tipo", "Type"), productName(t, lang)],
                  [T("Objetivos", "Goals"), s.goals.map((g) => findOpt(GOALS, g)?.label[lang]).join(", ")],
                  ...s.goals.flatMap((g) => (FOLLOWUPS[g] ?? []).filter((q) => s.followups[`${g}:${q.id}`]).map((q) => [q.title[lang].replace(/^¿|\?$/g, ""), findOpt(q.options, s.followups[`${g}:${q.id}`])?.label[lang] ?? "—"] as [string, string])),
                  [T("Público", "Audience"), s.audience.trim() || "—"],
                  [T("Sector", "Industry"), s.industry || "—"],
                ]} />
                <SumBlock title={T("Tamaño", "Size")} onEdit={() => { setEditing(true); go(3) }} lang={lang} rows={[
                  ...(t ? SCOPE.filter((q) => q.types.includes(t)).map((q) => [q.title[lang].replace(/^¿|\?$/g, ""), findOpt(q.options, s.scope[q.id])?.label[lang] ?? "—"] as [string, string]) : []),
                  ...((t === "mobile" || t === "desktop") ? [[T("Plataformas", "Platforms"), s.platforms.map((p) => findOpt(PLATFORMS[t].options, p)?.label[lang]).join(", ")] as [string, string]] : []),
                ]} />
                <SumBlock title={T("Funciones", "Features")} onEdit={() => { setEditing(true); go(4) }} lang={lang} list={
                  FEATURES.filter((f) => s.features.includes(f.id)).map((f) => f.label[lang])
                } empty={T("Solo lo esencial", "Essentials only")} />
                <SumBlock title={T("Diseño y contenido", "Design and content")} onEdit={() => { setEditing(true); go(5) }} lang={lang} rows={[
                  [T("Marca", "Brand"), findOpt(BRAND, s.brand)?.label[lang] ?? "—"],
                  [T("Nivel", "Level"), findOpt(DESIGN_LEVEL, s.designLevel)?.label[lang] ?? "—"],
                  ...CONTENT_KINDS.map((k) => [k.label[lang], findOpt(CONTENT_READY, s.content[k.id])?.label[lang] ?? "—"] as [string, string]),
                ]} />
                <SumBlock title={T("Técnico", "Technical")} onEdit={() => { setEditing(true); go(6) }} lang={lang} rows={[
                  [T("Partida", "Starting point"), findOpt(STATUS, s.status)?.label[lang] ?? "—"],
                  ...(s.currentUrl.trim() ? [[T("Sitio actual", "Current site"), s.currentUrl.trim()] as [string, string]] : []),
                  [T("Dominio", "Domain"), findOpt(DOMAIN, s.domain)?.label[lang] ?? "—"],
                  ["Hosting", findOpt(HOSTING, s.hosting)?.label[lang] ?? "—"],
                  [T("Mantenimiento", "Maintenance"), findOpt(MAINTENANCE, s.maintenance)?.label[lang] ?? "—"],
                  ...(s.integrations ? [[T("Integraciones", "Integrations"), s.integrations] as [string, string]] : []),
                ]} />
                <SumBlock title={T("Tiempos", "Timing")} onEdit={() => { setEditing(true); go(7) }} lang={lang} rows={[
                  [T("Fecha", "Date"), `${findOpt(DEADLINE, s.deadline)?.label[lang] ?? "—"}${s.deadline === "date" && s.date ? ` · ${s.date}` : ""}`],
                  [T("Prioridades", "Priorities"), s.priorities.map((p) => findOpt(PRIORITIES, p)?.label[lang]).join(" + ") || "—"],
                  [T("Lanzamiento", "Rollout"), findOpt(ROLLOUT, s.rollout)?.label[lang] ?? "—"],
                ]} />
              </div>

              <div className="qz-cols qz-anim">
                <div className="qz-col">
                  <span className="lbl">{T("Lo que recibirás", "What you'll get")}</span>
                  <ul>{est.deliverables.map((d, i) => <li key={i}>{d[lang]}</li>)}</ul>
                </div>
                <div className="qz-col">
                  <span className="lbl">{T("Lo que necesitaré de ti", "What I'll need from you")}</span>
                  <ul>{est.needs.map((d, i) => <li key={i}>{d[lang]}</li>)}</ul>
                </div>
                {est.open.length > 0 && (
                  <div className="qz-col open">
                    <span className="lbl">{T("Lo definimos juntos", "We'll define together")}</span>
                    <ul>{est.open.map((d, i) => <li key={i}>{d[lang]}</li>)}</ul>
                  </div>
                )}
              </div>

              <ClientPlan s={s} lang={lang} />

              <div className="qz-send qz-anim">
                <input ref={trap} type="text" name="web" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                {sendState === "sent" ? (
                  <div className="qz-done" role="status">
                    <span className="qz-done-i"><Check size={22} /></span>
                    <div>
                      <b className="disp">{T("¡Brief enviado!", "Brief sent!")}</b>
                      <p>{T(
                        `Te escribo a ${s.contact.email} en menos de ${site.replyHours} horas hábiles con preguntas puntuales y una propuesta. Tu referencia es ${ref}.`,
                        `I'll write to ${s.contact.email} within ${site.replyHours} business hours with specific questions and a proposal. Your reference is ${ref}.`,
                      )}</p>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="btn btn-acc qz-send-btn" onClick={send} disabled={sendState === "sending"} data-cursor={T("ENVIAR", "SEND")}>
                    {sendState === "sending" ? T("Enviando…", "Sending…") : T("Enviar brief a Daniel", "Send brief to Daniel")} <ArrowUpRight size={18} className="arr" />
                  </button>
                )}
                <div className="qz-send-alt">
                  <button type="button" className="btn" onClick={download}><FileDown size={15} /> {T("Descargar", "Download")}</button>
                  <button type="button" className="btn" onClick={() => window.print()}><Printer size={15} /> {T("Imprimir / PDF", "Print / PDF")}</button>
                  <button type="button" className="btn" onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? T("Copiado", "Copied") : T("Copiar", "Copy")}</button>
                </div>
                {sendState === "error" && (
                  <div className="qz-err-box" role="alert">
                    <p className="qz-err">{T("No se pudo enviar automáticamente", "It couldn't be sent automatically")} <small className="mono">({sendErr})</small></p>
                    <p className="qz-why">{T("Tu brief está a salvo. Envíalo con un toque por correo (se abre ya escrito) o reintenta.", "Your brief is safe. Send it with one tap by email (it opens pre-written) or retry.")}</p>
                    <div className="qz-send-alt">
                      <a className="btn btn-acc" href={`mailto:${site.email}?subject=${encodeURIComponent(`${T("Cotización", "Quote")} ${ref} · ${productName(s.type, lang)}`)}&body=${encodeURIComponent(brief.length > 1800 ? `${brief.slice(0, 1800)}\n\n[…] ${T("(brief completo adjunto en la descarga)", "(full brief in the download)")}` : brief)}`}>
                        {T("Enviar por correo", "Send by email")} <ArrowUpRight size={16} className="arr" />
                      </a>
                      <button type="button" className="btn" onClick={send}><RotateCcw size={15} /> {T("Reintentar", "Retry")}</button>
                    </div>
                  </div>
                )}
                {sendState === "sent" && <button type="button" className="qz-link" onClick={reset}><RotateCcw size={13} /> {T("Cotizar otro proyecto", "Quote another project")}</button>}
              </div>
            </div>
          )}

          {stepNo && <Coach step={id} s={s} est={est} lang={lang} onApply={(fn) => setS(fn)} />}

          {/* ── nav ── */}
          {stepNo && (
            <nav className="qz-nav" aria-label={T("Navegación del cotizador", "Brief navigation")}>
              <button type="button" className="btn" onClick={() => (editing ? (setEditing(false), go(ORDER.indexOf("brief"))) : go(step - 1))}>
                <ArrowLeft size={16} /> {editing ? T("Volver al brief", "Back to brief") : T("Atrás", "Back")}
              </button>
              <div className="qz-nav-r">
                {tried && need.length > 0 && (
                  <span className="qz-need" role="alert">{T("Falta:", "Missing:")} {need.join(", ")}</span>
                )}
                <button type="button" className={`btn btn-acc ${need.length ? "is-off" : ""}`} onClick={next} aria-disabled={need.length > 0} data-cursor={need.length ? "" : T("SIGUIENTE", "NEXT")}>
                  {editing ? T("Guardar", "Save") : step === 8 ? T("Ver mi brief", "See my brief") : T("Siguiente", "Next")} <ArrowRight size={18} className="arr" />
                </button>
              </div>
            </nav>
          )}
          {id === "brief" && sendState !== "sent" && (
            <nav className="qz-nav">
              <button type="button" className="btn" onClick={() => go(8)}><ArrowLeft size={16} /> {T("Atrás", "Back")}</button>
              <button type="button" className="qz-link" onClick={() => { setEditing(true); go(1) }}><Pencil size={13} /> {T("Editar desde el inicio", "Edit from the start")}</button>
            </nav>
          )}
        </main>

        {stepNo && t && (
          <aside className="qz-side" aria-label={T("Tu plano en vivo", "Your live blueprint")}>
            <span className="lbl">{T("Tu proyecto, en vivo", "Your project, live")}</span>
            <Blueprint s={s} lang={lang} />
          </aside>
        )}
      </div>
      {stepNo && t && <BlueprintDrawer s={s} lang={lang} />}

      <ExplainerModal
        id={explainer?.id ?? null}
        lang={lang}
        onClose={() => setExplainer(null)}
        decision={explainer?.feature ? { selected: s.features.includes(explainer.feature), onChange: (v) => toggleFeature(explainer.feature!, v) } : null}
      />
    </div>
  )
}

function SumBlock({ title, rows, list, empty, onEdit, lang }: { title: string; rows?: [string, string][]; list?: string[]; empty?: string; onEdit: () => void; lang: Lang }) {
  return (
    <section className="qz-sb">
      <header>
        <span className="lbl">{title}</span>
        <button type="button" className="qz-link" onClick={onEdit}><Pencil size={12} /> {lang === "es" ? "Editar" : "Edit"}</button>
      </header>
      {rows && <dl>{rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v || "—"}</dd></div>)}</dl>}
      {list && (list.length ? <ul className="qz-sb-list">{list.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="qz-why">{empty}</p>)}
    </section>
  )
}
