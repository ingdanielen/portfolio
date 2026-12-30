import { Fragment, type ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowDown, ArrowLeft, MessageCircle } from "lucide-react"
import { Shell } from "@/components/admin/shell"
import { Stage } from "@/components/admin/stage"
import { Answer, Notes, QuoteTools, ReplyDraft, SaveBar, SectionNav, StatusTrack, WorkProvider } from "@/components/admin/work"
import { ProductGlyph } from "@/components/quote/product-glyph"
import { analysisText, analyze } from "@/lib/quote/analysis"
import { CHANNELS, findOpt, productName } from "@/lib/quote/catalog"
import { briefText, estimate } from "@/lib/quote/estimate"
import { replyDraft } from "@/lib/quote/reply"
import { waNumber } from "@/lib/settings"
import { requireAdmin } from "@/lib/server/auth"
import { getQuote } from "@/lib/server/quotes"

export const metadata: Metadata = { title: "Cotización" }

const when = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" })
const day = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", timeZone: "America/Bogota" })
const PITCH = { propia: "Escrita por el cliente", ejemplo: "Es un ejemplo del formulario: no la escribió", "basada-en-ejemplo": "Parte de un ejemplo del formulario", vacía: "" }

/** Client text with its links clickable; only http(s) becomes a link. */
const Linked = ({ children }: { children: string }) =>
  children.split(/(https?:\/\/[^\s<>"]+)/g).map((p, i) => (i % 2 ? <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow">{p}</a> : <Fragment key={i}>{p}</Fragment>))

const Sec = ({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) => (
  <section id={id} className="ad-sec"><h2 className="disp">{title}</h2>{lead && <p className="ad-lead">{lead}</p>}{children}</section>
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
  const client = s.contact.company || s.contact.name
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
        <Stage lines={[productName(s.type, "es"), `para ${client}`]} side={(
          <div className="ad-next">
            <span className="ad-next-g">{s.type && <ProductGlyph type={s.type} />}</span>
            <span className="mono">Prefiere {(findOpt(CHANNELS, s.contact.channel)?.label.es ?? "Correo").replace(/^(Correo|Llamada|Videollamada)/, (w) => w.toLowerCase())}</span>
            <b className="disp">{s.contact.name}</b>
            <ul className="ad-contact">
              {s.contact.company && <li>{s.contact.company}</li>}
              <li><a href={`mailto:${s.contact.email}`}>{s.contact.email}</a></li>
              {s.contact.phone && <li><a href={wa.length >= 10 ? `https://wa.me/${wa}` : `tel:${s.contact.phone.replace(/[^+\d]/g, "")}`} target="_blank" rel="noopener noreferrer">{s.contact.phone}</a></li>}
            </ul>
            <div className="ad-actions">
              <a className="ad-btn on" href="#responder">Responder<ArrowDown size={16} /></a>
              {wa.length >= 10 && <a className="ad-btn line" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} />WhatsApp</a>}
            </div>
          </div>
        )}>
          <p className="ad-meta mono"><Link href="/admin" className="ad-back"><ArrowLeft size={14} />Cotizaciones</Link><span className="num">{r.ref}</span><span>{when.format(new Date(r.createdAt))}</span>{row.version > 1 && <span>Versión {row.version}</span>}{r.lang === "en" && <span>Cliente en inglés</span>}</p>
        </Stage>
        <StatusTrack id={r.id} status={row.status} reached={Object.fromEntries(work.history.map((h) => [h.status, day.format(new Date(h.at))]))} />

        <div className="ad-cols">
          <SectionNav items={parts} />
          <div className="ad-body">
            <Sec id="resumen" title="Resumen">
              {s.pitch && <figure className="ad-pitch"><blockquote><Linked>{s.pitch}</Linked></blockquote><figcaption>{PITCH[a.pitchSource]}</figcaption></figure>}
              <div className="ad-sum">{a.summary.map((p, i) => <p key={i}>{p}</p>)}</div>
              <dl className="ad-facts">
                <div><dt className="mono">Claridad del brief</dt><dd><b className="disp">{a.readiness.score}<small>/100</small></b><span><strong>{a.readiness.label}.</strong> {a.readiness.note}</span></dd></div>
                <div><dt className="mono">Esfuerzo</dt><dd><b className="disp">{e.weeks[0]}–{e.weeks[1]}<small>semanas</small></b><span><strong>{e.days} días de trabajo de una persona.</strong> Es orientativo, no un precio.</span></dd></div>
                <div><dt className="mono">Complejidad</dt><dd><b className="disp">{e.tier.label.es}</b><span>{e.tier.desc.es}</span></dd></div>
              </dl>
            </Sec>

            {a.risks.length > 0 && (
              <Sec id="alertas" title="Alertas y contradicciones">
                <ul className="ad-risks">{a.risks.map((x) => <li key={x.title} data-level={x.level}><span className="ad-pill">{x.level}</span><b>{x.title}</b><p>{x.detail}</p></li>)}</ul>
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
                {e.phases.map((p) => <div key={p.label.es} style={{ flexGrow: p.weeks / total }}><b className="disp num">{String(p.weeks).replace(".", ",")}</b><small>{p.label.es}</small></div>)}
              </div>
              <p className="ad-lead">Semanas por etapa.</p>
              <div className="ad-two">{a.phases.map((p) => <div key={p.name} className="ad-group"><h3>{p.name} <small className="num">{p.weeks}</small></h3><ul className="ad-list dense">{p.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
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
            <section className="notes"><Notes /><SaveBar /></section>
            <QuoteTools id={r.id} name={s.contact.name} file={{ name: `cotizacion-${r.ref}.txt`, text: full }} />
          </aside>
        </div>
      </WorkProvider>
    </Shell>
  )
}
