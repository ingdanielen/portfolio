"use client"

import { useActionState, useState } from "react"
import { closeAllAction, passwordAction } from "@/app/admin/actions"
import { Password, Submit } from "./bits"

export function PasswordForm() {
  const [r, action] = useActionState(passwordAction, null)
  return (
    <form action={action} className="pn-narrow">
      <input type="text" name="username" autoComplete="username" value="Daniel Ricardo" readOnly hidden />
      <Password name="current" label="Contraseña actual" />
      <Password name="next" label="Contraseña nueva" fresh hint="Mínimo 10 caracteres." />
      <Password name="again" label="Repite la nueva" fresh />
      {r && <p className={r.ok ? "pn-ok" : "pn-error"} role="status">{r.ok ? "Contraseña cambiada. Las demás sesiones se cerraron." : r.error}</p>}
      <Submit busy="Cambiando…">Cambiar contraseña</Submit>
    </form>
  )
}

export function CloseAll() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle")
  return (
    <div className="pn-narrow">
      <button type="button" className="pn-btn" disabled={state === "busy"} onClick={async () => {
        setState("busy")
        setState((await closeAllAction().catch(() => ({ ok: false }))).ok ? "done" : "error")
      }}>{state === "busy" ? "Cerrando…" : "Cerrar las demás sesiones"}</button>
      <p role="status" className={state === "error" ? "pn-error" : "pn-ok"}>{state === "done" ? "Listo. Solo queda abierta esta." : state === "error" ? "No se pudo. Inténtalo otra vez." : ""}</p>
    </div>
  )
}
