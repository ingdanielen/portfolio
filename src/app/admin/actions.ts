"use server"

import { revalidatePath, revalidateTag } from "next/cache"
import { redirect } from "next/navigation"
import type { StatusId } from "@/lib/quote/pipeline"
import { cleanSettings } from "@/lib/settings"
import { activate, changePassword, closeAllSessions, closeSession, getSession, login } from "@/lib/server/auth"
import { deleteQuote, markSeen, saveWork, setStatus, syncIndex } from "@/lib/server/quotes"
import { saveSettings } from "@/lib/server/settings"

/* Every private action checks the session itself: an action is a public endpoint. */

type Result = { ok: true; at?: string } | { ok: false; error: string; fields?: Record<string, string> }

const EXPIRED = "Tu sesión terminó. Entra de nuevo en otra pestaña y vuelve a guardar: lo que escribiste sigue aquí."
const FAILED = "No se pudo guardar. Lo que escribiste sigue aquí; inténtalo otra vez."

async function guarded(work: () => Promise<Result | void>): Promise<Result> {
  if (!(await getSession())) return { ok: false, error: EXPIRED }
  try { return (await work()) ?? { ok: true } } catch (e) {
    console.error("admin:", e)
    return { ok: false, error: FAILED }
  }
}

/** Only paths inside the panel: a link can't send Daniel somewhere else after signing in. */
const inside = (to: unknown) => (typeof to === "string" && /^\/admin(\/[\w-]+)*$/.test(to) ? to : "/admin")

export async function loginAction(_: string | null, form: FormData): Promise<string | null> {
  let error: string | null
  try { error = await login(String(form.get("password") ?? "")) } catch (e) {
    console.error("login:", e)
    return "No se pudo comprobar la contraseña. Inténtalo en un momento."
  }
  if (error) return error
  redirect(inside(form.get("ir")))
}

export async function activateAction(_: string | null, form: FormData): Promise<string | null> {
  const password = String(form.get("password") ?? "")
  if (password !== String(form.get("again") ?? "")) return "Las dos contraseñas no son iguales."
  let error: string | null
  try { error = await activate(String(form.get("key") ?? ""), password) } catch (e) {
    console.error("activate:", e)
    return "No se pudo activar el panel. Inténtalo en un momento."
  }
  if (error) return error
  redirect("/admin")
}

export async function logoutAction() {
  await closeSession()
  redirect("/admin")
}

export async function passwordAction(_: Result | null, form: FormData): Promise<Result> {
  const next = String(form.get("next") ?? "")
  if (next !== String(form.get("again") ?? "")) return { ok: false, error: "Las dos contraseñas nuevas no son iguales." }
  return guarded(async () => {
    const error = await changePassword(String(form.get("current") ?? ""), next)
    return error ? { ok: false, error } : { ok: true }
  })
}

export const closeAllAction = async () => guarded(closeAllSessions)

export async function statusAction(id: string, status: StatusId) {
  const r = await guarded(() => setStatus(id, status))
  if (r.ok) revalidatePath("/admin", "layout")
  return r
}

export async function seenAction(id: string) {
  const r = await guarded(() => markSeen(id))
  if (r.ok) revalidatePath("/admin", "layout")
}

export const workAction = async (id: string, notes: string, answers: Record<string, string>) =>
  guarded(async () => ({ ok: true, at: await saveWork(id, String(notes ?? ""), answers ?? {}) }))

export async function deleteAction(id: string): Promise<Result> {
  const r = await guarded(() => deleteQuote(id))
  if (!r.ok) return { ok: false, error: r.error === EXPIRED ? EXPIRED : "No se pudo eliminar. Inténtalo otra vez." }
  redirect("/admin")
}

export async function syncAction() {
  const r = await guarded(async () => { await syncIndex() })
  if (r.ok) revalidatePath("/admin")
  return r
}

export async function settingsAction(raw: unknown): Promise<Result> {
  return guarded(async () => {
    const { settings, errors } = cleanSettings(raw)
    if (Object.keys(errors).length) return { ok: false, error: "Hay datos por corregir.", fields: errors }
    await saveSettings(settings)
    revalidateTag("site-settings")
    revalidatePath("/", "layout")
  })
}
