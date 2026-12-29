import "server-only"
import { headers } from "next/headers"

/** In-memory sliding window. Per server instance: a brake, not the only defence. */
const hits = ((globalThis as unknown as { __deHits?: Map<string, number[]> }).__deHits ??= new Map())

const recent = (key: string, ms: number) => (hits.get(key) ?? []).filter((t: number) => Date.now() - t < ms)

export const isLimited = (key: string, max: number, ms: number) => recent(key, ms).length >= max

export function hit(key: string, ms: number) {
  if (hits.size > 5000) hits.clear()
  hits.set(key, [...recent(key, ms), Date.now()])
}

export const clearHits = (key: string) => hits.delete(key)

export async function clientIp(): Promise<string> {
  const h = await headers()
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "local"
}
