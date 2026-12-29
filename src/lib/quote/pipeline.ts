import type { Lang, ProductType } from "./types"

/** Where a quote is in Daniel's process. Shared by the server and the panel. */
export const STATUSES = [
  { id: "nueva", label: "Nueva", tone: "acc" },
  { id: "revisada", label: "Revisada", tone: "mute" },
  { id: "conversacion", label: "En conversación", tone: "warn" },
  { id: "propuesta", label: "Propuesta enviada", tone: "info" },
  { id: "ganada", label: "Ganada", tone: "ok" },
  { id: "perdida", label: "No se dio", tone: "mute" },
  { id: "archivada", label: "Archivada", tone: "mute" },
] as const
export type StatusId = (typeof STATUSES)[number]["id"]
export const statusOf = (id: string) => STATUSES.find((s) => s.id === id) ?? STATUSES[0]

/** One row of the inbox: enough to list, search and filter without opening each quote. */
export interface QuoteRow {
  id: string
  ref: string
  createdAt: string
  lang: Lang
  name: string
  company: string
  email: string
  type: ProductType
  purpose: string
  score: number
  weeks: [number, number]
  deadlineRisk: boolean
  status: StatusId
  /** 2, 3… when the same reference was sent again */
  version: number
}

export interface QuoteWork {
  notes: string
  /** discovery question -> answer */
  answers: Record<string, string>
  history: { at: string; status: StatusId }[]
  updatedAt: string | null
}
export const emptyWork = (): QuoteWork => ({ notes: "", answers: {}, history: [], updatedAt: null })
