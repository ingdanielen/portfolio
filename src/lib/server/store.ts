import "server-only"
import { createHash } from "node:crypto"
import { promises as fs } from "node:fs"
import path from "node:path"
import { BlobPreconditionFailedError, del, get, list, put } from "@vercel/blob"

/* ════════════════════════════════════════════════════════════
   Private JSON storage. One small interface, two drivers:
   - Vercel Blob (private store) when the project has one connected
   - a local .data/ folder in development, so everything can be tried offline
   Free plan: ~2,000 writes+listings and ~10,000 reads a month, so callers
   keep an index and avoid listing.
   ════════════════════════════════════════════════════════════ */

export type StorageMode = "blob" | "local" | "none"
export interface Doc<T> { data: T; etag: string }
export class ConflictError extends Error { message = "the document kept changing while it was being saved" }
export class NoStorageError extends Error {}

export const isPreview = () => process.env.VERCEL_ENV === "preview"
/** Preview deployments get their own folder: testing a branch never touches real quotes. */
const PREFIX = isPreview() ? "preview/" : ""

export function storageMode(): StorageMode {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return "blob"
  if (!process.env.VERCEL && (process.env.NODE_ENV !== "production" || process.env.LOCAL_STORE === "1")) return "local"
  return "none"
}

const ROOT = path.join(process.cwd(), ".data")
const file = (key: string) => {
  const p = path.join(ROOT, key)
  if (!p.startsWith(ROOT + path.sep)) throw new Error("bad key")
  return p
}
const tag = (s: string) => createHash("sha1").update(s).digest("hex")

/** Files have no compare-and-swap, so local reads and writes of one key wait their turn (Blob does it itself with ifMatch).
    On globalThis because Next bundles pages, actions and routes separately. */
const queue = ((globalThis as { __deQueue?: Map<string, Promise<unknown>> }).__deQueue ??= new Map())
function inTurn<T>(key: string, job: () => Promise<T>): Promise<T> {
  const run = (queue.get(key) ?? Promise.resolve()).then(job, job)
  queue.set(key, run.catch(() => {}))
  return run
}

export async function readDoc<T>(key: string): Promise<Doc<T> | null> {
  const mode = storageMode()
  if (mode === "none") throw new NoStorageError()
  if (mode === "local") return inTurn(key, async () => {
    try {
      const raw = await fs.readFile(file(key), "utf8")
      return { data: JSON.parse(raw) as T, etag: tag(raw) }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null
      throw e
    }
  })
  // useCache: false reads from origin; the CDN copy can be a minute old after a write
  // Uncompressed on purpose: past ~1 KB the CDN compresses and weakens the ETag (W/"…"), and ifMatch only accepts the strong one
  const r = await get(PREFIX + key, { access: "private", useCache: false, headers: { "accept-encoding": "identity" } })
  if (!r || r.statusCode !== 200) return null
  return { data: JSON.parse(await new Response(r.stream).text()) as T, etag: r.blob.etag.replace(/^W\//, "") }
}

/** `etag: null` creates (fails if it exists); a string replaces only that exact version. */
export async function writeDoc(key: string, data: unknown, etag: string | null): Promise<void> {
  const mode = storageMode()
  if (mode === "none") throw new NoStorageError()
  const raw = JSON.stringify(data)
  if (mode === "local") return inTurn(key, async () => {
    const p = file(key)
    await fs.mkdir(path.dirname(p), { recursive: true })
    if (etag === null) {
      try { await fs.writeFile(p, raw, { flag: "wx" }) } catch (e) {
        if ((e as NodeJS.ErrnoException).code === "EEXIST") throw new ConflictError()
        throw e
      }
      return
    }
    const now = await fs.readFile(p, "utf8").catch(() => null)
    if (now === null || tag(now) !== etag) throw new ConflictError()
    await fs.writeFile(p, raw)
  })
  try {
    await put(PREFIX + key, raw, {
      access: "private",
      contentType: "application/json",
      cacheControlMaxAge: 60,
      ...(etag === null ? { allowOverwrite: false } : { allowOverwrite: true, ifMatch: etag }),
    })
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || /already exists/i.test((e as Error)?.message ?? "")) throw new ConflictError()
    throw e
  }
}

/** Read → change → write, retried when someone else wrote in between. */
export async function updateDoc<T>(key: string, empty: () => T, change: (d: T) => T | null): Promise<T> {
  for (let i = 0; ; i++) {
    const cur = await readDoc<T>(key)
    const next = change(cur ? cur.data : empty())
    if (next === null) return cur ? cur.data : empty()
    try {
      await writeDoc(key, next, cur ? cur.etag : null)
      return next
    } catch (e) {
      if (!(e instanceof ConflictError) || i >= 5) throw e
      await new Promise((r) => setTimeout(r, 60 * 2 ** i + Math.random() * 80))
    }
  }
}

export async function listKeys(prefix: string): Promise<string[]> {
  const mode = storageMode()
  if (mode === "none") throw new NoStorageError()
  if (mode === "local") {
    const names = await fs.readdir(file(prefix)).catch(() => [] as string[])
    return names.map((n) => `${prefix}/${n}`)
  }
  const out: string[] = []
  let cursor: string | undefined
  do {
    const r = await list({ prefix: `${PREFIX}${prefix}/`, cursor, limit: 1000 })
    out.push(...r.blobs.map((b) => b.pathname.slice(PREFIX.length)))
    cursor = r.hasMore ? r.cursor : undefined
  } while (cursor)
  return out
}

export async function removeDocs(keys: string[]): Promise<void> {
  const mode = storageMode()
  if (mode === "none") throw new NoStorageError()
  if (mode === "local") { await Promise.all(keys.map((k) => fs.rm(file(k), { force: true }))); return }
  await del(keys.map((k) => PREFIX + k))
}
