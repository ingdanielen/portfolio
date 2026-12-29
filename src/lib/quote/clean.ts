import {
  BRAND, CHANNELS, CONTENT_KINDS, CONTENT_READY, DEADLINE, DESIGN_LEVEL, DOMAIN, FEATURES, FOLLOWUPS, GOALS, HOSTING,
  MAINTENANCE, PLATFORMS, PRIORITIES, PRODUCTS, ROLLOUT, SCOPE, STATUS, findOpt,
} from "./catalog"
import { emptyQuote, type Option, type QuoteState } from "./types"

/** Rebuilds a quote from untrusted input: only known answers, only text of a sane length. */
export function cleanQuote(raw: unknown): QuoteState | null {
  if (!raw || typeof raw !== "object") return null
  const r = raw as Record<string, unknown>
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\u0000/g, "").trim().slice(0, max) : "")
  const pick = (opts: Option[], v: unknown) => (typeof v === "string" && findOpt(opts, v) ? v : null)
  const many = (ids: string[], v: unknown, max: number) =>
    Array.isArray(v) ? Array.from(new Set(v.filter((x): x is string => typeof x === "string" && ids.includes(x)))).slice(0, max) : []
  const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {})

  const type = PRODUCTS.find((p) => p.id === r.type)?.id
  if (!type) return null
  const c = obj(r.contact)
  const contact = {
    name: text(c.name, 140), email: text(c.email, 180), company: text(c.company, 180), phone: text(c.phone, 60),
    channel: pick(CHANNELS, c.channel) ?? "email", notes: text(c.notes, 8000),
  }
  if (!contact.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) return null

  const goals = many(GOALS.map((g) => g.id), r.goals, GOALS.length)
  const followups: Record<string, string> = {}
  goals.forEach((g) => (FOLLOWUPS[g] ?? []).forEach((q) => {
    const v = pick(q.options, obj(r.followups)[`${g}:${q.id}`])
    if (v) followups[`${g}:${q.id}`] = v
  }))
  const scope: Record<string, string> = {}
  SCOPE.filter((q) => q.types.includes(type)).forEach((q) => { const v = pick(q.options, obj(r.scope)[q.id]); if (v) scope[q.id] = v })
  const content: Record<string, string> = {}
  CONTENT_KINDS.forEach((k) => { const v = pick(CONTENT_READY, obj(r.content)[k.id]); if (v) content[k.id] = v })

  return {
    ...emptyQuote(),
    type, goals, followups, scope, content, contact,
    audience: text(r.audience, 2000), industry: text(r.industry, 200), pitch: text(r.pitch, 3000),
    platforms: type === "mobile" || type === "desktop" ? many(PLATFORMS[type].options.map((o) => o.id), r.platforms, 10) : [],
    features: many(FEATURES.map((f) => f.id), r.features, FEATURES.length),
    brand: pick(BRAND, r.brand), designLevel: pick(DESIGN_LEVEL, r.designLevel), references: text(r.references, 4000),
    status: pick(STATUS, r.status), currentUrl: text(r.currentUrl, 600), currentPain: text(r.currentPain, 3000),
    domain: pick(DOMAIN, r.domain), hosting: pick(HOSTING, r.hosting), maintenance: pick(MAINTENANCE, r.maintenance),
    integrations: text(r.integrations, 2000), deadline: pick(DEADLINE, r.deadline),
    date: typeof r.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? r.date : "",
    priorities: many(PRIORITIES.map((p) => p.id), r.priorities, PRIORITIES.length), rollout: pick(ROLLOUT, r.rollout),
  }
}
