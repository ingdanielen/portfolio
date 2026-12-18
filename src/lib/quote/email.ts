import {
  BRAND, CONTENT_KINDS, CONTENT_READY, DEADLINE, DESIGN_LEVEL, DOMAIN, FEATURES, GOALS, HOSTING, MAINTENANCE, PLATFORMS,
  PRIORITIES, ROLLOUT, SCOPE, STATUS, findOpt, productName,
} from "./catalog"
import type { Estimate } from "./estimate"
import { CHANNELS } from "./catalog"
import type { Lang, QuoteState } from "./types"

/* ════════════════════════════════════════════════════════════
   HTML body for the EmailJS template ({{{content_html}}}).
   Email-client safe: tables + inline styles only.
   EVERY value that comes from the visitor goes through esc().
   ════════════════════════════════════════════════════════════ */

const C = {
  ink: "#E9EDF5", fg2: "#8A90A2", line: "#262B38", bg: "#090B10", card: "#10131B", soft: "#161A24", acc: "#4C66FF", warn: "#E0A21B",
}
const DISP = "'Bricolage Grotesque','Arial Narrow',Arial,Helvetica,sans-serif"
const SANS = "'DM Sans',Arial,Helvetica,sans-serif"
const MONO = "'JetBrains Mono',Consolas,'Courier New',monospace"

export const esc = (v: unknown) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")

const nl2br = (v: string) => esc(v).replace(/\r?\n/g, "<br>")

const label = (t: string) =>
  `<div style="font-family:${MONO};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${C.acc};margin:0 0 10px;">— ${esc(t)}</div>`

const section = (title: string, inner: string) =>
  `<tr><td style="padding:22px 28px;border-top:1px solid ${C.line};">${label(title)}${inner}</td></tr>`

const rows = (pairs: [string, string][]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${pairs
    .map(([k, v]) => `<tr><td width="42%" style="padding:6px 0;font-family:${SANS};font-size:13px;color:${C.fg2};vertical-align:top;">${esc(k)}</td><td style="padding:6px 0;font-family:${SANS};font-size:14px;font-weight:600;color:${C.ink};vertical-align:top;">${esc(v || "—")}</td></tr>`)
    .join("")}</table>`

const chips = (items: string[]) =>
  items.length
    ? items.map((t) => `<span style="display:inline-block;margin:0 6px 6px 0;padding:6px 11px;border:1px solid ${C.line};border-radius:999px;font-family:${SANS};font-size:12.5px;color:${C.ink};background:${C.soft};">${esc(t)}</span>`).join("")
    : `<span style="font-family:${SANS};font-size:13px;color:${C.fg2};">—</span>`

const list = (items: string[], dashed = false) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items
    .map((t) => `<tr><td width="18" style="padding:5px 0;vertical-align:top;"><div style="width:8px;height:2px;background:${dashed ? C.warn : C.acc};margin-top:9px;"></div></td><td style="padding:5px 0;font-family:${SANS};font-size:14px;line-height:1.5;color:${C.ink};">${esc(t)}</td></tr>`)
    .join("")}</table>`

/** Rich brief for a quote. */
export function briefHtml(s: QuoteState, e: Estimate | null, lang: Lang, ref: string): string {
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const L = <X extends { label: { es: string; en: string } }>(o: X | undefined) => o?.label[lang] ?? "—"
  const t = s.type
  const out: string[] = []

  // headline card
  out.push(`<tr><td style="padding:26px 28px 8px;">
    ${label(`${T("Brief", "Brief")} · ${ref}`)}
    <div style="font-family:${DISP};font-size:34px;line-height:1;font-weight:800;text-transform:uppercase;letter-spacing:-0.5px;color:${C.ink};">${esc(productName(t, lang))}</div>
    ${s.pitch ? `<div style="margin-top:14px;padding:12px 14px;border-left:3px solid ${C.acc};background:${C.soft};font-family:${SANS};font-size:14px;line-height:1.6;color:${C.ink};font-style:italic;">“${esc(s.pitch)}”</div>` : ""}
  </td></tr>`)

  // estimate strip
  if (e) {
    const total = e.phases.reduce((a, p) => a + p.weeks, 0) || 1
    const shades = [C.acc, "#3F55D6", "#3447B0", "#2A3A8C", "#212E6B"]
    out.push(`<tr><td style="padding:16px 28px 22px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${C.line};background:${C.soft};">
        <tr>
          <td width="50%" style="padding:16px;border-right:1px solid ${C.line};vertical-align:top;">
            <div style="font-family:${MONO};font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${C.fg2};">${T("Complejidad", "Complexity")}</div>
            <div style="font-family:${DISP};font-size:26px;font-weight:800;text-transform:uppercase;color:${C.ink};margin-top:6px;">${esc(e.tier.label[lang])}</div>
          </td>
          <td width="50%" style="padding:16px;vertical-align:top;">
            <div style="font-family:${MONO};font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${C.fg2};">${T("Esfuerzo estimado", "Estimated effort")}</div>
            <div style="font-family:${DISP};font-size:26px;font-weight:800;color:${C.acc};margin-top:6px;">${e.weeks[0]}–${e.weeks[1]} <span style="font-size:13px;color:${C.fg2};font-weight:600;">${T("semanas", "weeks")}</span></div>
          </td>
        </tr>
        <tr><td colspan="2" style="padding:0 16px 14px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            ${e.phases.map((p, i) => `<td width="${Math.max(8, Math.round((p.weeks / total) * 100))}%" style="height:6px;background:${shades[i]};font-size:0;line-height:0;">&nbsp;</td>`).join("")}
          </tr></table>
          <div style="margin-top:8px;font-family:${SANS};font-size:11.5px;line-height:1.7;color:${C.fg2};">
            ${e.phases.map((p) => `${esc(p.label[lang])} ~${p.weeks} ${T("sem", "wk")}`).join(" &nbsp;·&nbsp; ")}
          </div>
        </td></tr>
      </table>
      ${e.deadlineRisk ? `<div style="margin-top:10px;padding:10px 12px;border:1px solid #6B5420;background:#221C0E;font-family:${SANS};font-size:13px;color:${C.ink};">⚠ ${T("La fecha deseada es más corta que el esfuerzo estimado: proponer lanzamiento por etapas.", "Desired date is shorter than the estimated effort: propose a staged launch.")}</div>` : ""}
      <div style="margin-top:8px;font-family:${MONO};font-size:9px;letter-spacing:1px;text-transform:uppercase;color:${C.fg2};">${T("Orientativo · no es un precio", "Orientative · not a price")}</div>
    </td></tr>`)
  }

  out.push(section(T("Cliente", "Client"), rows([
    [T("Empresa", "Company"), s.contact.company],
    [T("WhatsApp / teléfono", "WhatsApp / phone"), s.contact.phone],
    [T("Prefiere contacto por", "Prefers contact via"), L(findOpt(CHANNELS, s.contact.channel))],
  ])))

  out.push(section(T("Proyecto", "Project"), rows([
    [T("Objetivos", "Goals"), s.goals.map((g) => L(findOpt(GOALS, g))).join(", ")],
    [T("Sector", "Industry"), s.industry],
    ...(t ? SCOPE.filter((q) => q.types.includes(t)).map((q) => [q.title[lang].replace(/^¿|\?$/g, ""), L(findOpt(q.options, s.scope[q.id]))] as [string, string]) : []),
    ...((t === "mobile" || t === "desktop") ? [[T("Plataformas", "Platforms"), s.platforms.map((p) => L(findOpt(PLATFORMS[t].options, p))).join(", ")] as [string, string]] : []),
  ])))

  out.push(section(T("Funciones", "Features"), chips(FEATURES.filter((f) => s.features.includes(f.id)).map((f) => f.label[lang]))))

  out.push(section(T("Diseño y contenido", "Design and content"), rows([
    [T("Marca", "Brand"), L(findOpt(BRAND, s.brand))],
    [T("Nivel de diseño", "Design level"), L(findOpt(DESIGN_LEVEL, s.designLevel))],
    ...CONTENT_KINDS.map((k) => [k.label[lang], L(findOpt(CONTENT_READY, s.content[k.id]))] as [string, string]),
    ...(s.references.trim() ? [[T("Referencias", "References"), s.references.trim()] as [string, string]] : []),
  ])))

  out.push(section(T("Técnico y tiempos", "Technical and timing"), rows([
    [T("Punto de partida", "Starting point"), L(findOpt(STATUS, s.status))],
    [T("Dominio", "Domain"), L(findOpt(DOMAIN, s.domain))],
    ["Hosting", L(findOpt(HOSTING, s.hosting))],
    [T("Mantenimiento", "Maintenance"), L(findOpt(MAINTENANCE, s.maintenance))],
    ...(s.integrations.trim() ? [[T("Integraciones", "Integrations"), s.integrations.trim()] as [string, string]] : []),
    [T("Fecha deseada", "Desired date"), `${L(findOpt(DEADLINE, s.deadline))}${s.deadline === "date" && s.date ? ` · ${s.date}` : ""}`],
    [T("Prioridades", "Priorities"), s.priorities.map((p) => L(findOpt(PRIORITIES, p))).join(" + ")],
    [T("Lanzamiento", "Rollout"), L(findOpt(ROLLOUT, s.rollout))],
  ])))

  if (e?.open.length) out.push(section(T("Por definir juntos", "To define together"), list(e.open.map((o) => o[lang]), true)))
  if (e) out.push(section(T("Lo que necesitará el cliente", "What the client will need"), list(e.needs.map((o) => o[lang]))))
  if (s.contact.notes.trim()) out.push(section(T("Notas del cliente", "Client notes"), `<div style="font-family:${SANS};font-size:14px;line-height:1.6;color:${C.ink};">${nl2br(s.contact.notes.trim())}</div>`))

  return out.join("")
}

/** Plain contact message, same shell. */
export function contactHtml(message: string): string {
  return `<tr><td style="padding:26px 28px 28px;">
    ${label("Mensaje")}
    <div style="padding:16px 18px;border-left:3px solid ${C.acc};background:${C.soft};font-family:${SANS};font-size:15px;line-height:1.7;color:${C.ink};">${nl2br(message)}</div>
  </td></tr>`
}
