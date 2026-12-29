import { NextResponse, type NextRequest } from "next/server"
import { cleanQuote } from "@/lib/quote/clean"
import { clientIp, hit, isLimited } from "@/lib/server/limit"
import { DailyCapError, saveQuote, validId } from "@/lib/server/quotes"
import { getSettings } from "@/lib/server/settings"
import { NoStorageError } from "@/lib/server/store"

export const runtime = "nodejs"

const MAX = 96 * 1024
const HOUR = 3_600_000
const no = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status })

/** Public: stores a finished quote. Anything but ok makes the form send it by email instead. */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin")
  if (origin && origin.replace(/^https?:\/\//, "") !== req.headers.get("host")) return no("origin", 403)

  const ip = await clientIp()
  if (isLimited(`quote:${ip}`, 6, HOUR)) return no("limit", 429)

  if (Number(req.headers.get("content-length") ?? 0) > MAX) return no("size", 413)
  const raw = await req.text()
  if (raw.length > MAX) return no("size", 413)
  let body: Record<string, unknown>
  try { body = JSON.parse(raw) } catch { return no("format", 400) }
  if (!body || typeof body !== "object") return no("format", 400)

  // Honeypot: people never see this field. Bots get a normal-looking answer.
  if (body.web) return NextResponse.json({ ok: true })

  const state = cleanQuote(body.state)
  const id = typeof body.id === "string" ? body.id : ""
  const ref = typeof body.ref === "string" ? body.ref : ""
  if (!state || !validId(id) || !/^DE-\d{4}-[A-Z0-9]{1,6}$/.test(ref)) return no("data", 400)
  if (!(await getSettings()).quoteOpen) return no("closed", 403)

  hit(`quote:${ip}`, HOUR)
  try {
    await saveQuote({ id, ref, lang: body.lang === "en" ? "en" : "es", state })
    return NextResponse.json({ ok: true, id })
  } catch (e) {
    if (e instanceof NoStorageError) return no("storage", 503)
    if (e instanceof DailyCapError) return no("cap", 429)
    console.error("quote save:", e)
    return no("server", 500)
  }
}
