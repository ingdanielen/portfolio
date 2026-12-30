"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { Check, FileDown, Mail, MessageCircle, Printer, Trash2 } from "lucide-react"
import { deleteAction, seenAction, statusAction, workAction } from "@/app/admin/actions"
import { STATUSES, type QuoteWork, type StatusId } from "@/lib/quote/pipeline"
import { CopyButton } from "./bits"

/* Notes and answers live in one place and are saved together: one write each time. */

interface Work {
  notes: string; setNotes: (v: string) => void
  answers: Record<string, string>; answer: (q: string, v: string) => void
  dirty: boolean; state: "idle" | "saving" | "saved"; error: string; save: () => void
}
const Ctx = createContext<Work | null>(null)
const useWork = () => useContext(Ctx)!

export function WorkProvider({ id, work, isNew, children }: { id: string; work: QuoteWork; isNew: boolean; children: ReactNode }) {
  const [notes, setNotes] = useState(work.notes)
  const [answers, setAnswers] = useState(work.answers)
  const [kept, setKept] = useState(() => JSON.stringify([work.notes, work.answers]))
  const [state, setState] = useState<Work["state"]>("idle")
  const [error, setError] = useState("")
  const now = JSON.stringify([notes, Object.fromEntries(Object.entries(answers).filter(([, v]) => v.trim()))])
  const dirty = now !== kept

  const save = useCallback(async () => {
    if (state === "saving" || !dirty) return
    setState("saving"); setError("")
    try {
      const r = await workAction(id, notes, answers)
      if (r.ok) { setKept(now); setState("saved") } else { setError(r.error); setState("idle") }
    } catch { setError("Sin conexión. Lo que escribiste sigue aquí; inténtalo otra vez."); setState("idle") }
  }, [id, notes, answers, now, dirty, state])

  const latest = useRef(save)
  latest.current = save
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); latest.current() } }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [])
  useEffect(() => {
    if (!dirty) return
    const stay = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", stay)
    return () => window.removeEventListener("beforeunload", stay)
  }, [dirty])

  const once = useRef(false)
  useEffect(() => { if (isNew && !once.current) { once.current = true; seenAction(id).catch(() => {}) } }, [id, isNew])

  const value = useMemo<Work>(() => ({
    notes, setNotes, answers, answer: (q, v) => setAnswers((p) => ({ ...p, [q]: v })), dirty, state, error, save,
  }), [notes, answers, dirty, state, error, save])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function Notes() {
  const { notes, setNotes } = useWork()
  return (
    <div className="ad-f">
      <label htmlFor="notes" className="disp">Tus notas</label>
      <textarea id="notes" rows={9} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Presupuesto hablado, acuerdos, próximos pasos" />
    </div>
  )
}

export function Answer({ n, topic, q }: { n: number; topic: string; q: string }) {
  const { answers, answer } = useWork()
  const v = answers[q] ?? ""
  return (
    <li className="ad-q" data-done={v.trim() ? "" : undefined}>
      <label htmlFor={`q-${n}`}><small>{topic}</small>{q}</label>
      <textarea id={`q-${n}`} rows={v.length > 90 ? 3 : 1} value={v} onChange={(e) => answer(q, e.target.value)} placeholder="Escribe la respuesta durante la llamada" />
    </li>
  )
}

export function SaveBar() {
  const { dirty, state, error, save } = useWork()
  return (
    <div className="ad-save" data-on={dirty || error || state === "saving" ? "" : undefined}>
      <p role="status">{error ? <span className="ad-error">{error}</span> : dirty ? "Sin guardar" : state === "saved" ? <span className="ad-ok"><Check size={16} />Guardado</span> : ""}</p>
      {(dirty || state === "saving") && <button type="button" className="ad-btn main" onClick={save} disabled={state === "saving"}>{state === "saving" ? "Guardando…" : "Guardar notas"}</button>}
    </div>
  )
}

/** Where the quote is, and one click to move it. A new one becomes "Revisada" by being opened. */
export function StatusTrack({ id, status, reached }: { id: string; status: StatusId; reached: Record<string, string> }) {
  const [value, setValue] = useState<StatusId>(status === "nueva" ? "revisada" : status)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const steps = STATUSES.filter((s) => s.id !== "nueva")
  const at = steps.findIndex((s) => s.id === value)
  const move = async (next: StatusId) => {
    if (busy || next === value) return
    const prev = value
    setValue(next); setBusy(true); setError("")
    const r = await statusAction(id, next).catch(() => ({ ok: false as const, error: "Sin conexión. Inténtalo otra vez." }))
    setBusy(false)
    if (r.ok) router.refresh(); else { setValue(prev); setError(r.error) }
  }
  return (
    <>
      <div className="ad-pipe track" role="group" aria-label="Estado de la cotización" aria-busy={busy}>
        {steps.map((s, i) => (
          <button key={s.id} type="button" data-status={s.id} aria-pressed={s.id === value} data-done={i < at && at < 4 ? "" : undefined} onClick={() => move(s.id)}>
            <b>{s.label}</b><small className="mono">{s.id === value ? "Estado actual" : reached[s.id] ?? (s.id === "revisada" ? "Leída" : "Marcar")}</small>
          </button>
        ))}
      </div>
      {error && <p className="ad-error ad-track-error" role="alert">{error}</p>}
    </>
  )
}

export function ReplyDraft({ subject, body, email, wa }: { subject: string; body: string; email: string; wa: string }) {
  const [text, setText] = useState(body)
  const e = encodeURIComponent
  return (
    <div className="ad-reply">
      <textarea aria-label="Borrador de respuesta" value={text} onChange={(ev) => setText(ev.target.value)} rows={18} />
      <div className="ad-actions">
        <a className="ad-btn main" href={`mailto:${email}?subject=${e(subject)}&body=${e(text)}`}><Mail size={16} />Abrir en tu correo</a>
        {wa && <a className="ad-btn" href={`https://wa.me/${wa}?text=${e(text)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} />WhatsApp</a>}
        <CopyButton text={() => text}>Copiar</CopyButton>
        {text !== body && <button type="button" className="ad-quiet" onClick={() => setText(body)}>Volver al borrador original</button>}
      </div>
    </div>
  )
}

export function QuoteTools({ id, name, file }: { id: string; name: string; file: { name: string; text: string } }) {
  const [ask, setAsk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  return (
    <div className="ad-toolset">
      <button type="button" className="ad-quiet" onClick={() => window.print()}><Printer size={16} />Imprimir o PDF</button>
      <button type="button" className="ad-quiet" onClick={() => {
        const a = document.createElement("a")
        a.href = URL.createObjectURL(new Blob([file.text], { type: "text/plain;charset=utf-8" })); a.download = file.name; a.click()
        URL.revokeObjectURL(a.href)
      }}><FileDown size={16} />Descargar todo en texto</button>
      {!ask ? <button type="button" className="ad-quiet bad" onClick={() => setAsk(true)}><Trash2 size={16} />Eliminar</button> : (
        <div className="ad-confirm" role="alertdialog" aria-label="Confirmar eliminación">
          <p>Se borra para siempre la cotización de {name}, con tus notas. Si solo quieres quitarla de la lista, usa el estado Archivada.</p>
          <div className="ad-actions">
            <button type="button" className="ad-btn bad" disabled={busy} onClick={async () => {
              setBusy(true)
              const r = await deleteAction(id)
              if (r && !r.ok) { setError(r.error); setBusy(false) }
            }}>{busy ? "Eliminando…" : "Eliminar para siempre"}</button>
            <button type="button" className="ad-btn" autoFocus onClick={() => setAsk(false)}>Cancelar</button>
          </div>
          {error && <p className="ad-error" role="alert">{error}</p>}
        </div>
      )}
    </div>
  )
}

export function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [on, setOn] = useState(items[0]?.id)
  const bar = useRef<HTMLElement>(null)
  useEffect(() => {
    /* The part crossing a line a third of the way down is the one being read. */
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(e.target.id) }), { rootMargin: "-33% 0px -66% 0px" })
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [items])
  useEffect(() => {
    const b = bar.current, a = b?.querySelector<HTMLElement>("[aria-current]")
    if (b && a && b.scrollWidth > b.clientWidth) b.scrollTo({ left: a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2, behavior: "smooth" })
  }, [on])
  return (
    <nav className="ad-jump" ref={bar} aria-label="Partes de la cotización">
      {items.map((i) => <a key={i.id} href={`#${i.id}`} aria-current={on === i.id ? "location" : undefined}>{i.label}</a>)}
    </nav>
  )
}
