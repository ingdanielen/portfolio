"use client"

import { useActionState, useEffect, useState } from "react"
import { activateAction, loginAction } from "@/app/admin/actions"
import { Password, Submit } from "./bits"

export function LoginForm({ to }: { to: string }) {
  const [error, action] = useActionState(loginAction, null)
  return (
    <form action={action} className="ad-gate-form">
      {/* lets password managers label the entry */}
      <input type="text" name="username" autoComplete="username" value="Daniel Ricardo" readOnly hidden />
      <input type="hidden" name="ir" value={to} />
      <Password name="password" label="Contraseña" autoFocus />
      {error && <p className="ad-error" role="alert">{error}</p>}
      <Submit busy="Entrando…">Entrar</Submit>
    </form>
  )
}

export function ActivateForm() {
  const [error, action] = useActionState(activateAction, null)
  const [key, setKey] = useState("")
  const [linked, setLinked] = useState(true)
  useEffect(() => {
    // The key travels after "#", which browsers never send to a server
    const k = window.location.hash.slice(1)
    setKey(k); setLinked(!!k)
    if (k) window.history.replaceState(null, "", window.location.pathname)
  }, [])
  return (
    <form action={action} className="ad-gate-form">
      <input type="text" name="username" autoComplete="username" value="Daniel Ricardo" readOnly hidden />
      {linked ? <input type="hidden" name="key" value={key} /> : (
        <div className="ad-f">
          <label htmlFor="key">Clave de activación</label>
          <input id="key" name="key" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" required />
          <small>Es lo que va después de # en el enlace del archivo acceso-admin.local.txt.</small>
        </div>
      )}
      <Password name="password" label="Tu contraseña nueva" fresh autoFocus hint="Mínimo 10 caracteres. Una frase corta funciona muy bien." />
      <Password name="again" label="Repítela" fresh />
      {error && <p className="ad-error" role="alert">{error}</p>}
      <Submit busy="Activando…">Activar y entrar</Submit>
    </form>
  )
}
