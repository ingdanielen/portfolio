import type { L } from "@/lib/quote/types"

/* What Daniel can change from the panel. Client-safe: types, defaults and cleaning.
   An empty text means "use the one written in the site". */

export type Availability = "open" | "limited" | "closed"

export interface SiteSettings {
  availability: Availability
  availabilityText: L
  tagline: L
  description: L
  email: string
  phone: string
  whatsapp: string
  location: string
  linkedin: string
  github: string
  instagram: string
  quoteOpen: boolean
  quoteClosedText: L
  replyHours: number
  /** image paths of the projects that are not shown */
  hiddenProjects: string[]
}

export const AVAILABILITY: { id: Availability; label: L; hint: string }[] = [
  { id: "open", label: { es: "Disponible para proyectos", en: "Available for projects" }, hint: "Punto verde" },
  { id: "limited", label: { es: "Cupos limitados", en: "Limited availability" }, hint: "Punto ámbar" },
  { id: "closed", label: { es: "Agenda completa por ahora", en: "Fully booked for now" }, hint: "Punto rojo" },
]
export const REPLY_HOURS = [24, 48, 72]
const none = (): L => ({ es: "", en: "" })

export const DEFAULT_SETTINGS: SiteSettings = {
  availability: "open",
  availabilityText: none(),
  tagline: none(),
  description: none(),
  email: "danieles1217@gmail.com",
  phone: "",
  whatsapp: "",
  location: "Barranquilla, Colombia",
  linkedin: "https://www.linkedin.com/in/daniel-escorcia-b68182269/",
  github: "https://github.com/ingdanielen",
  instagram: "https://www.instagram.com/daniel.ricardopr/",
  quoteOpen: true,
  quoteClosedText: none(),
  replyHours: 48,
  hiddenProjects: [],
}

export const QUOTE_CLOSED: L = {
  es: "Por ahora no estoy recibiendo proyectos nuevos. Puedes escribirme y te aviso cuando abra cupos.",
  en: "I'm not taking new projects right now. Write to me and I'll let you know when I open spots.",
}

export const availabilityLabel = (s: SiteSettings, lang: "es" | "en") =>
  s.availabilityText[lang] || AVAILABILITY.find((a) => a.id === s.availability)!.label[lang]

export const waNumber = (v: string) => {
  const d = v.replace(/\D/g, "")
  return d.length === 10 && d.startsWith("3") ? `57${d}` : d // Colombian mobile written without the country code
}

/** Returns the cleaned settings and, per field, what has to be corrected. */
export function cleanSettings(raw: unknown): { settings: SiteSettings; errors: Record<string, string> } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>
  const d = DEFAULT_SETTINGS
  const errors: Record<string, string> = {}
  const text = (k: string, max: number, def = "") => (typeof r[k] === "string" ? (r[k] as string).trim().slice(0, max) : def)
  const pair = (k: string, max: number): L => {
    const v = (r[k] && typeof r[k] === "object" ? r[k] : {}) as Record<string, unknown>
    const one = (x: unknown) => (typeof x === "string" ? x.trim().slice(0, max) : "")
    return { es: one(v.es), en: one(v.en) }
  }
  const link = (k: "linkedin" | "github" | "instagram", host: string) => {
    const v = text(k, 300, d[k])
    if (!v) return ""
    try {
      const u = new URL(v)
      if (u.protocol === "https:" && (u.hostname === host || u.hostname.endsWith(`.${host}`))) return u.toString()
    } catch { /* reported below */ }
    errors[k] = `Pega el enlace completo, por ejemplo https://${host}/…`
    return v
  }
  const phone = (k: "phone" | "whatsapp") => {
    const v = text(k, 40, d[k])
    if (v && (!/^[+\d][\d\s().-]*$/.test(v) || v.replace(/\D/g, "").length < 7)) errors[k] = "Escribe solo el número, con indicativo si aplica: +57 300 000 0000"
    return v
  }
  const email = text("email", 180, d.email)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Escribe un correo válido."

  const settings: SiteSettings = {
    availability: AVAILABILITY.some((a) => a.id === r.availability) ? (r.availability as Availability) : d.availability,
    availabilityText: pair("availabilityText", 40),
    tagline: pair("tagline", 110),
    description: pair("description", 320),
    email, phone: phone("phone"), whatsapp: phone("whatsapp"), location: text("location", 80, d.location),
    linkedin: link("linkedin", "linkedin.com"), github: link("github", "github.com"), instagram: link("instagram", "instagram.com"),
    quoteOpen: typeof r.quoteOpen === "boolean" ? r.quoteOpen : d.quoteOpen,
    quoteClosedText: pair("quoteClosedText", 240),
    replyHours: REPLY_HOURS.includes(r.replyHours as number) ? (r.replyHours as number) : d.replyHours,
    hiddenProjects: Array.isArray(r.hiddenProjects) ? r.hiddenProjects.filter((x): x is string => typeof x === "string").slice(0, 40) : [],
  }
  return { settings, errors }
}

/** Panel -> portfolio inside the live preview: unpublished settings, language and which part to show. */
export const PREVIEW = "de:preview"
export interface PreviewMessage { kind: typeof PREVIEW; settings: SiteSettings; lang: "es" | "en"; path: string; at: string; jump: number }
