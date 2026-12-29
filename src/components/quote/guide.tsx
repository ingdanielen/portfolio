"use client"

import { useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { ArrowRight, Check, Lightbulb, Map as MapIcon, MessageCircleQuestion, Plus, Wand2, X } from "lucide-react"
import { productName } from "@/lib/quote/catalog"
import { GLOSSARY, PROCESS, blueprint, thinkList, tips, type Tip } from "@/lib/quote/coach"
import type { Estimate } from "@/lib/quote/estimate"
import type { Lang, QuoteState } from "@/lib/quote/types"

/* Everything that teaches: coach notes, live blueprint, take-home plan. */

const TONE = {
  learn: { icon: Lightbulb, es: "Para que lo sepas", en: "Good to know" },
  think: { icon: MessageCircleQuestion, es: "Piénsalo", en: "Think about it" },
  fix: { icon: Wand2, es: "Te sugiero", en: "Suggestion" },
} as const

export function Coach({ step, s, est, lang, onApply }: { step: string; s: QuoteState; est: Estimate | null; lang: Lang; onApply: (fn: NonNullable<Tip["action"]>["apply"]) => void }) {
  const list = tips(step, s, est)
  if (!list.length) return null
  return (
    <section className="qz-coach" aria-live="polite" aria-label={lang === "es" ? "Guía" : "Guidance"}>
      {list.map((tip) => {
        const Icon = TONE[tip.tone].icon
        return (
          <article key={tip.id} className={`qz-tip ${tip.tone}`}>
            <span className="qz-tip-i"><Icon size={16} /></span>
            <div>
              <span className="qz-tip-k mono">{TONE[tip.tone][lang]}</span>
              <b>{tip.title[lang]}</b>
              <p>{tip.body[lang]}</p>
              {tip.action && (
                <button type="button" className="qz-tip-a" onClick={() => onApply(tip.action!.apply)}>
                  <Plus size={13} /> {tip.action.label[lang]}
                </button>
              )}
            </div>
          </article>
        )
      })}
    </section>
  )
}

/** The project drawn as it takes shape. Tap a block to learn what it is for. */
export function Blueprint({ s, lang }: { s: QuoteState; lang: Lang }) {
  const [open, setOpen] = useState<string | null>(null)
  const blocks = blueprint(s)
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const phone = s.type === "mobile"
  return (
    <div className={`qz-bp ${phone ? "phone" : ""}`}>
      <div className="qz-bp-bar" aria-hidden>
        <i /><i /><i />
        <span className="mono">{s.contact.company.trim() || productName(s.type, lang)}</span>
      </div>
      <ol className="qz-bp-list">
        {blocks.map((b) => {
          const on = open === b.id
          return (
            <li key={b.id} className={`qz-bp-b b-${b.id} ${b.phase === 2 ? "later" : ""} ${on ? "on" : ""}`}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : b.id)}>
                <span className="qz-bp-n">{b.name[lang]}</span>
                {b.phase === 2 && <em className="mono">{T("Etapa 2", "Stage 2")}</em>}
                <span className="qz-bp-sk" aria-hidden><i /><i /><i /></span>
              </button>
              {on && (
                <div className="qz-bp-x">
                  <p>{b.what[lang]}</p>
                  <p><b>{T("Por qué:", "Why:")}</b> {b.why[lang]}</p>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <p className="qz-bp-hint mono">{T("Toca un bloque para entenderlo", "Tap a block to understand it")}</p>
    </div>
  )
}

export function BlueprintDrawer({ s, lang }: { s: QuoteState; lang: Lang }) {
  const n = blueprint(s).length
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  return (
    <Dialog.Root>
      <Dialog.Trigger className="qz-bp-fab">
        <MapIcon size={15} /> {T("Mi plano", "My blueprint")} <b key={n}>{n}</b>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="qz-bp-veil" />
        <Dialog.Content className="qz-bp-drawer" aria-describedby={undefined}>
          <header>
            <Dialog.Title className="disp">{T("Así va tu proyecto", "Your project so far")}</Dialog.Title>
            <Dialog.Close className="hd-btn" aria-label={T("Cerrar", "Close")}><X size={15} /></Dialog.Close>
          </header>
          <Blueprint s={s} lang={lang} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** What the client takes home: map, how we'd work, things to think about, words learned. */
export function ClientPlan({ s, lang }: { s: QuoteState; lang: Lang }) {
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const [done, setDone] = useState<number[]>([])
  const words = GLOSSARY.filter((g) => g.when(s))
  const questions = thinkList(s)
  return (
    <div className="qz-plan">
      <section className="qz-plan-s qz-anim">
        <span className="lbl">{T("Tu plano", "Your blueprint")}</span>
        <h2 className="disp">{T("Así se vería tu proyecto", "What your project looks like")}</h2>
        <p className="qz-why">{T("Toca cada bloque para saber qué es y por qué está ahí. Es un punto de partida, lo ajustamos juntos.", "Tap each block to see what it is and why it's there. It's a starting point we'll refine together.")}</p>
        <Blueprint s={s} lang={lang} />
      </section>

      <section className="qz-plan-s qz-anim">
        <span className="lbl">{T("Cómo trabajaríamos", "How we'd work")}</span>
        <h2 className="disp">{T("De tu idea al lanzamiento", "From idea to launch")}</h2>
        <ol className="qz-road">
          {PROCESS.map((p, i) => (
            <li key={i}>
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
              <b>{p.title[lang]}</b>
              <p><em>{T("Yo", "Me")}</em> {p.me[lang]}</p>
              <p><em>{T("Tú", "You")}</em> {p.you[lang]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="qz-plan-s qz-anim">
        <span className="lbl">{T("Antes de hablar", "Before we talk")}</span>
        <h2 className="disp">{T("Llega con ventaja", "Come prepared")}</h2>
        <p className="qz-why">{T("Márcalas cuando tengas la respuesta. No las necesitas para enviar.", "Check them off once you have an answer. You don't need them to send.")}</p>
        <ul className="qz-think">
          {questions.map((q, i) => {
            const on = done.includes(i)
            return (
              <li key={i}>
                <button type="button" role="checkbox" aria-checked={on} className={on ? "on" : ""} onClick={() => setDone((d) => (on ? d.filter((x) => x !== i) : [...d, i]))}>
                  <span>{on && <Check size={12} />}</span>{q[lang]}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="qz-plan-s qz-anim">
        <span className="lbl">{T("Tu nuevo vocabulario", "Your new vocabulary")}</span>
        <h2 className="disp">{T("Ahora hablas el idioma", "Now you speak the language")}</h2>
        <dl className="qz-words">
          {words.map((w) => (
            <div key={w.term.es}><dt><ArrowRight size={12} /> {w.term[lang]}</dt><dd>{w.def[lang]}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  )
}
