"use client"

import type { ReactNode } from "react"
import { Check, Play } from "lucide-react"
import type { ExplainerId, Lang, Option } from "@/lib/quote/types"

/* Small building blocks shared by every step. */

export function Question({ n, title, why, children, aside }: { n: string; title: string; why?: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="qz-q qz-anim">
      <header className="qz-qh">
        <span className="qz-qn mono">{n}</span>
        <div>
          <h3 className="qz-qt">{title}</h3>
          {why && <p className="qz-why">{why}</p>}
        </div>
        {aside}
      </header>
      {children}
    </section>
  )
}

export function ExplainBtn({ id, lang, onOpen, label }: { id: ExplainerId; lang: Lang; onOpen: (id: ExplainerId) => void; label?: string }) {
  return (
    <button type="button" className="qz-ex" onClick={(e) => { e.stopPropagation(); onOpen(id) }} data-cursor={lang === "es" ? "VER" : "WATCH"}>
      <Play size={11} />
      <span>{label ?? (lang === "es" ? "Ver explicación" : "Watch explainer")}</span>
    </button>
  )
}

interface ChoiceProps {
  options: Option[]
  value: string | null | undefined
  onChange: (id: string) => void
  lang: Lang
  onExplain?: (id: ExplainerId) => void
  cols?: 2 | 3 | 4
  name: string
  /** option id pre-filled from the client's own description */
  suggest?: string | null
  /** drawing shown on top of each card */
  viz?: (id: string) => ReactNode
}

export const Spark = ({ lang }: { lang: Lang }) => (
  <em className="qz-spark" title={lang === "es" ? "Detectado en tu descripción" : "Detected from your description"}>✦ {lang === "es" ? "Detectado" : "Detected"}</em>
)

/** Single choice as a radio group of cards. "Not sure" options get a dashed treatment. */
export function Choice({ options, value, onChange, lang, onExplain, cols = 2, name, suggest, viz }: ChoiceProps) {
  return (
    <div className={`qz-opts c${cols} ${viz ? "has-v" : ""}`} role="radiogroup" aria-label={name}>
      {options.map((o) => {
        const on = value === o.id
        return (
          <div key={o.id} className={`qz-opt ${on ? "on" : ""} ${o.unsure ? "unsure" : ""}`}>
            <button type="button" role="radio" aria-checked={on} className="qz-opt-b" onClick={() => onChange(o.id)}>
              {viz && <span className="qz-opt-v">{viz(o.id)}</span>}
              <span className="qz-tick">{on && <Check size={12} />}</span>
              <span className="qz-opt-l">{o.label[lang]}{suggest === o.id && on && <Spark lang={lang} />}</span>
              {o.hint && <span className="qz-opt-h">{o.hint[lang]}</span>}
            </button>
            {o.explainer && onExplain && <ExplainBtn id={o.explainer} lang={lang} onOpen={onExplain} label={lang === "es" ? "Ver" : "Watch"} />}
          </div>
        )
      })}
    </div>
  )
}

interface MultiProps {
  options: Option[]
  value: string[]
  onChange: (v: string[]) => void
  lang: Lang
  max?: number
  name: string
  onExplain?: (id: ExplainerId) => void
  suggest?: string[]
  icons?: Record<string, ReactNode>
}

export function Multi({ options, value, onChange, lang, max, name, onExplain, suggest, icons }: MultiProps) {
  const toggle = (id: string) => {
    if (value.includes(id)) onChange(value.filter((v) => v !== id))
    else if (!max || value.length < max) onChange([...value, id])
    else onChange([...value.slice(1), id]) // keep the latest picks
  }
  return (
    <div className="qz-chips" role="group" aria-label={name}>
      {options.map((o) => {
        const on = value.includes(o.id)
        return (
          <span key={o.id} className={`qz-chip-w ${on ? "on" : ""}`}>
            <button type="button" role="checkbox" aria-checked={on} className="qz-chip" onClick={() => toggle(o.id)}>
              {icons?.[o.id] ? <span className="qz-chip-i">{icons[o.id]}</span> : <span className="qz-tick sm">{on && <Check size={10} />}</span>}
              {o.label[lang]}
              {o.hint && <small>{o.hint[lang]}</small>}
              {on && suggest?.includes(o.id) && <Spark lang={lang} />}
            </button>
            {o.explainer && onExplain && <ExplainBtn id={o.explainer} lang={lang} onOpen={onExplain} label="?" />}
          </span>
        )
      })}
    </div>
  )
}

export function Segmented({ options, value, onChange, lang, name, icons }: { options: Option[]; value: string | undefined; onChange: (id: string) => void; lang: Lang; name: string; icons?: Record<string, ReactNode> }) {
  return (
    <div className="qz-seg" role="radiogroup" aria-label={name}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className={value === o.id ? "on" : ""} onClick={() => onChange(o.id)}>
          {icons?.[o.id]}{o.label[lang]}
        </button>
      ))}
    </div>
  )
}

export function TextField({ id, label, value, onChange, type = "text", area = false, placeholder, error, autoComplete }: {
  id: string; label: string; value: string; onChange: (v: string) => void; type?: string; area?: boolean; placeholder?: string; error?: string; autoComplete?: string
}) {
  return (
    <div className={`fld qz-fld ${placeholder ? "has-ph" : ""}`}>
      {area
        ? <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? " "} rows={3} aria-invalid={!!error} />
        : <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? " "} aria-invalid={!!error} autoComplete={autoComplete} />}
      <label htmlFor={id}>{label}</label>
      <span className="ln" />
      {error && <span className="err">{error}</span>}
    </div>
  )
}
