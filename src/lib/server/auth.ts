import "server-only"
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { SETUP_KEY_HASH } from "./setup-key"
import { clearHits, clientIp, hit, isLimited } from "./limit"
import { readDoc, storageMode, writeDoc, type Doc } from "./store"

/* ════════════════════════════════════════════════════════════
   Single-owner access. The password is chosen by Daniel on the
   activation page and only its scrypt hash is stored. Sessions are
   signed cookies; changing the password signs a new secret, which
   closes every other session.
   ════════════════════════════════════════════════════════════ */

interface AuthDoc { v: 1; salt: string; hash: string; secret: string; setup: string; changedAt: string }

const KEY = "admin/acceso.json"
const COOKIE = "de_admin"
const DAYS = 30
const WINDOW = 15 * 60_000
export const MIN_PASSWORD = 10

/* On globalThis because Next bundles pages and actions apart: a plain module variable would exist twice
   and the page after signing in would read the old one. "Not activated" is never kept. */
const mem = globalThis as unknown as { __deAuth?: { doc: Doc<AuthDoc>; at: number } }

async function loadAuth(fresh = false): Promise<Doc<AuthDoc> | null> {
  if (!fresh && mem.__deAuth && Date.now() - mem.__deAuth.at < 60_000) return mem.__deAuth.doc
  const doc = await readDoc<AuthDoc>(KEY)
  mem.__deAuth = doc ? { doc, at: Date.now() } : undefined
  return doc
}

const derive = (password: string, salt: string) =>
  new Promise<Buffer>((ok, no) => scrypt(password.normalize("NFKC"), salt, 64, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))))

const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b)
const sign = (secret: string, body: string) => createHmac("sha256", secret).update(body).digest("base64url")

export type AccessState = "no-storage" | "inactive" | "ready"

/** What the login screen has to show. */
export async function accessState(): Promise<AccessState> {
  if (storageMode() === "none") return "no-storage"
  return (await loadAuth()) ? "ready" : "inactive"
}

export async function getSession(): Promise<boolean> {
  const raw = (await cookies()).get(COOKIE)?.value
  if (!raw || storageMode() === "none") return false
  const [exp, nonce, sig] = raw.split(".")
  if (!exp || !nonce || !sig || !(Number(exp) > Date.now())) return false
  const valid = (d: Doc<AuthDoc> | null) => !!d && same(Buffer.from(sig), Buffer.from(sign(d.data.secret, `${exp}.${nonce}`)))
  if (valid(await loadAuth())) return true
  // Another server instance may still hold the previous secret: look again, but not on every forged cookie
  return !!mem.__deAuth && Date.now() - mem.__deAuth.at > 3_000 && valid(await loadAuth(true))
}

/** Every private page and action starts here. */
export async function requireAdmin(back?: string): Promise<void> {
  if (!(await getSession())) redirect(back ? `/admin?ir=${encodeURIComponent(back)}` : "/admin")
}

async function openSession(secret: string) {
  const body = `${Date.now() + DAYS * 864e5}.${randomBytes(12).toString("base64url")}`
  ;(await cookies()).set(COOKIE, `${body}.${sign(secret, body)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && storageMode() !== "local", path: "/admin", maxAge: DAYS * 86400,
  })
}

export async function closeSession() {
  ;(await cookies()).set(COOKIE, "", { path: "/admin", maxAge: 0 })
}

async function savePassword(password: string, prev: Doc<AuthDoc> | null) {
  const salt = randomBytes(16).toString("base64url")
  const doc: AuthDoc = {
    v: 1, salt, hash: (await derive(password, salt)).toString("base64url"),
    secret: randomBytes(32).toString("base64url"), setup: SETUP_KEY_HASH, changedAt: new Date().toISOString(),
  }
  await writeDoc(KEY, doc, prev ? prev.etag : null)
  mem.__deAuth = undefined
  await openSession(doc.secret)
}

const weak = (p: string) =>
  p.length < MIN_PASSWORD ? `Usa al menos ${MIN_PASSWORD} caracteres.` : new Set(p).size < 5 ? "Es demasiado repetitiva. Mezcla más caracteres." : null

/** Returns an error message, or null when the visitor is now inside. */
export async function login(password: string): Promise<string | null> {
  const ip = await clientIp()
  if (isLimited(`login:${ip}`, 5, WINDOW) || isLimited("login:*", 40, WINDOW)) return "Demasiados intentos. Espera 15 minutos y vuelve a probar."
  const auth = await loadAuth(true)
  if (!auth) return "El panel todavía no está activado."
  const ok = password.length <= 200 && same(await derive(password, auth.data.salt), Buffer.from(auth.data.hash, "base64url"))
  if (!ok) {
    hit(`login:${ip}`, WINDOW); hit("login:*", WINDOW)
    return "La contraseña no coincide."
  }
  clearHits(`login:${ip}`)
  await openSession(auth.data.secret)
  return null
}

/** First activation, or a reset after a new key was published with the site. */
export async function activate(key: string, password: string): Promise<string | null> {
  const ip = await clientIp()
  if (isLimited(`setup:${ip}`, 8, WINDOW)) return "Demasiados intentos. Espera 15 minutos y vuelve a probar."
  hit(`setup:${ip}`, WINDOW)
  if (storageMode() === "none") return "Falta conectar el almacenamiento en Vercel."
  if (!SETUP_KEY_HASH || !same(createHash("sha256").update(key.trim()).digest(), Buffer.from(SETUP_KEY_HASH, "hex")))
    return "La clave de activación no es válida. Abre el enlace completo del archivo de acceso."
  const prev = await loadAuth(true)
  if (prev && prev.data.setup === SETUP_KEY_HASH) return "Esta clave ya se usó. Entra con tu contraseña."
  const bad = weak(password)
  if (bad) return bad
  await savePassword(password, prev)
  return null
}

export async function changePassword(current: string, next: string): Promise<string | null> {
  const err = await login(current)
  if (err) return err === "La contraseña no coincide." ? "La contraseña actual no coincide." : err
  const bad = weak(next)
  if (bad) return bad
  await savePassword(next, await loadAuth(true))
  return null
}

export async function closeAllSessions() {
  const auth = await loadAuth(true)
  if (!auth) return
  const secret = randomBytes(32).toString("base64url")
  await writeDoc(KEY, { ...auth.data, secret }, auth.etag)
  mem.__deAuth = undefined
  await openSession(secret)
}

export const passwordChangedAt = async () => (await loadAuth())?.data.changedAt ?? null
