"use client"

import { useMemo, useState, useTransition, type CSSProperties } from "react"
import Link from "next/link"
import { ArrowRight, RefreshCw, Search, X } from "lucide-react"
import { syncAction } from "@/app/admin/actions"
import { ProductGlyph } from "@/components/quote/product-glyph"
import { productName } from "@/lib/quote/catalog"
import { statusOf, type QuoteRow, type StatusId } from "@/lib/quote/pipeline"
import { Headline } from "./stage"

const TABS: { id: string; label: string; has: StatusId[] }[] = [
  { id: "activas", label: "Activas", has: ["nueva", "revisada", "conversacion", "propuesta"] },
  { id: "nuevas", label: "Nuevas", has: ["nueva"] },
  { id: "conversacion", label: "En conversación", has: ["conversacion"] },
  { id: "propuesta", label: "Propuesta enviada", has: ["propuesta"] },
  { id: "ganadas", label: "Ganadas", has: ["ganada"] },
  { id: "cerradas", label: "Cerradas", has: ["perdida", "archivada"] },
]
const plain = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
const day = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Bogota" })

function ago(iso: string, now: number) {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000))
  if (m < 1) return "ahora"
  if (m < 60) return `hace ${m} min`
  if (m < 1440) return `hace ${Math.round(m / 60)} h`
  if (m < 10_080) return `hace ${Math.round(m / 1440)} d`
  return day.format(new Date(iso))
}

/** What needs Daniel first: the one waiting longest, unread before read, read before talking. */
const TURN: [StatusId, string][] = [["nueva", "Sin leer"], ["revisada", "Leída, sin responder"], ["conversacion", "En conversación"], ["propuesta", "Esperando su decisión"]]
function nextUp(rows: QuoteRow[]) {
  for (const [status, why] of TURN) {
    const r = rows.filter((x) => x.status === status).sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0]
    if (r) return { r, why }
  }
  return null
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function QuoteInbox({ rows, now }: { rows: QuoteRow[]; now: number }) {
  const [tab, setTab] = useState("activas")
  const [q, setQ] = useState("")
  const [busy, start] = useTransition()
  const many = (has: StatusId[]) => rows.filter((r) => has.includes(r.status)).length
  const [fresh, read] = [many(["nueva"]), many(["revisada"])]
  const next = useMemo(() => nextUp(rows), [rows])

  const shown = useMemo(() => {
    const words = plain(q).split(/\s+/).filter(Boolean)
    // a search looks everywhere, not only in the open tab
    if (words.length) return rows.filter((r) => {
      const hay = plain([r.name, r.company, r.email, r.ref, r.purpose, productName(r.type, "es"), statusOf(r.status).label].join(" "))
      return words.every((w) => hay.includes(w))
    })
    const has = TABS.find((t) => t.id === tab)!.has
    return rows.filter((r) => has.includes(r.status))
  }, [rows, tab, q])

  const lines: [string, string] = !rows.length ? ["Aún sin", "cotizaciones"] : fresh ? [count(fresh, "nueva", "nuevas"), "por leer"] : read ? [`${read} por`, "responder"] : ["Todo está", "al día"]

  return (
    <>
      <section className="pn-open grid-bg"><Headline lines={lines} wide /></section>
      <div className="pn-band">
        {next ? (
          <Link href={`/admin/cotizaciones/${next.r.id}`} className="pn-next" prefetch={false}>
            <span className="pn-next-g"><ProductGlyph type={next.r.type} /></span>
            <span className="mono">{next.why} · {ago(next.r.createdAt, now)}</span>
            <b className="disp">{next.r.name}</b>
            <span className="pn-next-p">{productName(next.r.type, "es")}{next.r.company && ` para ${next.r.company}`}</span>
            <span className="pn-next-go mono">Abrir el brief<ArrowRight size={18} /></span>
          </Link>
        ) : (
          <a href="/cotizar" className="pn-next">
            <span className="pn-next-g"><ProductGlyph type="website" /></span>
            <span className="mono">{rows.length ? "Nada pendiente" : "Compruébalo ahora"}</span>
            <b className="disp">{rows.length ? "Abre el cotizador" : "Haz una de prueba"}</b>
            <span className="pn-next-p">Es lo mismo que ve quien quiere trabajar contigo.</span>
            <span className="pn-next-go mono">Ir al cotizador<ArrowRight size={18} /></span>
          </a>
        )}
        {rows.length ? (
          <div className="pn-pipe" role="group" aria-label="Filtrar por estado">
            {TABS.map((t) => {
              const n = many(t.has)
              return <button key={t.id} aria-pressed={!q && tab === t.id} data-zero={n ? undefined : ""} onClick={() => { setTab(t.id); setQ("") }}><span className="mono">{t.label}</span><b className="disp num">{n}</b></button>
            })}
          </div>
        ) : (
          <p className="pn-stage-p">Cuando alguien termine el cotizador, su brief aparece aquí con todas las respuestas, el análisis y un borrador para contestarle. A tu correo llega un aviso con el enlace.</p>
        )}
      </div>

      {rows.length > 0 && (
        <>
          <div className="pn-tools">
            <label className="pn-search"><Search size={20} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, empresa, proyecto o referencia" aria-label="Buscar cotizaciones" />{q && <button type="button" onClick={() => setQ("")} aria-label="Borrar búsqueda"><X size={18} /></button>}</label>
            <button className="pn-refresh mono" disabled={busy} onClick={() => start(async () => { await syncAction() })}><RefreshCw size={16} className={busy ? "pn-spin" : ""} /><span>{busy ? "Actualizando" : "Actualizar"}</span></button>
          </div>

          {shown.length === 0 ? (
            <p className="pn-none">{q ? `Nada coincide con “${q}”.` : "No hay cotizaciones en este estado."}</p>
          ) : (
            <ul className="pn-rows" key={q ? "q" : tab}>
              {shown.map((r, i) => {
                const st = statusOf(r.status)
                return (
                  <li key={r.id} style={{ "--i": Math.min(i, 8) } as CSSProperties}>
                    <Link href={`/admin/cotizaciones/${r.id}`} className="pn-row" data-new={r.status === "nueva" ? "" : undefined} prefetch={false}>
                      <span className="gl"><ProductGlyph type={r.type} /></span>
                      <span className="who"><b className="disp">{r.name}</b><small>{r.company || r.email}</small></span>
                      <span className="what"><b>{productName(r.type, "es")}{r.version > 1 && <em>versión {r.version}</em>}</b><small>{r.purpose}</small></span>
                      <span className="score num" data-low={r.score < 50 || undefined}><small className="mono">Claridad</small><b className="disp">{r.score}</b><i style={{ "--v": r.score / 100 } as CSSProperties} /></span>
                      <span className="weeks num"><small className="mono">{r.deadlineRisk ? "Semanas, va justo" : "Semanas"}</small><b className="disp">{r.weeks[0]}–{r.weeks[1]}</b></span>
                      <span className="st"><span className="pn-pill" data-tone={st.tone}>{st.label}</span></span>
                      <span className="when mono">{ago(r.createdAt, now)}</span>
                      <ArrowRight className="go" size={26} strokeWidth={1.5} />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </>
  )
}
