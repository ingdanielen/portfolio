import {
  BRAND, CHANNELS, CONTENT_KINDS, CONTENT_READY, DEADLINE, DESIGN_LEVEL, DOMAIN, FEATURES, FOLLOWUPS, GOALS, HOSTING,
  MAINTENANCE, PLATFORMS, PRIORITIES, PRODUCTS, ROLLOUT, SCOPE, STATUS, findOpt, productName,
} from "./catalog"
import type { L, Lang, ProductType, QuoteState } from "./types"

/* ════════════════════════════════════════════════════════════
   Effort model — orientative, never a price.
   Unit: focused working days for one senior person.
   "Not sure" answers take the middle value and become open questions.
   ════════════════════════════════════════════════════════════ */

const BASE_DAYS: Record<ProductType, number> = {
  landing: 6, website: 12, ecommerce: 20, webapp: 28, mobile: 34, desktop: 30,
}

const SCOPE_MULT: Record<string, Record<string, number>> = {
  sections: { s1: 1, s2: 1.3, s3: 1.65, unsure: 1.3 },
  pages: { p1: 1, p2: 1.4, p3: 1.9, p4: 2.6, unsure: 1.4 },
  products: { c1: 1, c2: 1.12, c3: 1.3, c4: 1.5, unsure: 1.12 },
  screens: { x1: 1, x2: 1.5, x3: 2.2, x4: 3, unsure: 1.5 },
  roles: { r1: 1, r2: 1.15, r3: 1.32, unsure: 1.15 },
  users: { u1: 1, u2: 1.04, u3: 1.12, u4: 1.28, unsure: 1.04 },
}

const FEATURE_DAYS = { 1: 1.5, 2: 3.5, 3: 6 } as const
const DESIGN_MULT: Record<string, number> = { template: 0.85, custom: 1, premium: 1.3, unsure: 1 }
const DAYS_PER_WEEK = 4.5

export interface Tier { id: "essential" | "medium" | "advanced" | "large"; label: L; desc: L }

const TIERS: (Tier & { max: number })[] = [
  { id: "essential", max: 15, label: { es: "Esencial", en: "Essential" }, desc: { es: "Alcance claro y acotado. Ideal para salir rápido.", en: "Clear, bounded scope. Ideal to ship fast." } },
  { id: "medium", max: 35, label: { es: "Medio", en: "Medium" }, desc: { es: "Varias piezas que deben encajar con cuidado.", en: "Several pieces that need to fit together carefully." } },
  { id: "advanced", max: 70, label: { es: "Avanzado", en: "Advanced" }, desc: { es: "Producto con lógica propia. Conviene lanzar por etapas.", en: "A product with its own logic. Best shipped in stages." } },
  { id: "large", max: Infinity, label: { es: "A gran escala", en: "Large scale" }, desc: { es: "Sistema grande: lo dividimos en fases con entregas parciales.", en: "A large system: we split it into phases with partial deliveries." } },
]

export interface Phase { label: L; weeks: number }

export interface Estimate {
  days: number
  weeks: [number, number]
  tier: Tier
  /** 0–1, for the meter */
  level: number
  phases: Phase[]
  deliverables: L[]
  needs: L[]
  open: L[]
  deadlineRisk: boolean
}

const round = (n: number, step = 0.5) => Math.max(step, Math.round(n / step) * step)

export function estimate(s: QuoteState): Estimate | null {
  if (!s.type) return null
  const t = s.type

  // Base × size
  let days = BASE_DAYS[t]
  SCOPE.filter((q) => q.types.includes(t)).forEach((q) => {
    const a = s.scope[q.id]
    if (a) days *= SCOPE_MULT[q.id]?.[a] ?? 1
  })
  if (t === "mobile" && s.platforms.length > 1) days *= 1.2
  if (t === "desktop" && s.platforms.length > 1) days *= 1 + 0.12 * (s.platforms.length - 1)

  // Features
  s.features.forEach((id) => {
    const f = FEATURES.find((x) => x.id === id)
    if (f && f.types.includes(t)) days += FEATURE_DAYS[f.weight]
  })

  // Design level
  days *= DESIGN_MULT[s.designLevel ?? "unsure"] ?? 1
  if (s.designLevel === "premium") days += 4

  // Extras
  if (s.brand === "none") days += 5
  if (s.brand === "logo") days += 2
  const help = (k: string, full: number) => (s.content[k] === "need" ? full : s.content[k] === "partial" ? full / 2 : 0)
  days += help("texts", 2) + help("images", 2) + help("video", 3)
  if (s.status === "migrate") days += 4
  if (s.status === "redesign") days += 2
  if (s.rollout === "phases") days *= 0.92 // first release only; later phases are planned separately

  days = Math.round(days)
  const w = days / DAYS_PER_WEEK
  const weeks: [number, number] = [Math.max(1, Math.floor(w * 0.85)), Math.max(2, Math.ceil(w * 1.2))]
  const tier = TIERS.find((x) => days <= x.max)!
  const level = Math.min(1, Math.log10(days) / Math.log10(140))

  const designShare = s.designLevel === "premium" ? 0.3 : 0.24
  const split: [L, number][] = [
    [{ es: "Descubrimiento y arquitectura", en: "Discovery and architecture" }, 0.12],
    [{ es: "Diseño UX/UI", en: "UX/UI design" }, designShare],
    [{ es: "Desarrollo", en: "Development" }, 1 - 0.12 - designShare - 0.1 - 0.08],
    [{ es: "Pruebas y ajustes", en: "Testing and polish" }, 0.1],
    [{ es: "Lanzamiento y entrega", en: "Launch and handover" }, 0.08],
  ]
  const phases = split.map(([label, share]) => ({ label, weeks: round(w * share) }))

  // Deadline vs effort
  const deadlineWeeks = s.deadline === "asap" ? 3 : s.deadline === "1m" ? 4.3 : s.deadline === "3m" ? 11 : null
  let deadlineRisk = deadlineWeeks !== null && deadlineWeeks < weeks[0]
  if (s.deadline === "date" && s.date) {
    const diff = (new Date(s.date).getTime() - Date.now()) / (7 * 864e5)
    deadlineRisk = diff < weeks[0]
  }

  return { days, weeks, tier, level, phases, deliverables: deliverables(s), needs: needs(s), open: openQuestions(s), deadlineRisk }
}

function deliverables(s: QuoteState): L[] {
  const out: L[] = [
    { es: "Diseño UX/UI navegable (Figma) aprobado antes de programar", en: "Clickable UX/UI design (Figma) approved before coding" },
    { es: "Versión adaptada a celular, tablet y computador", en: "Version adapted to phone, tablet and desktop" },
  ]
  const t = s.type
  if (t === "mobile") out.push({ es: "Publicación en App Store y Google Play", en: "Publishing on the App Store and Google Play" })
  if (t === "desktop") out.push({ es: "Instaladores para cada sistema operativo", en: "Installers for each operating system" })
  if (t === "landing" || t === "website" || t === "ecommerce") out.push({ es: "Sitio publicado en tu dominio con certificado seguro (HTTPS)", en: "Site live on your domain with a secure certificate (HTTPS)" })
  if (s.features.includes("cms") || s.features.includes("admin")) out.push({ es: "Panel para administrar contenido y datos", en: "Panel to manage content and data" })
  if (s.features.includes("seo")) out.push({ es: "SEO técnico y analítica configurada", en: "Technical SEO and analytics set up" })
  if (s.brand === "none") out.push({ es: "Identidad visual: logo, paleta y tipografías", en: "Visual identity: logo, palette and fonts" })
  if (s.designLevel === "premium") out.push({ es: "Sistema de animaciones e interacciones", en: "Animation and interaction system" })
  out.push({ es: "Capacitación y guía de uso al entregar", en: "Training and user guide at handover" })
  return out
}

function needs(s: QuoteState): L[] {
  const out: L[] = []
  if (s.brand === "complete" || s.brand === "logo") out.push({ es: "Archivos de logo y marca en buena calidad", en: "Logo and brand files in good quality" })
  CONTENT_KINDS.forEach((k) => {
    if (s.content[k.id] === "have" || s.content[k.id] === "partial") out.push({ es: `${k.label.es} disponibles`, en: `${k.label.en} you already have` })
  })
  if (s.domain === "have" || s.hosting === "have") out.push({ es: "Accesos al dominio / hosting actual", en: "Access to your current domain / hosting" })
  if (s.features.includes("payments") || s.features.includes("subscriptions")) out.push({ es: "Cuenta en una pasarela de pagos (Wompi, Mercado Pago, Stripe…)", en: "An account with a payment gateway (Stripe, Mercado Pago…)" })
  if (s.type === "mobile") out.push({ es: "Cuentas de desarrollador de Apple y Google a tu nombre", en: "Apple and Google developer accounts in your name" })
  if (s.features.includes("api") || s.integrations.trim()) out.push({ es: "Accesos o documentación de los sistemas a conectar", en: "Access or docs for the systems to connect" })
  if (s.references.trim()) out.push({ es: "Tus referencias, con lo que te gusta de cada una", en: "Your references, and what you like about each" })
  out.push({ es: "Una persona de tu lado que apruebe cada etapa", en: "One person on your side who approves each stage" })
  return out
}

function openQuestions(s: QuoteState): L[] {
  const out: L[] = []
  const t = s.type
  if (!t) return out
  SCOPE.filter((q) => q.types.includes(t)).forEach((q) => {
    if (s.scope[q.id] === "unsure") out.push(q.title)
  })
  if (s.brand === "unsure") out.push({ es: "Estado de tu identidad de marca", en: "State of your brand identity" })
  if (s.designLevel === "unsure") out.push({ es: "Nivel de diseño y animación", en: "Design and animation level" })
  if (s.domain === "unsure" || s.hosting === "unsure") out.push({ es: "Dominio y hosting (te explico las opciones)", en: "Domain and hosting (I'll walk you through the options)" })
  if (s.maintenance === "unsure") out.push({ es: "Plan de mantenimiento después del lanzamiento", en: "Maintenance plan after launch" })
  if (s.rollout === "unsure") out.push({ es: "Lanzar todo de una vez o por etapas", en: "Launch everything at once or in stages" })
  return out
}

/* ─── Brief text (email + download) ─── */

const lbl = (l: L | undefined, lang: Lang) => (l ? l[lang] : "—")

export function briefText(s: QuoteState, e: Estimate | null, lang: Lang, ref: string): string {
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const lines: string[] = []
  const t = s.type
  lines.push(`# ${T("Brief de proyecto", "Project brief")} — ${ref}`)
  lines.push("")
  lines.push(`${T("Cliente", "Client")}: ${s.contact.name}${s.contact.company ? ` · ${s.contact.company}` : ""}`)
  lines.push(`Email: ${s.contact.email}${s.contact.phone ? ` · ${T("Tel", "Phone")}: ${s.contact.phone}` : ""}`)
  lines.push(`${T("Prefiere contacto por", "Prefers contact via")}: ${lbl(findOpt(CHANNELS, s.contact.channel)?.label, lang)}`)
  lines.push("")
  lines.push(`## ${T("Qué quiere construir", "What they want to build")}`)
  lines.push(`- ${T("Tipo", "Type")}: ${productName(t, lang)}`)
  if (s.pitch.trim()) lines.push(`- ${T("En una frase", "In one line")}: ${s.pitch.trim()}`)
  if (s.industry.trim()) lines.push(`- ${T("Sector", "Industry")}: ${s.industry.trim()}`)
  lines.push(`- ${T("Objetivos", "Goals")}: ${s.goals.map((g) => lbl(findOpt(GOALS, g)?.label, lang)).join(", ") || "—"}`)
  s.goals.forEach((g) => (FOLLOWUPS[g] ?? []).forEach((q) => {
    const a = s.followups[`${g}:${q.id}`]
    if (a) lines.push(`  - ${q.title[lang]} ${lbl(findOpt(q.options, a)?.label, lang)}`)
  }))
  if (s.audience.trim()) lines.push(`- ${T("Público", "Audience")}: ${s.audience.trim()}`)
  lines.push("")
  lines.push(`## ${T("Tamaño", "Size")}`)
  if (t) SCOPE.filter((q) => q.types.includes(t)).forEach((q) => {
    lines.push(`- ${q.title[lang]} ${lbl(findOpt(q.options, s.scope[q.id])?.label, lang)}`)
  })
  if ((t === "mobile" || t === "desktop") && s.platforms.length) {
    lines.push(`- ${PLATFORMS[t].title[lang]} ${s.platforms.map((p) => lbl(findOpt(PLATFORMS[t].options, p)?.label, lang)).join(", ")}`)
  }
  lines.push("")
  lines.push(`## ${T("Funciones", "Features")}`)
  const feats = FEATURES.filter((f) => s.features.includes(f.id))
  if (feats.length) feats.forEach((f) => lines.push(`- ${f.label[lang]}`))
  else lines.push(`- ${T("Solo lo esencial", "Essentials only")}`)
  lines.push("")
  lines.push(`## ${T("Diseño y contenido", "Design and content")}`)
  lines.push(`- ${T("Marca", "Brand")}: ${lbl(findOpt(BRAND, s.brand)?.label, lang)}`)
  lines.push(`- ${T("Nivel de diseño", "Design level")}: ${lbl(findOpt(DESIGN_LEVEL, s.designLevel)?.label, lang)}`)
  CONTENT_KINDS.forEach((k) => lines.push(`- ${k.label[lang]}: ${lbl(findOpt(CONTENT_READY, s.content[k.id])?.label, lang)}`))
  if (s.references.trim()) lines.push(`- ${T("Referencias", "References")}: ${s.references.trim()}`)
  lines.push("")
  lines.push(`## ${T("Técnico", "Technical")}`)
  lines.push(`- ${T("Situación", "Starting point")}: ${lbl(findOpt(STATUS, s.status)?.label, lang)}`)
  if (s.currentUrl.trim()) lines.push(`- ${T("Sitio actual", "Current site")}: ${s.currentUrl.trim()}`)
  if (s.currentPain.trim()) lines.push(`- ${T("Lo que no funciona hoy", "What doesn't work today")}: ${s.currentPain.trim()}`)
  lines.push(`- ${T("Dominio", "Domain")}: ${lbl(findOpt(DOMAIN, s.domain)?.label, lang)}`)
  lines.push(`- Hosting: ${lbl(findOpt(HOSTING, s.hosting)?.label, lang)}`)
  lines.push(`- ${T("Mantenimiento", "Maintenance")}: ${lbl(findOpt(MAINTENANCE, s.maintenance)?.label, lang)}`)
  if (s.integrations.trim()) lines.push(`- ${T("Integraciones", "Integrations")}: ${s.integrations.trim()}`)
  lines.push("")
  lines.push(`## ${T("Tiempos", "Timing")}`)
  lines.push(`- ${T("Fecha deseada", "Desired date")}: ${lbl(findOpt(DEADLINE, s.deadline)?.label, lang)}${s.deadline === "date" && s.date ? ` (${s.date})` : ""}`)
  lines.push(`- ${T("Prioridades", "Priorities")}: ${s.priorities.map((p) => lbl(findOpt(PRIORITIES, p)?.label, lang)).join(" + ") || "—"}`)
  lines.push(`- ${T("Lanzamiento", "Rollout")}: ${lbl(findOpt(ROLLOUT, s.rollout)?.label, lang)}`)
  if (e) {
    lines.push("")
    lines.push(`## ${T("Estimado orientativo (no es un precio)", "Orientative estimate (not a price)")}`)
    lines.push(`- ${T("Complejidad", "Complexity")}: ${e.tier.label[lang]}`)
    lines.push(`- ${T("Esfuerzo", "Effort")}: ${e.weeks[0]}–${e.weeks[1]} ${T("semanas", "weeks")}`)
    e.phases.forEach((p) => lines.push(`  - ${p.label[lang]}: ~${p.weeks} ${T("sem", "wk")}`))
    if (e.deadlineRisk) lines.push(`- ⚠ ${T("La fecha deseada es más corta que el esfuerzo estimado", "The desired date is shorter than the estimated effort")}`)
    if (e.open.length) {
      lines.push("")
      lines.push(`## ${T("Por definir juntos", "To define together")}`)
      e.open.forEach((o) => lines.push(`- ${o[lang]}`))
    }
  }
  if (s.contact.notes.trim()) {
    lines.push("")
    lines.push(`## ${T("Notas del cliente", "Client notes")}`)
    lines.push(s.contact.notes.trim())
  }
  return lines.join("\n")
}

export const makeRef = () => {
  const d = new Date()
  const r = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `DE-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}-${r}`
}

export { PRODUCTS }
