import { Fragment, type ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Shell } from "@/components/admin/shell"
import { Answer, Notes, QuoteTools, ReplyDraft, SaveBar, SectionNav, StatusSelect, WorkProvider } from "@/components/admin/work"
import { analysisText, analyze } from "@/lib/quote/analysis"
import { CHANNELS, findOpt, productName } from "@/lib/quote/catalog"
import { briefText, estimate } from "@/lib/quote/estimate"
import { statusOf } from "@/lib/quote/pipeline"
import { replyDraft } from "@/lib/quote/reply"
import { waNumber } from "@/lib/settings"
import { requireAdmin } from "@/lib/server/auth"
import { getQuote } from "@/lib/server/quotes"

export const metadata: Metadata = { title: "Cotización" }

const when = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeStyle: "short", timeZone: "America/Bogota" })
const PITCH = { propia: "Escrita por el cliente", ejemplo: "Es un ejemplo del formulario: no la escribió", "basada-en-ejemplo": "Parte de un ejemplo del formulario", vacía: "" }

/** Client text with its links clickable; only http(s) becomes a link. */
const Linked = ({ children }: { children: string }) =>
  children.split(/(https?:\/\/[^\s<>"]+)/g).map((p, i) => (i % 2 ? <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow">{p}</a> : <Fragment key={i}>{p}</Fragment>))

const Sec = ({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) => (
  <section id={id} className="ad-sec"><h2>{title}</h2>{lead && <p className="ad-lead">{lead}</p>}{children}</section>
)

export default async function QuoteDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireAdmin(`/admin/cotizaciones/${id}`)
  const found = await getQuote(id)
  if (!found) notFound()
  const { record: r, work, row } = found
  const s = r.state
  const e = estimate(s)!
  const a = analyze(s, e)
  const reply = replyDraft(s, e, a, r.lang, r.ref)
  const wa = s.contact.phone ? waNumber(s.contact.phone) : ""
  const total = e.phases.reduce((n, p) => n + p.weeks, 0)
  const asked = new Set(a.questions.map((q) => q.q))
  const loose = Object.entries(work.answers).filter(([q]) => !asked.has(q))
  const full = `${briefText(s, e, "es", r.ref)}\n\n${analysisText(a)}`

  const parts = [
    ["resumen", "Resumen", true], ["alertas", "Alertas", a.risks.length > 0], ["respuestas", "Respuestas", true], ["alcance", "Alcance", true],
    ["plan", "Plan y tiempos", true], ["preguntas", "Preguntas", a.questions.length > 0], ["propuesta", "Propuesta", true], ["responder", "Responder", true], ["original", "Brief original", true],
  ].filter((p) => p[2]).map(([pid, label]) => ({ id: pid as string, label: label as string }))

  return (
    <Shell active="cotizaciones">
      <WorkProvider id={r.id} work={work} isNew={row.status === "nueva"}>
        <Link href="/admin" className="ad-back"><ArrowLeft size={16} />Cotizaciones</Link>
        <header className="ad-head detail">
          <div>
            <h1>{productName(s.type, "es")} para {s.contact.company || s.contact.name}</h1>
            <p>{when.format(new Date(r.createdAt))} · <span className="num">{r.ref}</span>{row.version > 1 && ` · versión ${row.version}`}{r.lang === "en" && " · cliente en inglés"}</p>
          </div>
        </header>
        <SectionNav items={parts} />

        <div className="ad-cols">
          <div className="ad-body">
            <Sec id="resumen" title="Resumen">
              {s.pitch && <figure className="ad-pitch"><blockquote><Linked>{s.pitch}</Linked></blockquote><figcaption>{PITCH[a.pitchSource]}</figcaption></figure>}
              {a.summary.map((p, i) => <p key={i} className="ad-p">{p}</p>)}
              <dl className="ad-facts">
                <div><dt>Claridad del brief</dt><dd><b>{a.readiness.score}/100, {a.readiness.label.toLowerCase()}</b>{a.readiness.note}</dd></div>
                <div><dt>Complejidad</dt><dd><b>{e.tier.label.es}</b>{e.tier.desc.es}</dd></div>
                <div><dt>Esfuerzo</dt><dd><b>{e.weeks[0]} a {e.weeks[1]} semanas</b>{e.days} días de trabajo de una persona. Es orientativo, no un precio.</dd></div>
              </dl>
            </Sec>

            {a.risks.length > 0 && (
              <Sec id="alertas" title="Alertas y contradicciones">
                <ul className="ad-risks">{a.risks.map((x) => <li key={x.title} data-level={x.level}><span className="ad-pill">{x.level}</span><div><b>{x.title}</b><p>{x.detail}</p></div></li>)}</ul>
              </Sec>
            )}

            <Sec id="respuestas" title="Todo lo que respondió" lead="Cada respuesta con lo que significa para ti a nivel técnico.">
              {a.interpretation.filter((g) => g.items.length).map((g) => (
                <div key={g.area} className="ad-group">
                  <h3>{g.area}</h3>
                  <dl className="ad-qa">{g.items.map((i, n) => <div key={n}><dt>{i.q}</dt><dd>{i.a === "—" ? <span>Sin responder</span> : <><b><Linked>{i.a}</Linked></b>{i.meaning && i.meaning !== "—" && <span>{i.meaning}</span>}</>}</dd></div>)}</dl>
                </div>
              ))}
              {s.contact.notes && <div className="ad-group"><h3>Notas del cliente</h3><p className="ad-p pre"><Linked>{s.contact.notes}</Linked></p></div>}
            </Sec>

            <Sec id="alcance" title="Alcance">
              {a.implied.length > 0 && <div className="ad-group"><h3>Lo que no marcó, pero va a necesitar</h3><ul className="ad-list">{a.implied.map((i) => <li key={i.title}><b>{i.title}</b><span>{i.why}</span></li>)}</ul></div>}
              {a.sitemap.items.length > 0 && <div className="ad-group"><h3>{a.sitemap.title}</h3>{a.sitemap.note && <p className="ad-lead">{a.sitemap.note}</p>}<ol className="ad-list two">{a.sitemap.items.map((i) => <li key={i.name}><b>{i.name}</b><span>{i.purpose}</span></li>)}</ol></div>}
              {a.stack.length > 0 && <div className="ad-group"><h3>Tecnología sugerida</h3><dl className="ad-qa">{a.stack.map((i) => <div key={i.layer}><dt>{i.layer}</dt><dd><b>{i.choice}</b><span>{i.why}</span></dd></div>)}</dl></div>}
            </Sec>

            <Sec id="plan" title="Plan y tiempos">
              <div className="ad-phases" role="img" aria-label={e.phases.map((p) => `${p.label.es}: ${p.weeks} semanas`).join(", ")}>
                {e.phases.map((p) => <div key={p.label.es} style={{ flexGrow: p.weeks / total }}><i /><b>{p.label.es}</b><small className="num">{String(p.weeks).replace(".", ",")} sem</small></div>)}
              </div>
              {a.phases.map((p) => <div key={p.name} className="ad-group"><h3>{p.name} <small className="num">{p.weeks}</small></h3><ul className="ad-list dense">{p.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
            </Sec>

            {a.questions.length > 0 && (
              <Sec id="preguntas" title="Preguntas para la llamada" lead="Escribe las respuestas aquí mismo. Quedan guardadas con la cotización.">
                <ol className="ad-qs">{a.questions.map((q, n) => <Answer key={q.q} n={n} topic={q.topic} q={q.q} />)}{loose.map(([q], n) => <Answer key={q} n={1000 + n} topic="Anterior" q={q} />)}</ol>
              </Sec>
            )}

            <Sec id="propuesta" title="Para armar la propuesta">
              {a.approach.length > 0 && <div className="ad-group"><h3>Cómo plantearla</h3><ul className="ad-list dense">{a.approach.map((x) => <li key={x}>{x}</li>)}</ul></div>}
              <div className="ad-two">
                <div className="ad-group"><h3>Lo que el cliente ya vio que recibirá</h3><ul className="ad-list dense">{e.deliverables.map((x) => <li key={x.es}>{x.es}</li>)}</ul></div>
                <div className="ad-group"><h3>Lo que ya sabe que debe aportar</h3><ul className="ad-list dense">{e.needs.map((x) => <li key={x.es}>{x.es}</li>)}</ul></div>
              </div>
              {e.open.length > 0 && <div className="ad-group"><h3>Quedó por definir juntos</h3><ul className="ad-list dense">{e.open.map((x) => <li key={x.es}>{x.es}</li>)}</ul></div>}
            </Sec>

            <Sec id="responder" title="Responder" lead={`Borrador ${r.lang === "en" ? "en inglés, el idioma del cliente" : "listo para ajustar"}. Nada se envía hasta que tú lo mandes.`}>
              <ReplyDraft subject={reply.subject} body={reply.body} email={s.contact.email} wa={wa} />
            </Sec>

            <Sec id="original" title="Brief original" lead="El texto exacto que el cliente vio y pudo descargar.">
              <pre className="ad-pre">{r.brief}</pre>
            </Sec>
          </div>

          <aside className="ad-aside">
            <section>
              <h2>{s.contact.name}</h2>
              {s.contact.company && <p>{s.contact.company}</p>}
              <ul className="ad-contact">
                <li><a href={`mailto:${s.contact.email}`}>{s.contact.email}</a></li>
                {s.contact.phone && <li><a href={wa.length >= 10 ? `https://wa.me/${wa}` : `tel:${s.contact.phone.replace(/[^+\d]/g, "")}`} target="_blank" rel="noopener noreferrer">{s.contact.phone}</a></li>}
                <li>Prefiere: {findOpt(CHANNELS, s.contact.channel)?.label.es ?? "Correo"}</li>
              </ul>
            </section>
            <section><StatusSelect id={r.id} status={row.status} />
              {work.history.length > 0 && <ol className="ad-history">{work.history.slice(-5).reverse().map((h) => <li key={h.at}><b>{statusOf(h.status).label}</b><small>{when.format(new Date(h.at))}</small></li>)}</ol>}
            </section>
            <section className="notes"><Notes /><SaveBar /></section>
            <QuoteTools id={r.id} name={s.contact.name} file={{ name: `cotizacion-${r.ref}.txt`, text: full }} />
          </aside>
        </div>
      </WorkProvider>
    </Shell>
  )
}
