import { CHANNELS, DEADLINE, GOALS, findOpt, productName } from "./catalog"
import type { Analysis, RiskLevel } from "./analysis"
import type { Estimate } from "./estimate"
import type { QuoteState } from "./types"

/* ════════════════════════════════════════════════════════════
   HTML body for the EmailJS template ({{{content_html}}}).
   Internal email for Daniel: always Spanish, regardless of the
   visitor's language. Email-client safe: tables + inline styles.
   EVERY value that comes from the visitor goes through esc().
   Kept lean on purpose: EmailJS caps template params at ~50 KB.
   ════════════════════════════════════════════════════════════ */

const C = {
  ink: "#E9EDF5", fg2: "#8A90A2", line: "#262B38", card: "#10131B", soft: "#161A24", acc: "#4C66FF", warn: "#E0A21B", bad: "#F0564A", ok: "#2EE06A",
}
const DISP = "'Bricolage Grotesque',Arial,sans-serif"
const SANS = "'DM Sans',Arial,sans-serif"
const MONO = "Consolas,monospace"
const TX = ""
const SM = `font-size:12.5px;color:${C.fg2};`

export const esc = (v: unknown) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")

const nl2br = (v: string) => esc(v).replace(/\r?\n/g, "<br>")

const label = (t: string, color = C.acc) =>
  `<div style="font-family:${MONO};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${color};margin:0 0 12px;">— ${esc(t)}</div>`

const section = (title: string, inner: string, color?: string) =>
  `<tr><td style="padding:22px 28px;border-top:1px solid ${C.line};">${label(title, color)}${inner}</td></tr>`

const table = (body: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table>`

const bullets = (items: string[], color = C.acc) =>
  items.map((t) => `<p style="margin:0 0 8px;"><b style="color:${color};">–</b> ${t}</p>`).join("")

const RISK: Record<RiskLevel, [string, string]> = { alta: [C.bad, "ALTA"], media: [C.warn, "MEDIA"], baja: [C.fg2, "BAJA"] }

/** Full internal brief for a quote. */
export function briefHtml(s: QuoteState, e: Estimate | null, a: Analysis, ref: string): string {
  const out: string[] = []

  /* headline */
  const src = a.pitchSource
  const badge = src === "propia" ? ["Escrita por el cliente", C.ok] : src === "vacía" ? ["Sin descripción propia", C.warn] : [src === "ejemplo" ? "Ejemplo del formulario, no lo escribió" : "Basada en un ejemplo del formulario", C.warn]
  out.push(`<tr><td style="padding:26px 28px 6px;">
    ${label(`Brief · ${ref}`)}
    <div style="font-family:${DISP};font-size:34px;line-height:1;font-weight:800;text-transform:uppercase;color:${C.ink};">${esc(productName(s.type, "es"))}</div>
    ${s.pitch ? `<div style="margin-top:14px;padding:12px 14px;border-left:3px solid ${badge[1]};background:${C.soft};font-style:italic;">“${esc(s.pitch.slice(0, 600))}”<div style="margin-top:6px;font-family:${MONO};font-size:9.5px;letter-spacing:1px;text-transform:uppercase;font-style:normal;color:${badge[1]};">${badge[0]}</div></div>` : ""}
  </td></tr>`)

  /* quick read + readiness */
  const r = a.readiness
  const rc = r.score >= 75 ? C.ok : r.score >= 50 ? C.warn : C.bad
  out.push(`<tr><td style="padding:18px 28px 4px;">
    ${label("Lectura rápida")}
    ${a.summary.map((p) => `<p style="margin:0 0 10px;">${esc(p)}</p>`).join("")}
    ${table(`<tr><td style="padding:12px 14px;background:${C.soft};border:1px solid ${C.line};">
      <div style="font-family:${MONO};font-size:9.5px;letter-spacing:1.5px;text-transform:uppercase;color:${C.fg2};">Madurez del brief</div>
      <div style="margin-top:4px;font-family:${DISP};font-size:22px;font-weight:800;color:${rc};">${r.score}/100 · ${esc(r.label.toUpperCase())}</div>
      ${table(`<tr><td width="${Math.max(2, r.score)}%" style="height:5px;background:${rc};font-size:0;line-height:0;">&nbsp;</td><td style="height:5px;background:${C.line};font-size:0;line-height:0;">&nbsp;</td></tr>`)}
      <div style="margin-top:8px;${SM}">${esc(r.note)}</div>
    </td></tr>`)}
  </td></tr>`)

  /* estimate strip */
  if (e) {
    const total = e.phases.reduce((n, p) => n + p.weeks, 0) || 1
    const shades = [C.acc, "#3F55D6", "#3447B0", "#2A3A8C", "#212E6B"]
    out.push(`<tr><td style="padding:16px 28px 22px;">
      ${table(`<tr>
        <td width="50%" style="padding:14px 16px;background:${C.soft};border:1px solid ${C.line};vertical-align:top;"><div style="font-family:${MONO};font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${C.fg2};">Complejidad</div><div style="font-family:${DISP};font-size:24px;font-weight:800;text-transform:uppercase;color:${C.ink};margin-top:4px;">${esc(e.tier.label.es)}</div></td>
        <td width="50%" style="padding:14px 16px;background:${C.soft};border:1px solid ${C.line};border-left:0;vertical-align:top;"><div style="font-family:${MONO};font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${C.fg2};">Esfuerzo · ${e.days} días-persona</div><div style="font-family:${DISP};font-size:24px;font-weight:800;color:${C.acc};margin-top:4px;">${e.weeks[0]}–${e.weeks[1]} <span style="font-size:13px;color:${C.fg2};">semanas</span></div></td>
      </tr>`)}
      ${table(`<tr>${e.phases.map((p, i) => `<td width="${Math.max(8, Math.round((p.weeks / total) * 100))}%" style="height:6px;background:${shades[i]};font-size:0;line-height:0;">&nbsp;</td>`).join("")}</tr>`)}
      <div style="margin-top:8px;${SM}font-size:11.5px;">${e.phases.map((p) => `${esc(p.label.es)} ~${p.weeks} sem`).join(" · ")} · <span style="font-family:${MONO};font-size:9.5px;letter-spacing:1px;">ORIENTATIVO, NO ES PRECIO</span></div>
    </td></tr>`)
  }

  /* risks */
  if (a.risks.length) out.push(section("Alertas y contradicciones", a.risks.map((x) => {
    const [col, tag] = RISK[x.level]
    return `<p style="margin:0 0 8px;padding:9px 12px;border-left:3px solid ${col};background:${C.soft};"><b style="font-size:10px;color:${col};">${tag}</b> <b>${esc(x.title)}</b><br><span style="${SM}">${esc(x.detail)}</span></p>`
  }).join(""), C.warn))

  /* implied */
  if (a.implied.length) out.push(section("Requisitos implícitos (no los marcó)", bullets(a.implied.map((i) => `<b>${esc(i.title)}.</b> <span style="color:${C.fg2};">${esc(i.why)}</span>`))))

  /* interpretation */
  a.interpretation.forEach((g) => {
    if (!g.items.length) return
    out.push(section(`${g.area} · interpretación técnica`, g.items.map((i) => `<p style="margin:0 0 12px;"><span style="${SM}">${esc(i.q)}:</span> <b>${esc(i.a)}</b>${i.meaning ? `<br><span style="${SM}">→ ${esc(i.meaning)}</span>` : ""}</p>`).join("")))
  })

  /* sitemap */
  if (a.sitemap.items.length) out.push(section(a.sitemap.title, `${a.sitemap.note ? `<div style="margin:-4px 0 8px;${SM}">${esc(a.sitemap.note)}</div>` : ""}${a.sitemap.items.map((i, n) => `<p style="margin:0 0 7px;"><b style="color:${C.acc};">${String(n + 1).padStart(2, "0")}</b> <b>${esc(i.name)}</b> <span style="color:${C.fg2};">— ${esc(i.purpose)}</span></p>`).join("")}`))

  /* stack */
  if (a.stack.length) out.push(section("Stack sugerido", a.stack.map((i) => `<p style="margin:0 0 9px;"><span style="${SM}">${esc(i.layer)}:</span> <b>${esc(i.choice)}</b><br><span style="${SM}">${esc(i.why)}</span></p>`).join("")))

  /* phases */
  if (a.phases.length) out.push(section("Plan por etapas sugerido", a.phases.map((p, i) => `<div style="margin:0 0 12px;padding:12px 14px;background:${C.soft};border:1px solid ${C.line};">
    <div style="font-family:${MONO};font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:${i ? C.fg2 : C.acc};">${esc(p.name)} · ${esc(p.weeks)}</div>
    <div style="margin-top:6px;">${bullets(p.items.map(esc), i ? C.fg2 : C.acc)}</div></div>`).join("")))

  /* questions */
  if (a.questions.length) out.push(section("Preguntas para la llamada de descubrimiento", a.questions.map((q, n) => `<p style="margin:0 0 9px;"><b style="color:${C.acc};">${n + 1}.</b> <span style="${SM}">${esc(q.topic)} ·</span> ${esc(q.q)}</p>`).join("")))

  /* approach */
  if (a.approach.length) out.push(section("Cómo plantear la propuesta", bullets(a.approach.map(esc))))

  /* client + needs + notes */
  out.push(section("Cliente", table([
    ["Nombre", s.contact.name], ["Correo", s.contact.email], ["Empresa", s.contact.company], ["WhatsApp / teléfono", s.contact.phone],
    ["Prefiere contacto por", findOpt(CHANNELS, s.contact.channel)?.label.es ?? "—"],
  ].map(([k, v]) => `<tr><td width="40%" style="padding:4px 0;${SM}">${esc(k)}</td><td style="padding:4px 0;font-weight:600;">${esc(v || "—")}</td></tr>`).join(""))))
  if (e?.needs.length) out.push(section("Lo que necesitará el cliente", bullets(e.needs.map((o) => esc(o.es)))))
  if (s.contact.notes.trim()) out.push(section("Notas del cliente", `<div style="">${nl2br(s.contact.notes.trim().slice(0, 1500))}${s.contact.notes.trim().length > 1500 ? "…" : ""}</div>`))

  return `<tr><td style="padding:0;font-family:${SANS};font-size:14px;line-height:1.55;color:${C.ink};">${table(out.join(""))}</td></tr>`
}

/**
 * Short notice for Daniel: who, what for, and the button to the panel.
 * The complete quote lives in /admin, so this stays one screen long.
 */
export function noticeHtml(s: QuoteState, e: Estimate | null, a: Analysis, ref: string, url: string): string {
  const goals = s.goals.map((g) => findOpt(GOALS, g)?.label.es).filter(Boolean).join(", ")
  const when = `${findOpt(DEADLINE, s.deadline)?.label.es ?? "Sin definir"}${s.deadline === "date" && s.date ? ` (${s.date})` : ""}`
  const purpose = s.pitch.trim()
  const high = a.risks.filter((r) => r.level === "alta").length
  const rows: [string, string][] = [
    ["Para quién", [s.contact.name, s.contact.company].filter(Boolean).join(" · ")],
    ["Propósito", goals || "Sin definir"],
    ...(s.audience.trim() ? [["Su público", s.audience.trim().slice(0, 160)] as [string, string]] : []),
    ["Fecha deseada", when],
    ...(e ? [["Esfuerzo estimado", `${e.weeks[0]}–${e.weeks[1]} semanas · ${e.tier.label.es.toLowerCase()}`] as [string, string]] : []),
    ["Claridad del brief", `${a.readiness.score}/100${high ? ` · ${high} ${high === 1 ? "alerta importante" : "alertas importantes"}` : ""}`],
    ["Prefiere contacto por", `${findOpt(CHANNELS, s.contact.channel)?.label.es ?? "Correo"} · ${s.contact.channel === "whatsapp" && s.contact.phone ? s.contact.phone : s.contact.email}`],
  ]
  return `<tr><td style="padding:28px 28px 30px;font-family:${SANS};font-size:14px;line-height:1.55;color:${C.ink};">
    ${label(`Nueva cotización · ${ref}`)}
    <div style="font-family:${DISP};font-size:32px;line-height:1;font-weight:800;text-transform:uppercase;color:${C.ink};">${esc(productName(s.type, "es"))}</div>
    ${purpose ? `<p style="margin:14px 0 0;font-size:15px;font-style:italic;color:${C.ink};">“${esc(purpose.slice(0, 280))}${purpose.length > 280 ? "…" : ""}”</p>` : ""}
    <div style="margin:20px 0 24px;border-top:1px solid ${C.line};">${table(rows.map(([k, v]) => `<tr><td width="38%" style="padding:9px 0;border-bottom:1px solid ${C.line};vertical-align:top;${SM}">${esc(k)}</td><td style="padding:9px 0;border-bottom:1px solid ${C.line};color:${C.ink};font-family:${SANS};font-weight:600;">${esc(v)}</td></tr>`).join(""))}</div>
    <a href="${esc(url)}" style="display:inline-block;padding:15px 24px;background:${C.acc};color:#FFFFFF;font-weight:700;text-decoration:none;">Entrar y ver la cotización completa</a>
    <p style="margin:14px 0 0;${SM}">En el panel están todas sus respuestas, el análisis, las alertas, las preguntas para la llamada y un borrador de respuesta.</p>
  </td></tr>`
}

/** Plain contact message, same shell. */
export function contactHtml(message: string): string {
  return `<tr><td style="padding:26px 28px 28px;">
    ${label("Mensaje")}
    <div style="padding:16px 18px;border-left:3px solid ${C.acc};background:${C.soft};font-family:${SANS};font-size:15px;line-height:1.7;color:${C.ink};">${nl2br(message)}</div>
  </td></tr>`
}
