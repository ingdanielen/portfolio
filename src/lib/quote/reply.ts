import type { Analysis } from "./analysis"
import { FEATURES, GOALS, findOpt, productName } from "./catalog"
import type { Estimate } from "./estimate"
import type { Lang, QuoteState } from "./types"

const list = (xs: string[], and: string) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${and} ${xs[xs.length - 1]}`)
const lower = (v: string) => (/^[A-ZÁÉÍÓÚÑ]{2}/.test(v) ? v : v.charAt(0).toLowerCase() + v.slice(1))

/** The options are written in the client's voice ("mi marca"); in a reply to them it is "tu marca". */
const toYou = (v: string) => v.replace(/\bmi(s?)\b/g, "tu$1").replace(/\bmy\b/g, "your")

/** First answer to the client, ready to edit. In the client's language. */
export function replyDraft(s: QuoteState, e: Estimate, a: Analysis, lang: Lang, ref: string): { subject: string; body: string } {
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const first = s.contact.name.trim().split(/\s+/)[0]
  const type = lower(productName(s.type, lang))
  const goals = s.goals.map((g) => findOpt(GOALS, g)?.label[lang]).filter((x): x is string => !!x).map(lower).map(toYou)
  const feats = FEATURES.filter((f) => s.features.includes(f.id)).slice(0, 6).map((f) => toYou(lower(f.label[lang])))
  // the analysis is written in Spanish; for English clients the open points come from the bilingual estimate
  const asks = lang === "es" ? a.questions.slice(0, 4).map((q) => q.q) : e.open.slice(0, 4).map((o) => o.en)
  const out = [
    T(`Hola, ${first}:`, `Hi ${first},`), "",
    T(`Gracias por contarme tu proyecto${s.contact.company ? ` para ${s.contact.company}` : ""}. Ya leí tu brief completo (${ref}) y esto es lo que entendí:`,
      `Thank you for telling me about your project${s.contact.company ? ` for ${s.contact.company}` : ""}. I've read your full brief (${ref}), and this is what I understood:`), "",
    `- ${T("Qué necesitas", "What you need")}: ${type}`,
    ...(goals.length ? [`- ${T("Para qué", "What for")}: ${list(goals, T("y", "and"))}`] : []),
    ...(feats.length ? [`- ${T("Lo que debe tener", "What it should have")}: ${list(feats, T("y", "and"))}`] : []),
    `- ${T("Esfuerzo aproximado", "Rough effort")}: ${T(`entre ${e.weeks[0]} y ${e.weeks[1]} semanas`, `${e.weeks[0]} to ${e.weeks[1]} weeks`)}`,
    ...(e.deadlineRisk ? ["", T("La fecha que tienes en mente es ajustada para todo el alcance. Podemos lanzar primero lo esencial y sumar el resto por etapas.", "The date you have in mind is tight for the full scope. We can launch the essentials first and add the rest in stages.")] : []),
    ...(asks.length ? ["", T("Para prepararte una propuesta precisa, me ayudaría saber:", "To prepare an accurate proposal, it would help me to know:"), "", ...asks.map((q, i) => `${i + 1}. ${q}`)] : []),
    "", T("¿Te queda bien una llamada de 20 minutos esta semana? Dime qué día y hora prefieres.", "Would a 20-minute call this week work for you? Tell me which day and time you prefer."), "",
    T("Un saludo,", "Best,"), "Daniel Ricardo Escorcia",
  ]
  return { subject: T(`Tu proyecto: ${type} (${ref})`, `Your project: ${type} (${ref})`), body: out.join("\n") }
}
