export type Lang = "es" | "en"
export type L = { es: string; en: string }

export type ProductType = "landing" | "website" | "ecommerce" | "webapp" | "mobile" | "desktop"

export type ExplainerId =
  | "types"
  | "cms"
  | "auth"
  | "roles"
  | "payments"
  | "api"
  | "i18n"
  | "seo"
  | "offline"
  | "domain"
  | "responsive"
  | "design"
  | "mvp"
  | "triangle"

/** One selectable answer. `unsure` answers become open questions in the brief instead of blocking. */
export interface Option {
  id: string
  label: L
  hint?: L
  unsure?: boolean
  explainer?: ExplainerId
}

export interface QuoteContact {
  name: string
  email: string
  company: string
  phone: string
  channel: string
  notes: string
}

export interface QuoteState {
  type: ProductType | null
  goals: string[]
  /** "goal:question" -> option id, follow-ups shown under each chosen goal */
  followups: Record<string, string>
  /** who it is for, in the client's words */
  audience: string
  industry: string
  pitch: string
  /** scope question id -> option id */
  scope: Record<string, string>
  platforms: string[]
  features: string[]
  brand: string | null
  designLevel: string | null
  /** texts / images / video -> have | partial | need */
  content: Record<string, string>
  references: string
  status: string | null
  /** existing site when renewing / migrating */
  currentUrl: string
  /** what doesn't work about the current one */
  currentPain: string
  domain: string | null
  hosting: string | null
  maintenance: string | null
  integrations: string
  deadline: string | null
  date: string
  priorities: string[]
  rollout: string | null
  contact: QuoteContact
}

export const emptyQuote = (): QuoteState => ({
  type: null,
  goals: [],
  followups: {},
  audience: "",
  industry: "",
  pitch: "",
  scope: {},
  platforms: [],
  features: [],
  brand: null,
  designLevel: null,
  content: {},
  references: "",
  status: null,
  currentUrl: "",
  currentPain: "",
  domain: null,
  hosting: null,
  maintenance: null,
  integrations: "",
  deadline: null,
  date: "",
  priorities: [],
  rollout: null,
  contact: { name: "", email: "", company: "", phone: "", channel: "email", notes: "" },
})
