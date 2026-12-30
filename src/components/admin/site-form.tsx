"use client"

import { useCallback, useEffect, useState, type ReactNode } from "react"
import { Eye } from "lucide-react"
import { settingsAction } from "@/app/admin/actions"
import { AVAILABILITY, QUOTE_CLOSED, REPLY_HOURS, type SiteSettings } from "@/lib/settings"
import type { L } from "@/lib/quote/types"
import { opt } from "@/lib/opt"
import { LivePreview, type Spot } from "./live-preview"
import { Headline } from "./stage"

type Key = keyof SiteSettings

const HERO: Spot = { path: "/", at: "#home", label: "Portada" }
const SPOTS = {
  disponibilidad: HERO, portada: HERO,
  contacto: { path: "/", at: ".ct-info", label: "Contacto" },
  cotizador: { path: "/cotizar", at: "body", label: "Cotizador" },
  proyectos: { path: "/", at: "#projects", label: "Proyectos" },
} satisfies Record<string, Spot>
type Part = keyof typeof SPOTS

/** Left, what can be changed. Right, the real portfolio showing it before it is published. */
export function SiteForm({ initial, base, projects, children }: { initial: SiteSettings; base: { tagline: L; description: L }; projects: { id: string; title: string }[]; children?: ReactNode }) {
  const [v, setV] = useState(initial)
  const [kept, setKept] = useState(initial)
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle")
  const [error, setError] = useState("")
  const [bad, setBad] = useState<Record<string, string>>({})
  const [spot, setSpot] = useState<Spot & { jump: number }>({ ...HERO, jump: 0 })
  const [lang, setLang] = useState<"es" | "en">("es")
  const [open, setOpen] = useState(false)
  const dirty = JSON.stringify(v) !== JSON.stringify(kept)
  const set = <K extends Key>(k: K, x: SiteSettings[K]) => { setV((p) => ({ ...p, [k]: x })); setBad((b) => ({ ...b, [k]: "" })) }

  // Touching a part of the form takes the preview to that part of the site
  const look = useCallback((part: Part) => setSpot((p) => (p.label === SPOTS[part].label ? p : { ...SPOTS[part], jump: p.jump + 1 })), [])
  const at = (part: Part) => ({ id: part, className: "pn-block", "data-seen": spot.label === SPOTS[part].label ? "" : undefined, onFocusCapture: () => look(part), onPointerDown: () => look(part) })

  useEffect(() => {
    const id = window.location.hash.slice(1)
    const el = id && document.getElementById(id)
    if (el instanceof HTMLDetailsElement) { el.open = true; el.scrollIntoView() }
    if (id in SPOTS) look(id as Part)
  }, [look])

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
    <div className="pn-f" key={k}>
      <label htmlFor={`s-${k}`}>{label}</label>
      <input id={`s-${k}`} type={type} value={v[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={!!bad[k]} aria-describedby={`h-${k}`} />
      <small id={`h-${k}`} className={bad[k] ? "pn-error" : ""}>{bad[k] || hint}</small>
    </div>
  )
  const pair = (k: "availabilityText" | "tagline" | "description" | "quoteClosedText", label: string, def: L, max: number, rows = 0) => (
    <fieldset className="pn-pair" key={k}>
      <legend>{label}</legend>
      {(["es", "en"] as const).map((lang) => {
        const p = { id: `s-${k}-${lang}`, value: v[k][lang], maxLength: max, placeholder: def[lang], onFocus: () => setLang(lang), onChange: (e: { target: { value: string } }) => set(k, { ...v[k], [lang]: e.target.value }) }
        return <div className="pn-f" key={lang}><label htmlFor={p.id}>{lang === "es" ? "Español" : "Inglés"}</label>{rows ? <textarea rows={rows} {...p} /> : <input {...p} />}</div>
      })}
    </fieldset>
  )

  return (
    <div className="pn-set">
      <div className="pn-set-l">
        <Headline lines={["Ajusta", "tu sitio"]} wide />
        <p className="pn-stage-p">Lo que cambies se ve al instante en la vista previa. Nadie más lo ve hasta que lo publiques.</p>

        <button type="button" className="pn-btn pn-see" onClick={() => setOpen(true)}><Eye size={16} />Ver cómo queda</button>

        <form id="site" onSubmit={save} noValidate>
          <section {...at("disponibilidad")}>
            <h2>Disponibilidad</h2><p>La etiqueta de tu portada. También ajusta el texto de contacto y lo que leen los buscadores.</p>
            <div className="pn-choice" role="radiogroup" aria-label="Disponibilidad">
              {AVAILABILITY.map((a) => (
                <label key={a.id} data-av={a.id}><input type="radio" name="av" checked={v.availability === a.id} onChange={() => set("availability", a.id)} /><i /><b>{a.label.es}</b></label>
              ))}
            </div>
            {pair("availabilityText", "Con tus palabras (opcional)", AVAILABILITY.find((a) => a.id === v.availability)!.label, 40)}
          </section>

          <section {...at("portada")}>
            <h2>Portada</h2><p>Si dejas un campo vacío se usa el texto original, que ves en gris.</p>
            {pair("tagline", "Frase principal", base.tagline, 110, 2)}{pair("description", "Descripción", base.description, 320, 5)}
          </section>

          <section {...at("contacto")}>
            <h2>Contacto y redes</h2><p>Lo que dejes vacío no aparece en el sitio.</p>
            <div className="pn-grid2">
              {line("whatsapp", "WhatsApp", "Abre un chat contigo.", "tel")}
              {line("phone", "Teléfono", "Solo si quieres recibir llamadas.", "tel")}
              {line("email", "Correo", "Aquí llegan los mensajes de quien copia tu correo.", "email")}
              {line("location", "Ubicación")}
              {line("linkedin", "LinkedIn", undefined, "url")}
              {line("github", "GitHub", undefined, "url")}
              {line("instagram", "Instagram", undefined, "url")}
            </div>
          </section>

          <section {...at("cotizador")}>
            <h2>Cotizador</h2><p>Ponlo en pausa cuando no puedas recibir proyectos.</p>
            <label className="pn-switch"><input type="checkbox" role="switch" checked={v.quoteOpen} onChange={(e) => set("quoteOpen", e.target.checked)} /><i /><span><b>{v.quoteOpen ? "Recibiendo cotizaciones" : "En pausa"}</b><small>{v.quoteOpen ? "Cualquiera puede enviarte un brief." : "La página muestra tu mensaje y tu correo."}</small></span></label>
            {!v.quoteOpen && pair("quoteClosedText", "Mensaje mientras está en pausa", QUOTE_CLOSED, 240, 3)}
            <fieldset className="pn-hours"><legend>Prometes responder en menos de</legend>
              {REPLY_HOURS.map((h) => <label key={h}><input type="radio" name="hours" checked={v.replyHours === h} onChange={() => set("replyHours", h)} /><b className="disp num">{h}</b><small>horas hábiles</small></label>)}
            </fieldset>
          </section>

          <section {...at("proyectos")}>
            <h2>Proyectos</h2><p>Toca uno para mostrarlo u ocultarlo. No se borra nada.</p>
            <ul className="pn-shots">
              {projects.map((p) => {
                const on = !v.hiddenProjects.includes(p.id)
                return <li key={p.id}><label><input type="checkbox" checked={on} onChange={() => set("hiddenProjects", on ? [...v.hiddenProjects, p.id] : v.hiddenProjects.filter((x) => x !== p.id))} /><img src={opt(p.id, "sm")} alt="" loading="lazy" /><span className="mono">{on ? "Visible" : "Oculto"}</span><b>{p.title}</b></label></li>
              })}
            </ul>
          </section>
        </form>

        {children}

        <div className="pn-save page" data-on={dirty || error || state !== "idle" ? "" : undefined}>
          <p role="status">{error ? <span className="pn-error">{error}</span> : dirty ? "Tienes cambios sin publicar" : state === "saved" ? "Publicado. Ya se ve en el sitio." : ""}</p>
          {dirty && <button type="button" className="pn-btn" onClick={() => { setV(kept); setBad({}); setError("") }}>Descartar</button>}
          {(dirty || state === "saving") && <button form="site" className="pn-btn main" disabled={state === "saving"}>{state === "saving" ? "Publicando" : "Publicar"}</button>}
        </div>
      </div>

      <LivePreview settings={v} spot={spot} lang={lang} onLang={setLang} open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
