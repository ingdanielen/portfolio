"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { AlertTriangle, RefreshCw, Search } from "lucide-react"
import { syncAction } from "@/app/admin/actions"
import { productName } from "@/lib/quote/catalog"
import { statusOf, type QuoteRow, type StatusId } from "@/lib/quote/pipeline"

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

export function QuoteInbox({ rows, now }: { rows: QuoteRow[]; now: number }) {
  const [tab, setTab] = useState("activas")
  const [q, setQ] = useState("")
  const [busy, start] = useTransition()
  const count = (has: StatusId[]) => rows.filter((r) => has.includes(r.status)).length
  const fresh = count(["nueva"])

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

  return (
    <>
      <header className="ad-head">
        <div>
          <h1>Cotizaciones</h1>
          <p>{fresh ? `${fresh} ${fresh === 1 ? "nueva por revisar" : "nuevas por revisar"}` : rows.length ? "Estás al día." : "Aquí llega cada brief completo."}</p>
        </div>
        <button className="ad-btn" disabled={busy} onClick={() => start(async () => { await syncAction() })}><RefreshCw size={16} className={busy ? "ad-spin" : ""} />{busy ? "Actualizando…" : "Actualizar"}</button>
      </header>

      {rows.length === 0 ? (
        <section className="ad-empty">
          <h2>Todavía no hay cotizaciones</h2>
          <p>Cuando alguien termine el cotizador, su brief aparece aquí con todas las respuestas, el análisis y un borrador de respuesta. A tu correo llega un aviso corto con el enlace.</p>
          <a className="ad-btn main" href="/cotizar">Hacer una de prueba</a>
        </section>
      ) : (
        <>
          <div className="ad-tools">
            <div className="ad-tabs" role="group" aria-label="Filtrar por estado">
              {TABS.map((t) => (
                <button key={t.id} aria-pressed={!q && tab === t.id} onClick={() => { setTab(t.id); setQ("") }}>{t.label}<span>{count(t.has)}</span></button>
              ))}
            </div>
            <label className="ad-search"><Search size={16} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nombre, empresa o referencia" aria-label="Buscar cotizaciones" /></label>
          </div>

          {shown.length === 0 ? (
            <p className="ad-none">{q ? `Nada coincide con “${q}”.` : "No hay cotizaciones en este estado."}</p>
          ) : (
            <ul className="ad-rows">
              <li className="ad-row head" aria-hidden="true"><span>Cliente</span><span>Proyecto</span><span>Claridad</span><span>Esfuerzo</span><span>Estado</span><span>Recibida</span></li>
              {shown.map((r) => {
                const st = statusOf(r.status)
                return (
                  <li key={r.id}>
                    <Link href={`/admin/cotizaciones/${r.id}`} className={`ad-row ${r.status === "nueva" ? "new" : ""}`} prefetch={false}>
                      <span className="who"><b>{r.name}</b><small>{r.company || r.email}</small></span>
                      <span className="what"><b>{productName(r.type, "es")}{r.version > 1 && <em>versión {r.version}</em>}</b><small>{r.purpose}</small></span>
                      <span className="score num" data-low={r.score < 50 || undefined}><i>Claridad </i>{r.score}<small>/100</small></span>
                      <span className="weeks num">{r.weeks[0]}–{r.weeks[1]} sem{r.deadlineRisk && <AlertTriangle size={14} aria-label="La fecha pedida es más corta que el esfuerzo" />}</span>
                      <span className="st"><span className="ad-pill" data-tone={st.tone}>{st.label}</span></span>
                      <span className="when">{ago(r.createdAt, now)}</span>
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
