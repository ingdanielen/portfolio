"use client"

import { useEffect, useState } from "react"
import { settingsAction } from "@/app/admin/actions"
import { AVAILABILITY, QUOTE_CLOSED, REPLY_HOURS, availabilityLabel, type SiteSettings } from "@/lib/settings"
import type { L } from "@/lib/quote/types"

type Key = keyof SiteSettings

export function SiteForm({ initial, base, projects }: { initial: SiteSettings; base: { tagline: L; description: L }; projects: { id: string; title: string }[] }) {
  const [v, setV] = useState(initial)
  const [kept, setKept] = useState(initial)
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle")
  const [error, setError] = useState("")
  const [bad, setBad] = useState<Record<string, string>>({})
  const dirty = JSON.stringify(v) !== JSON.stringify(kept)
  const set = <K extends Key>(k: K, x: SiteSettings[K]) => { setV((p) => ({ ...p, [k]: x })); setBad((b) => ({ ...b, [k]: "" })) }

  useEffect(() => {
    if (!dirty) return
    const stay = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", stay)
    return () => window.removeEventListener("beforeunload", stay)
  }, [dirty])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setState("saving"); setError(""); setBad({})
    const r = await settingsAction(v).catch(() => ({ ok: false as const, error: "Sin conexión. Inténtalo otra vez.", fields: undefined }))
    if (r.ok) { setKept(v); setState("saved"); return }
    setState("idle"); setError(r.error); setBad(r.fields ?? {})
    const first = Object.keys(r.fields ?? {})[0]
    if (first) document.getElementById(`s-${first}`)?.focus()
  }

  // plain functions, not components: a component defined here would remount and lose focus on every key
  const line = (k: "email" | "phone" | "whatsapp" | "location" | "linkedin" | "github" | "instagram", label: string, hint?: string, type = "text") => (
    <div className="ad-f" key={k}>
      <label htmlFor={`s-${k}`}>{label}</label>
      <input id={`s-${k}`} type={type} value={v[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={!!bad[k]} aria-describedby={`h-${k}`} />
      <small id={`h-${k}`} className={bad[k] ? "ad-error" : ""}>{bad[k] || hint}</small>
    </div>
  )
  const pair = (k: "availabilityText" | "tagline" | "description" | "quoteClosedText", label: string, def: L, max: number, rows = 0) => (
    <fieldset className="ad-pair" key={k}>
      <legend>{label}</legend>
      {(["es", "en"] as const).map((lang) => {
        const p = { id: `s-${k}-${lang}`, value: v[k][lang], maxLength: max, placeholder: def[lang], onChange: (e: { target: { value: string } }) => set(k, { ...v[k], [lang]: e.target.value }) }
        return <div className="ad-f" key={lang}><label htmlFor={p.id}>{lang === "es" ? "Español" : "Inglés"}</label>{rows ? <textarea rows={rows} {...p} /> : <input {...p} />}</div>
      })}
    </fieldset>
  )

  return (
    <form onSubmit={save} className="ad-form" noValidate>
      <section className="ad-block">
        <div className="ad-block-h"><h2>Disponibilidad</h2><p>Es la etiqueta de la portada. También ajusta el texto de contacto y lo que leen los buscadores.</p></div>
        <div>
          <div className="ad-choice" role="radiogroup" aria-label="Disponibilidad">
            {AVAILABILITY.map((a) => (
              <label key={a.id} data-av={a.id}><input type="radio" name="av" checked={v.availability === a.id} onChange={() => set("availability", a.id)} /><i /><span><b>{a.label.es}</b><small>{a.hint}</small></span></label>
            ))}
          </div>
          {pair("availabilityText", "Texto propio (opcional)", AVAILABILITY.find((a) => a.id === v.availability)!.label, 40)}
          <p className="ad-preview">Así se ve: <span className="hero-status mono" data-av={v.availability}><i />{availabilityLabel(v, "es")}</span></p>
        </div>
      </section>

      <section className="ad-block">
        <div className="ad-block-h"><h2>Textos de portada</h2><p>Si dejas un campo vacío se usa el texto original, que ves en gris.</p></div>
        <div>{pair("tagline", "Frase principal", base.tagline, 110, 2)}{pair("description", "Descripción", base.description, 320, 5)}</div>
      </section>

      <section className="ad-block">
        <div className="ad-block-h"><h2>Contacto y redes</h2><p>Lo que dejes vacío no aparece en el sitio.</p></div>
        <div className="ad-grid2">
          {line("email", "Correo", "Aquí llegan los mensajes de quien copia tu correo.", "email")}
          {line("location", "Ubicación")}
          {line("whatsapp", "WhatsApp", "Abre un chat contigo.", "tel")}
          {line("phone", "Teléfono", "Solo si quieres recibir llamadas.", "tel")}
          {line("linkedin", "LinkedIn", undefined, "url")}
          {line("github", "GitHub", undefined, "url")}
          {line("instagram", "Instagram", undefined, "url")}
        </div>
      </section>

      <section className="ad-block">
        <div className="ad-block-h"><h2>Cotizador</h2><p>Ponlo en pausa cuando no puedas recibir proyectos.</p></div>
        <div>
          <label className="ad-switch"><input type="checkbox" role="switch" checked={v.quoteOpen} onChange={(e) => set("quoteOpen", e.target.checked)} /><i /><span><b>{v.quoteOpen ? "Recibiendo cotizaciones" : "En pausa"}</b><small>{v.quoteOpen ? "Cualquiera puede enviarte un brief." : "La página muestra tu mensaje y tu correo."}</small></span></label>
          {!v.quoteOpen && pair("quoteClosedText", "Mensaje mientras está en pausa", QUOTE_CLOSED, 240, 3)}
          <div className="ad-f short">
            <label htmlFor="s-reply">Prometes responder en menos de</label>
            <select id="s-reply" value={v.replyHours} onChange={(e) => set("replyHours", Number(e.target.value))}>{REPLY_HOURS.map((h) => <option key={h} value={h}>{h} horas hábiles</option>)}</select>
          </div>
        </div>
      </section>

      <section className="ad-block">
        <div className="ad-block-h"><h2>Proyectos visibles</h2><p>Desmarca los que no quieras mostrar por ahora. No se borra nada.</p></div>
        <ul className="ad-checks">
          {projects.map((p) => {
            const on = !v.hiddenProjects.includes(p.id)
            return <li key={p.id}><label><input type="checkbox" checked={on} onChange={() => set("hiddenProjects", on ? [...v.hiddenProjects, p.id] : v.hiddenProjects.filter((x) => x !== p.id))} />{p.title}</label></li>
          })}
        </ul>
      </section>

      <div className="ad-save page" data-on={dirty || error || state !== "idle" ? "" : undefined}>
        <p role="status">{error ? <span className="ad-error">{error}</span> : dirty ? "Tienes cambios sin publicar" : state === "saved" ? "Publicado. Ya se ve en el sitio." : ""}</p>
        {dirty && <button type="button" className="ad-btn" onClick={() => { setV(kept); setBad({}); setError("") }}>Descartar</button>}
        {(dirty || state === "saving") && <button className="ad-btn main" disabled={state === "saving"}>{state === "saving" ? "Publicando…" : "Publicar cambios"}</button>}
      </div>
    </form>
  )
}
