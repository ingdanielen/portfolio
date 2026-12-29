import "server-only"
import { analyze } from "@/lib/quote/analysis"
import { FEATURES, GOALS, findOpt } from "@/lib/quote/catalog"
import { briefText, estimate } from "@/lib/quote/estimate"
import { emptyWork, statusOf, type QuoteRow, type QuoteWork, type StatusId } from "@/lib/quote/pipeline"
import type { Lang, QuoteState } from "@/lib/quote/types"
import { ConflictError, listKeys, readDoc, removeDocs, updateDoc, writeDoc } from "./store"

/* ════════════════════════════════════════════════════════════
   Quotes. Each one is written once and never edited:
     cotizaciones/<id>.json   what the client sent, complete
     trabajo/<id>.json        Daniel's notes, answers and history
     cotizaciones.json        the index the inbox reads
   ════════════════════════════════════════════════════════════ */

export interface QuoteRecord { v: 1; id: string; ref: string; lang: Lang; createdAt: string; state: QuoteState; brief: string }
interface Index { v: 1; syncedAt: string; items: QuoteRow[] }

const INDEX = "cotizaciones.json"
const recordKey = (id: string) => `cotizaciones/${id}.json`
const workKey = (id: string) => `trabajo/${id}.json`
const emptyIndex = (): Index => ({ v: 1, syncedAt: new Date().toISOString(), items: [] })

/** Daily ceiling: protects the free monthly quota from a flood. Past it, the form falls back to email. */
const DAILY_CAP = 25
const DAY = 864e5
/** How old the index may be before opening the inbox checks it against the stored quotes. */
const RESYNC = 3 * 36e5
export class DailyCapError extends Error {}

export const validId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)

function purposeOf(s: QuoteState): string {
  const own = s.pitch.trim() || s.audience.trim()
  if (own) return own.length > 160 ? `${own.slice(0, 160).trimEnd()}…` : own
  const goals = s.goals.map((g) => findOpt(GOALS, g)?.label.es).filter(Boolean)
  return goals.join(", ") || FEATURES.filter((f) => s.features.includes(f.id)).slice(0, 3).map((f) => f.label.es).join(", ")
}

function rowOf(r: QuoteRecord, items: QuoteRow[]): QuoteRow {
  const e = estimate(r.state)!
  return {
    id: r.id, ref: r.ref, createdAt: r.createdAt, lang: r.lang,
    name: r.state.contact.name, company: r.state.contact.company, email: r.state.contact.email,
    type: r.state.type!, purpose: purposeOf(r.state), score: analyze(r.state, e).readiness.score,
    weeks: e.weeks, deadlineRisk: e.deadlineRisk, status: "nueva",
    version: 1 + items.filter((x) => x.ref === r.ref && x.id !== r.id).length,
  }
}

const place = (d: Index, r: QuoteRecord): Index | null =>
  d.items.some((x) => x.id === r.id) ? null : { ...d, items: [rowOf(r, d.items), ...d.items] }

let fullUntil = 0

export async function saveQuote(input: { id: string; ref: string; lang: Lang; state: QuoteState }): Promise<void> {
  if (Date.now() < fullUntil) throw new DailyCapError()
  const index = await readDoc<Index>(INDEX)
  if ((index?.data.items ?? []).filter((x) => Date.now() - Date.parse(x.createdAt) < DAY).length >= DAILY_CAP) {
    fullUntil = Date.now() + 30 * 60_000
    throw new DailyCapError()
  }
  const record: QuoteRecord = {
    v: 1, ...input, createdAt: new Date().toISOString(),
    brief: briefText(input.state, estimate(input.state), input.lang, input.ref),
  }
  try { await writeDoc(recordKey(input.id), record, null) } catch (e) {
    if (e instanceof ConflictError) return // a retry of something already saved
    throw e
  }
  // The record is safe from here on. Try the index twice; after that, the inbox repairs it with syncIndex()
  const addRow = () => updateDoc<Index>(INDEX, emptyIndex, (d) => place(d, record))
  await addRow().catch(addRow).catch((e) => console.error("quote index:", e))
}

/** Puts back anything missing from the index and drops rows whose record is gone. */
export async function syncIndex(): Promise<Index> {
  const ids = (await listKeys("cotizaciones")).map((k) => k.replace(/^cotizaciones\/|\.json$/g, "")).filter(validId)
  const known = new Set((await readDoc<Index>(INDEX))?.data.items.map((x) => x.id) ?? [])
  const missing = (await Promise.all(ids.filter((id) => !known.has(id)).map((id) => readDoc<QuoteRecord>(recordKey(id)))))
    .flatMap((d) => (d ? [d.data] : []))
  return updateDoc<Index>(INDEX, emptyIndex, (d) => {
    // rows added while this ran are newer than the listing: keep them
    const items = d.items.filter((x) => ids.includes(x.id) || Date.now() - Date.parse(x.createdAt) < 120_000)
    missing.forEach((r) => { if (!items.some((x) => x.id === r.id)) items.push(rowOf(r, items)) })
    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return { v: 1, syncedAt: new Date().toISOString(), items }
  })
}

export async function listQuotes(): Promise<QuoteRow[]> {
  const doc = await readDoc<Index>(INDEX)
  if (doc && Date.now() - Date.parse(doc.data.syncedAt) < RESYNC) return doc.data.items
  return (await syncIndex()).items
}

export async function getQuote(id: string): Promise<{ record: QuoteRecord; work: QuoteWork; row: QuoteRow } | null> {
  if (!validId(id)) return null
  const [rec, work, index] = await Promise.all([readDoc<QuoteRecord>(recordKey(id)), readDoc<QuoteWork>(workKey(id)), readDoc<Index>(INDEX)])
  if (!rec) return null
  return {
    record: rec.data,
    work: { ...emptyWork(), ...work?.data },
    row: index?.data.items.find((x) => x.id === id) ?? rowOf(rec.data, []),
  }
}

export async function setStatus(id: string, status: StatusId): Promise<void> {
  if (!validId(id) || statusOf(status).id !== status) throw new Error("bad input")
  await updateDoc<Index>(INDEX, emptyIndex, (d) => {
    const cur = d.items.find((x) => x.id === id)
    if (!cur || cur.status === status) return null
    return { ...d, items: d.items.map((x) => (x.id === id ? { ...x, status } : x)) }
  })
  await updateDoc<QuoteWork>(workKey(id), emptyWork, (w) =>
    w.history.at(-1)?.status === status ? null : { ...w, history: [...w.history, { at: new Date().toISOString(), status }].slice(-60) })
}

/** Opening a new quote marks it as reviewed, in one write. */
export async function markSeen(id: string): Promise<void> {
  if (!validId(id)) return
  await updateDoc<Index>(INDEX, emptyIndex, (d) =>
    d.items.some((x) => x.id === id && x.status === "nueva")
      ? { ...d, items: d.items.map((x) => (x.id === id ? { ...x, status: "revisada" as const } : x)) } : null)
}

export async function saveWork(id: string, notes: string, answers: Record<string, string>): Promise<string> {
  if (!validId(id)) throw new Error("bad input")
  const at = new Date().toISOString()
  const clean = Object.fromEntries(
    Object.entries(answers).slice(0, 80).map(([k, v]) => [String(k).slice(0, 400), String(v).trim().slice(0, 4000)] as const).filter(([, v]) => v),
  )
  await updateDoc<QuoteWork>(workKey(id), emptyWork, (w) => ({ ...w, notes: notes.slice(0, 20000), answers: clean, updatedAt: at }))
  return at
}

export async function deleteQuote(id: string): Promise<void> {
  if (!validId(id)) throw new Error("bad input")
  await removeDocs([recordKey(id), workKey(id)])
  await updateDoc<Index>(INDEX, emptyIndex, (d) => ({ ...d, items: d.items.filter((x) => x.id !== id) }))
}
