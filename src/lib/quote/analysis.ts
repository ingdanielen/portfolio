import {
  BRAND, CONTENT_KINDS, CONTENT_READY, DEADLINE, DESIGN_LEVEL, DOMAIN, FEATURES, FOLLOWUPS, GOALS, HOSTING, INDUSTRIES,
  MAINTENANCE, PLATFORMS, PRIORITIES, ROLLOUT, SCOPE, STATUS, findOpt, productName,
} from "./catalog"
import type { Estimate } from "./estimate"
import { blueprint } from "./coach"
import { EXAMPLES } from "./infer"
import type { ProductType, QuoteState } from "./types"

/* ════════════════════════════════════════════════════════════
   Internal analysis for Daniel — always in Spanish, never shown to
   the client. Turns raw answers into: what each one means
   technically, what it implies, what contradicts what, what to ask,
   and how to shape the proposal. 100 % local rules, no paid AI.
   ════════════════════════════════════════════════════════════ */

export type RiskLevel = "alta" | "media" | "baja"
export type PitchSource = "propia" | "ejemplo" | "basada-en-ejemplo" | "vacía"

export interface Analysis {
  pitchSource: PitchSource
  summary: string[]
  readiness: { score: number; label: string; note: string }
  interpretation: { area: string; items: { q: string; a: string; meaning: string }[] }[]
  implied: { title: string; why: string }[]
  risks: { level: RiskLevel; title: string; detail: string }[]
  sitemap: { title: string; note: string; items: { name: string; purpose: string }[] }
  stack: { layer: string; choice: string; why: string }[]
  phases: { name: string; weeks: string; items: string[] }[]
  questions: { topic: string; q: string }[]
  approach: string[]
}

/* ─── text helpers ─── */
const norm = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim()
const join = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`)
const clip = (v: string, n = 400) => (v.length > n ? `${v.slice(0, n).trimEnd()}…` : v)
const lc = (v: string) => v.charAt(0).toLowerCase() + v.slice(1)
const es = (o: { label: { es: string } } | undefined) => o?.label.es ?? "—"

function pitchSource(pitch: string): PitchSource {
  const p = norm(pitch)
  if (!p) return "vacía"
  for (const ex of EXAMPLES) {
    for (const v of [norm(ex.es), norm(ex.en)]) {
      if (p === v) return "ejemplo"
      const words = v.split(" ").filter((w) => w.length > 3)
      const hit = words.filter((w) => p.includes(w)).length / (words.length || 1)
      if (hit >= 0.7) return "basada-en-ejemplo"
    }
  }
  return "propia"
}

const GOAL_SAY: Record<string, string> = {
  sell: "vender en línea", leads: "conseguir clientes o contactos", brand: "mostrar su marca o trabajo", inform: "informar o educar",
  automate: "automatizar procesos internos", manage: "gestionar clientes o usuarios", booking: "recibir reservas o citas", community: "crear una comunidad",
}
const goalSay = (g: string) => GOAL_SAY[g] ?? lc(es(findOpt(GOALS, g)))
const joinOr = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} o ${xs[xs.length - 1]}`)

const industryEs = (v: string) => INDUSTRIES.find((i) => i.es === v || i.en === v)?.es ?? v

/* ─── meaning tables ─── */
const TYPE: Record<ProductType, { noun: string; meaning: string }> = {
  landing: { noun: "una landing page", meaning: "Una sola página de conversión con un objetivo y un llamado a la acción principal. Se construye estática (Next.js) para cargar en menos de 2 s; el peso está en el copy, la jerarquía visual y la medición de conversiones (eventos GA4, píxel de Meta)." },
  website: { noun: "un sitio web", meaning: "Sitio multipágina de presentación: arquitectura de información, navegación, plantillas reutilizables por tipo de página y SEO por página. Generación estática/ISR en Next.js; CMS si el cliente va a editar." },
  ecommerce: { noun: "una tienda online", meaning: "Catálogo, carrito, checkout, pasarela de pagos, gestión de pedidos, inventario, envíos y correos transaccionales. Decisión clave: plataforma (Shopify/WooCommerce) o headless a medida." },
  webapp: { noun: "una aplicación web", meaning: "Producto con usuarios, base de datos y lógica de negocio: autenticación, roles, CRUD, API/backend, base de datos gestionada (Supabase/Postgres) y despliegue con entornos." },
  mobile: { noun: "una app móvil", meaning: "App multiplataforma (React Native/Expo o Flutter): backend propio, notificaciones push, publicación y revisión en App Store y Google Play (cuentas de desarrollador a nombre del cliente)." },
  desktop: { noun: "una app de escritorio", meaning: "App instalable (Tauri/Electron): empaquetado y firma de código por sistema operativo, auto-actualizaciones y acceso a archivos locales." },
}

const GOAL: Record<string, string> = {
  sell: "Necesita un flujo de compra completo: ficha de producto, checkout, pasarela (Wompi/Mercado Pago/Stripe), confirmaciones y comprobantes.",
  leads: "Captura de contactos: formularios con validación y anti-spam, aviso inmediato, opcionalmente a un CRM, y medición de conversiones.",
  brand: "El peso está en la dirección de arte: portafolio o galería, casos, testimonios e imágenes optimizadas (WebP/AVIF).",
  inform: "Arquitectura de contenido: blog o recursos, CMS para publicar sin programar y SEO de contenidos.",
  automate: "Digitalizar un proceso: mapear cómo se hace hoy, modelar los datos, flujos, permisos e integraciones.",
  manage: "Gestión de usuarios o clientes: cuentas, roles, panel de administración y base de datos.",
  booking: "Agenda: disponibilidad, reglas (duración, cupos, antelación), confirmaciones, recordatorios y sincronización con calendario. Si se cobra al reservar, también pagos.",
  community: "‘Comunidad’ puede ser una lista de correo, un grupo externo o un área de miembros con cuentas: el alcance cambia de forma radical según cuál sea.",
}

const FOLLOW_MEANING: Record<string, string> = {
  "sell:what:physical": "Productos físicos: inventario, variantes, costos y zonas de envío, devoluciones.",
  "sell:what:digital": "Productos digitales/cursos: entrega automática tras el pago; evaluar plataforma (Hotmart, Teachable) vs venta propia con acceso privado.",
  "sell:what:services": "Servicios: más cotización/agenda que carrito; pagos por enlace o anticipos.",
  "sell:what:tickets": "Entradas/cupos: control de aforo, código QR o confirmación, límites por fecha.",
  "leads:route:email": "Los contactos llegan al correo (EmailJS/Resend).",
  "leads:route:whatsapp": "Los contactos llegan a WhatsApp: botón con mensaje prellenado y, si escala, WhatsApp Business API.",
  "leads:route:crm": "Integración con CRM o Google Sheets vía API/webhook (HubSpot, Zoho, Sheets).",
  "brand:show:portfolio": "Portafolio: plantilla de proyecto con galería y ficha; requiere fotos de buena calidad.",
  "brand:show:services": "Servicios: una plantilla por servicio con beneficios, proceso y CTA.",
  "brand:show:story": "Historia y equipo: página Nosotros fuerte, fotos del equipo, línea de tiempo.",
  "brand:show:products": "Productos: catálogo de exhibición (sin carrito) con fichas.",
  "inform:freq:weekly": "Publicación semanal: CMS obligatorio, categorías, SEO por artículo.",
  "inform:freq:monthly": "Publicación mensual: CMS recomendado.",
  "inform:freq:rarely": "Contenido fijo: puede ir sin CMS.",
  "automate:today:sheets": "Hoy en hojas de cálculo: migrar datos e importar desde Excel/Sheets.",
  "automate:today:manual": "Hoy en papel/WhatsApp: hay que diseñar el proceso desde cero con el cliente.",
  "automate:today:software": "Hoy en otro software: evaluar integración o migración de datos.",
  "manage:who:clients": "Cuentas para clientes: registro público, recuperación de contraseña, privacidad de datos.",
  "manage:who:team": "Cuentas internas: invitaciones, roles y permisos.",
  "manage:who:both": "Dos tipos de usuario (equipo y clientes): mínimo 2 roles con vistas distintas.",
  "booking:what:one": "Citas 1 a 1: disponibilidad por persona, duración por servicio, reprogramación.",
  "booking:what:group": "Cupos en clases/eventos: aforo por sesión, lista de inscritos, fechas de cohorte.",
  "booking:what:space": "Espacios/mesas: inventario de espacios por franja horaria.",
  "booking:pay:yes": "Pago al reservar: integrar pasarela y estados de pago con la reserva.",
  "booking:pay:no": "Pago posterior: la reserva solo confirma; menos complejidad.",
  "community:kind:list": "Lista de correo: formulario conectado a Brevo/MailerLite, doble opt-in.",
  "community:kind:group": "Grupo externo: página/llamado a unirse con enlace al grupo; casi sin desarrollo.",
  "community:kind:members": "Área de miembros: cuentas, contenido privado y roles. Convierte parte del sitio en aplicación web (gran impacto en alcance).",
}

const FEATURE: Record<string, string> = {
  "contact-form": "Formulario con validación, anti-spam (honeypot/reCAPTCHA), envío por correo y evento de conversión.",
  whatsapp: "Botón flotante wa.me con mensaje prellenado según la página; medir clics como conversión.",
  newsletter: "Captura de correos conectada a Brevo/MailerLite/Mailchimp con doble opt-in y consentimiento (Ley 1581).",
  seo: "SEO técnico: metadatos por página, sitemap, robots, datos estructurados (schema.org), Core Web Vitals, Search Console y GA4.",
  i18n: "Rutas por idioma, hreflang y contenido traducido: duplica la carga de contenido.",
  notifications: "Correos transaccionales y/o push: plantillas, cola de envío y preferencias del usuario.",
  auth: "Registro e inicio de sesión (correo + Google), recuperación de contraseña y sesiones seguras (Auth.js/Supabase).",
  dashboard: "Métricas: definir KPIs, consultas agregadas y gráficas; depende de datos bien modelados.",
  uploads: "Carga de archivos a almacenamiento (S3/Supabase Storage) con límites de tamaño y tipo.",
  chat: "Mensajería en tiempo real (WebSockets/Realtime), historial, estados de lectura y moderación.",
  maps: "Google Maps/Mapbox: claves API, marcadores y geolocalización; costos por uso a partir de cierto volumen.",
  offline: "Caché local y sincronización (Service Worker/IndexedDB o SQLite) con resolución de conflictos.",
  payments: "Pasarela (Wompi/Mercado Pago/Stripe/PayU): checkout, webhooks de confirmación, estados de pago; cuenta del cliente verificada.",
  subscriptions: "Cobro recurrente: planes, renovaciones, pagos fallidos y cancelación; condiciona la pasarela.",
  booking: "Motor de reservas: disponibilidad, zonas horarias, cupos, confirmación y recordatorios — o integrar Cal.com/Calendly para ahorrar días.",
  search: "Búsqueda y filtros: índice local, o Algolia/Meilisearch para catálogos grandes.",
  cms: "CMS headless (Sanity/Payload): modelos de contenido, roles de edición y vista previa.",
  blog: "Blog con categorías, autor, SEO por artículo y RSS; requiere CMS.",
  admin: "Panel de administración: CRUD de entidades, filtros, exportes y permisos.",
  api: "Integraciones por API/webhooks: requiere documentación y credenciales; riesgo por dependencia externa.",
  ai: "Funciones con IA: definir caso de uso, proveedor, costo por uso, moderación y plan B si falla.",
}

const SCOPE_MEANING: Record<string, string> = {
  "sections:s1": "4–5 secciones: hero, beneficios, prueba social y CTA. Esfuerzo base.",
  "sections:s2": "6–8 secciones: suma oferta/precios, proceso y FAQ (~1.3× la base).",
  "sections:s3": "9 o más secciones: storytelling largo; cuidar el ritmo y el rendimiento (~1.65×).",
  "pages:p1": "1–5 páginas: Inicio, Nosotros, Servicios, Contacto. 2–3 plantillas.",
  "pages:p2": "6–10 páginas: 3–4 plantillas distintas (detalle de servicio, listado, contenido) y navegación con submenús (~1.4×).",
  "pages:p3": "11–20 páginas: arquitectura de información formal y CMS casi obligatorio (~1.9×).",
  "pages:p4": "Más de 20 páginas: portal de contenido; CMS, buscador y plan editorial (~2.6×).",
  "products:c1": "Hasta 20 productos: carga manual.",
  "products:c2": "21–100 productos: categorías y filtros; carga por CSV.",
  "products:c3": "101–500 productos: filtros por atributos, importación masiva, buscador.",
  "products:c4": "Más de 500: buscador dedicado e integración con inventario.",
  "screens:x1": "Hasta 5 pantallas: herramienta enfocada.",
  "screens:x2": "6–15 pantallas: producto completo (~1.5×).",
  "screens:x3": "16–30 pantallas: plataforma con módulos (~2.2×).",
  "screens:x4": "Más de 30: sistema grande, dividir en fases (~3×).",
  "roles:r1": "Un solo rol: todos ven lo mismo.",
  "roles:r2": "2–3 roles: vistas y permisos por rol.",
  "roles:r3": "4 o más roles: matriz de permisos detallada.",
  "users:u1": "Menos de 1.000/mes: infraestructura básica.",
  "users:u2": "1.000–10.000/mes: caché y monitoreo.",
  "users:u3": "10.000–100.000/mes: optimizar consultas, CDN y alertas.",
  "users:u4": "Más de 100.000/mes: arquitectura escalable y pruebas de carga.",
}

const BRAND_M: Record<string, [string, string]> = {
  complete: ["tiene identidad de marca completa", "Se diseña sobre su manual: pedir logo vectorial (SVG/AI), paleta, tipografías y manual. Validar que funcione en digital (contraste, favicon, versión horizontal)."],
  logo: ["solo tiene el logo", "Completar el sistema visual: paleta, tipografías y estilo de fotos/íconos (~2 días). Pedir el logo en vectorial."],
  none: ["necesita crear su marca", "Identidad previa al diseño web: logo, paleta, tipografías y mini manual (~5 días). Va antes del UX/UI."],
  unsure: ["no tiene claro el estado de su marca", "Revisar en la llamada qué activos existen."],
}
const DESIGN_M: Record<string, [string, string]> = {
  template: ["busca algo funcional y rápido", "Estructura probada o componentes adaptados a su marca; pocas rondas de diseño. Ideal cuando el plazo manda."],
  custom: ["busca diseño a medida", "UX/UI propio en Figma: moodboard, wireframes y alta fidelidad por plantilla, con 2 rondas de ajustes. Animación limitada a microinteracciones."],
  premium: ["busca diseño premium con motion", "Dirección de arte y sistema de animación (GSAP, scroll storytelling, transiciones). Requiere prototipo de motion y presupuesto de rendimiento para no castigar el SEO."],
  unsure: ["no tiene claro el nivel de diseño", "Mostrar referencias de los tres niveles en la llamada."],
}
const CONTENT_M: Record<string, Record<string, [string, string]>> = {
  texts: {
    have: ["tiene los textos", "Pedirlos por página antes de diseñar; revisar tono y SEO."],
    partial: ["tiene parte de los textos", "Completar y editar copy; definir quién escribe lo faltante."],
    need: ["necesita que le escriban los textos", "Incluir copywriting (UX writing + SEO). Es la causa nº 1 de retrasos: agendar entrevista de contenido."],
  },
  images: {
    have: ["tiene fotos", "Pedirlas en alta resolución y con derechos de uso; se optimizan a WebP/AVIF."],
    partial: ["tiene algunas fotos", "Complementar con banco de imágenes o una sesión corta."],
    need: ["necesita fotos", "Cotizar sesión fotográfica, banco de imágenes o ilustración: define gran parte del resultado visual."],
  },
  video: {
    have: ["tiene videos", "Alojar en YouTube/Vimeo/Mux, no en el hosting; preparar cortes para el hero."],
    partial: ["tiene algunos videos", "Definir qué falta y si se produce aparte."],
    need: ["necesita videos", "La producción de video va fuera del desarrollo salvo que se cotice aparte (motion o grabación)."],
  },
}
const STATUS_M: Record<string, [string, string]> = {
  new: ["construir desde cero", "Sin deuda técnica ni migración: arquitectura libre."],
  redesign: ["renovar", "Auditar lo actual: contenido reutilizable, URLs (redirecciones 301 para no perder posicionamiento), analítica y accesos. Pedir la URL."],
  migrate: ["migrar de plataforma", "Inventario y exportación de contenido (Wix/WordPress…), mapa de redirecciones y preservar SEO (~4 días adicionales)."],
}
const DOMAIN_M: Record<string, [string, string]> = {
  have: ["ya tiene dominio", "Pedir acceso al registrador para el DNS; cuidar los registros de correo (MX) para no romperlos."],
  need: ["necesita comprar el dominio", "Proponer opciones (.com/.co), comprarlo a nombre del cliente (~USD 12–40/año) y configurar DNS + HTTPS."],
  unsure: ["no sabe qué es un dominio", "Explicarlo, gestionar la compra y asegurar que quede a su nombre."],
}
const HOSTING_M: Record<string, [string, string]> = {
  have: ["ya tiene hosting", "Verificar compatibilidad: un hosting compartido (cPanel) no corre Next.js con servidor; en ese caso usar Vercel y dejar el actual solo para correo."],
  need: ["quiere que tú gestiones el hosting", "Desplegar en Vercel; definir quién paga la cuenta y entregar accesos."],
  unsure: ["no sabe qué es hosting", "Explicarlo; por defecto Vercel + dominio propio. Dejar claro el costo recurrente en la propuesta."],
}
const MAINT_M: Record<string, [string, string]> = {
  monthly: ["quiere acompañamiento mensual", "Plan mensual (actualizaciones, respaldos, monitoreo, horas de mejoras): ingreso recurrente, inclúyelo en la propuesta."],
  ondemand: ["quiere soporte solo cuando lo necesite", "Bolsa de horas o tarifa por solicitud. Entregar CMS o capacitación para que los cambios de texto no dependan de ti."],
  none: ["manejará el sitio por su cuenta", "Documentación, capacitación y CMS; acordar una garantía post-lanzamiento (p. ej. 30 días)."],
  unsure: ["no ha decidido el mantenimiento", "Presentar opciones en la propuesta."],
}
const DEADLINE_SAY: Record<string, string> = { asap: "lo antes posible", "1m": "en 1 mes", "3m": "en 2–3 meses", flex: "sin fecha fija", date: "para una fecha concreta" }
const ROLLOUT_M: Record<string, [string, string]> = {
  all: ["todo de una vez", "Un solo lanzamiento: más riesgo si el plazo es corto."],
  phases: ["por etapas (MVP)", "Permite proponer una Fase 1 acotada para cumplir la fecha y una Fase 2 con el resto."],
  unsure: ["sin definir cómo lanzar", "Recomendar etapas si el plazo es corto."],
}

const INDUSTRY_M: Record<string, string> = {
  Salud: "Datos sensibles de pacientes (habeas data), agenda de citas, recordatorios; cuidado con afirmaciones médicas.",
  "Educación": "Suele implicar inscripciones o venta de cursos, fechas de cohorte, testimonios de estudiantes y a veces una plataforma de aprendizaje (Hotmart, Teachable, Thinkific, Moodle): decidir si el curso vive en el sitio o fuera.",
  Restaurantes: "Menú actualizable, reservas, pedidos a domicilio (WhatsApp/Rappi), ubicación, horarios y fotos de calidad.",
  Inmobiliaria: "Listado de inmuebles con filtros, ficha con galería y mapa, leads por inmueble; posible integración con portales.",
  "Moda / retail": "Catálogo visual, tallas/variantes, inventario, envíos y devoluciones.",
  "Servicios profesionales": "Autoridad y confianza: casos, testimonios, perfiles del equipo, agenda de llamadas y captación de leads.",
  "Tecnología": "Producto/SaaS: funcionalidades, precios, documentación y registro o demo.",
  "Eventos / música": "Calendario de eventos, boletería (externa o propia), galería multimedia y prensa.",
  "ONG / fundación": "Donaciones (incluso recurrentes), transparencia e informes, voluntariado e historias de impacto.",
}

const deadlineWeeks = (s: QuoteState): number | null => {
  if (s.deadline === "asap") return 3
  if (s.deadline === "1m") return 4.3
  if (s.deadline === "3m") return 11
  if (s.deadline === "date" && s.date) return Math.max(0, (new Date(s.date).getTime() - Date.now()) / (7 * 864e5))
  return null
}

/* ════════════════════════════════════════════════════════════ */

export function analyze(s: QuoteState, e: Estimate | null): Analysis {
  const t = s.type
  const has = (f: string) => s.features.includes(f)
  const goal = (g: string) => s.goals.includes(g)
  const fu = (g: string, q: string) => s.followups[`${g}:${q}`]
  const src = pitchSource(s.pitch)
  const ownText = norm([src === "propia" ? s.pitch : "", s.contact.notes, s.references, s.audience, s.currentPain].join(" "))
  const anyText = norm([s.pitch, s.contact.notes, s.references, s.audience].join(" "))
  const ind = industryEs(s.industry.trim())
  const course = /\bcurso|clase|taller|academia|diplomado|mentoria|bootcamp/.test(ownText) || (/\bcurso/.test(anyText) && ind === "Educación")
  const motionWanted = /animaci|impactant|motion|efectos|interactiv/.test(anyText)
  const dw = deadlineWeeks(s)
  const contentMissing = CONTENT_KINDS.filter((k) => !s.content[k.id]).map((k) => lc(k.label.es))
  const isSite = t === "landing" || t === "website" || t === "ecommerce"

  /* ── summary ── */
  const summary: string[] = []
  const who = `${s.contact.name.trim() || "El cliente"}${s.contact.company.trim() ? ` (${s.contact.company.trim()}${ind ? ` · ${lc(ind)}` : ""})` : ind ? ` (sector ${lc(ind)})` : ""}`
  if (t) {
    const statusVerb = s.status === "redesign" ? `renovar ${TYPE[t].noun.replace(/^una? /, "su ")} actual` : s.status === "migrate" ? `migrar de plataforma ${TYPE[t].noun.replace(/^una? /, "su ")}` : s.status === "new" ? `construir desde cero ${TYPE[t].noun}` : `crear ${TYPE[t].noun}`
    const size = SCOPE.filter((q) => q.types.includes(t)).map((q) => findOpt(q.options, s.scope[q.id])).filter((o) => o && !o.unsure).map((o) => lc(o!.label.es))
    const goals = s.goals.map(goalSay)
    summary.push(`${who} quiere ${statusVerb}${size.length ? ` (${join(size)})` : ""}${goals.length ? ` con ${goals.length === 1 ? "un objetivo" : `${goals.length} objetivos`}: ${join(goals)}` : ""}.`)
  }
  if (s.audience.trim()) summary.push(`Su público: “${clip(s.audience.trim(), 300)}”.`)
  const feats = FEATURES.filter((f) => has(f.id)).map((f) => lc(f.label.es))
  summary.push(feats.length ? `Pidió explícitamente: ${join(feats)}.` : "No eligió funciones adicionales.")
  const design: string[] = []
  if (s.brand) design.push(BRAND_M[s.brand]?.[0] ?? "")
  if (s.designLevel) design.push(DESIGN_M[s.designLevel]?.[0] ?? "")
  const cont = CONTENT_KINDS.map((k) => CONTENT_M[k.id][s.content[k.id]]?.[0]).filter(Boolean) as string[]
  if (design.length || cont.length) summary.push(`${design.length ? `En diseño, ${join(design.filter(Boolean))}` : ""}${design.length && cont.length ? "; en contenido, " : cont.length ? "En contenido, " : ""}${join(cont)}${contentMissing.length ? `${cont.length || design.length ? "; " : ""}no respondió sobre ${join(contentMissing)}` : ""}.`)
  const timing: string[] = []
  if (s.deadline) timing.push(`lo quiere ${DEADLINE_SAY[s.deadline]}${s.deadline === "date" && s.date ? ` (${s.date})` : ""}`)
  if (s.priorities.length) timing.push(`prioriza ${join(s.priorities.map((p) => lc(es(findOpt(PRIORITIES, p)))))}`)
  if (s.rollout) timing.push(`prefiere lanzar ${ROLLOUT_M[s.rollout]?.[0] ?? ""}`)
  if (timing.length) summary.push(`${timing.join(", ").replace(/^./, (c) => c.toUpperCase())}.`)
  const tech = [s.domain && DOMAIN_M[s.domain]?.[0], s.hosting && HOSTING_M[s.hosting]?.[0], s.maintenance && MAINT_M[s.maintenance]?.[0]].filter(Boolean) as string[]
  if (tech.length) summary.push(`En lo técnico ${join(tech)}.`)
  if (src === "ejemplo") summary.push(`Ojo: la frase de descripción es uno de los ejemplos del formulario, no la escribió el cliente.`)
  if (src === "basada-en-ejemplo") summary.push(`La descripción parte de un ejemplo del formulario con pocos cambios.`)

  /* ── interpretation by area ── */
  const interpretation: Analysis["interpretation"] = []
  const proj: { q: string; a: string; meaning: string }[] = []
  if (t) proj.push({ q: "Tipo", a: productName(t, "es"), meaning: TYPE[t].meaning })
  s.goals.forEach((g) => {
    const extra = (FOLLOWUPS[g] ?? []).map((q) => {
      const a = s.followups[`${g}:${q.id}`]
      return a ? FOLLOW_MEANING[`${g}:${q.id}:${a}`] ?? `${q.title.es} ${es(findOpt(q.options, a))}` : null
    }).filter(Boolean)
    const answers = (FOLLOWUPS[g] ?? []).map((q) => es(findOpt(q.options, s.followups[`${g}:${q.id}`]))).filter((x) => x !== "—")
    proj.push({ q: `Objetivo`, a: `${es(findOpt(GOALS, g))}${answers.length ? ` → ${answers.join(" · ")}` : ""}`, meaning: [GOAL[g], ...extra].join(" ") })
  })
  if (ind) proj.push({ q: "Sector", a: ind, meaning: INDUSTRY_M[ind] ?? "Sector fuera de la lista: preguntar por referentes y particularidades." })
  proj.push({ q: "Público", a: clip(s.audience.trim()) || "No lo describió", meaning: s.audience.trim() ? "Usar para tono, jerarquía y llamados a la acción." : "Sin público definido es difícil priorizar contenido y CTA: preguntarlo." })
  if (t) SCOPE.filter((q) => q.types.includes(t)).forEach((q) => {
    const a = s.scope[q.id]
    proj.push({ q: q.title.es.replace(/^¿|\?$/g, ""), a: es(findOpt(q.options, a)), meaning: a === "unsure" ? "No lo sabe: definir en la llamada." : SCOPE_MEANING[`${q.id}:${a}`] ?? "—" })
  })
  if ((t === "mobile" || t === "desktop") && s.platforms.length) proj.push({ q: "Plataformas", a: s.platforms.map((p) => es(findOpt(PLATFORMS[t].options, p))).join(", "), meaning: s.platforms.length > 1 ? "Una base de código, pero pruebas y publicación por plataforma (~+20 %)." : "Una sola plataforma." })
  interpretation.push({ area: "Proyecto", items: proj })

  interpretation.push({
    area: "Funciones",
    items: FEATURES.filter((f) => has(f.id)).map((f) => ({ q: f.label.es, a: ["", "ligera", "media", "pesada"][f.weight], meaning: FEATURE[f.id] ?? f.desc.es })),
  })

  const dis: { q: string; a: string; meaning: string }[] = []
  if (s.brand) dis.push({ q: "Marca", a: es(findOpt(BRAND, s.brand)), meaning: BRAND_M[s.brand]?.[1] ?? "" })
  if (s.designLevel) dis.push({ q: "Nivel de diseño", a: es(findOpt(DESIGN_LEVEL, s.designLevel)), meaning: DESIGN_M[s.designLevel]?.[1] ?? "" })
  CONTENT_KINDS.forEach((k) => {
    const a = s.content[k.id]
    dis.push({ q: k.label.es, a: a ? es(findOpt(CONTENT_READY, a)) : "Sin responder", meaning: a ? CONTENT_M[k.id][a]?.[1] ?? "" : "No respondió: el contenido es lo que más retrasa; confirmarlo." })
  })
  dis.push({ q: "Referencias", a: clip(s.references.trim()) || "Ninguna", meaning: s.references.trim() ? "Revisar antes de la llamada y preguntar qué le gusta de cada una." : "Sin referencias: pedir 2–3 sitios que le gusten para alinear expectativas visuales." })
  interpretation.push({ area: "Diseño y contenido", items: dis })

  const tec: { q: string; a: string; meaning: string }[] = []
  if (s.status) tec.push({ q: "Punto de partida", a: es(findOpt(STATUS, s.status)), meaning: STATUS_M[s.status]?.[1] ?? "" })
  if (s.status === "redesign" || s.status === "migrate") {
    tec.push({ q: "Sitio actual", a: clip(s.currentUrl.trim(), 200) || "No la indicó", meaning: s.currentUrl.trim() ? "Auditar antes de la llamada: estructura, contenido, velocidad (PageSpeed) y posicionamiento." : "Pedir la URL para auditar antes de proponer." })
    if (s.currentPain.trim()) tec.push({ q: "Lo que no funciona hoy", a: clip(s.currentPain.trim()), meaning: "Convertirlo en criterios de éxito de la propuesta." })
  }
  if (s.domain) tec.push({ q: "Dominio", a: es(findOpt(DOMAIN, s.domain)), meaning: DOMAIN_M[s.domain]?.[1] ?? "" })
  if (s.hosting) tec.push({ q: "Hosting", a: es(findOpt(HOSTING, s.hosting)), meaning: HOSTING_M[s.hosting]?.[1] ?? "" })
  if (s.maintenance) tec.push({ q: "Mantenimiento", a: es(findOpt(MAINTENANCE, s.maintenance)), meaning: MAINT_M[s.maintenance]?.[1] ?? "" })
  if (s.integrations.trim()) tec.push({ q: "Integraciones", a: clip(s.integrations.trim()), meaning: "Confirmar si cada herramienta tiene API y quién da las credenciales." })
  interpretation.push({ area: "Técnico", items: tec })

  const tim: { q: string; a: string; meaning: string }[] = []
  if (s.deadline) tim.push({
    q: "Fecha deseada",
    a: `${es(findOpt(DEADLINE, s.deadline))}${s.deadline === "date" && s.date ? ` · ${s.date}` : ""}`,
    meaning: dw !== null && e ? `≈${String(Math.round(dw * 10) / 10).replace(".", ",")} semanas disponibles frente a ${e.weeks[0]}–${e.weeks[1]} estimadas.${dw < e.weeks[0] ? " No alcanza para todo el alcance." : dw < e.weeks[1] ? " Alcanza solo si todo sale bien: ajustado." : " Hay margen."}` : "Sin fecha fija: se puede priorizar la calidad.",
  })
  if (s.priorities.length) tim.push({ q: "Prioridades", a: s.priorities.map((p) => es(findOpt(PRIORITIES, p))).join(" + "), meaning: s.priorities.length >= 2 ? "Eligió dos vértices del triángulo: el tercero (" + (["speed", "quality", "scope"].filter((x) => !s.priorities.includes(x)).map((x) => lc(es(findOpt(PRIORITIES, x)))).join(", ") || "ninguno") + ") es lo que cede." : `Lo que no cede: ${lc(es(findOpt(PRIORITIES, s.priorities[0])))}. Lo demás es negociable.` })
  if (s.rollout) tim.push({ q: "Lanzamiento", a: es(findOpt(ROLLOUT, s.rollout)), meaning: ROLLOUT_M[s.rollout]?.[1] ?? "" })
  interpretation.push({ area: "Tiempos", items: tim })

  /* ── implied requirements ── */
  const implied: Analysis["implied"] = []
  if (goal("booking") && !has("booking")) implied.push({ title: "Sistema de reservas", why: "Eligió el objetivo “recibir reservas o citas” pero no la función de reservas. Opciones: integrar Cal.com/Calendly (rápido) o motor propio (+3–4 días)." })
  if (goal("booking") && fu("booking", "pay") === "yes" && !has("payments")) implied.push({ title: "Pago al reservar", why: "Dijo que se paga al reservar y no marcó pagos en línea: integrar pasarela con la reserva." })
  if (goal("sell") && !has("payments")) implied.push({ title: "Pagos en línea", why: "Quiere vender en línea pero no marcó pagos: confirmar si cobra en el sitio o por enlace/plataforma externa." })
  if (goal("community")) {
    const k = fu("community", "kind")
    if (k === "list" && !has("newsletter")) implied.push({ title: "Suscripción por correo", why: "Su comunidad es una lista de correo: formulario conectado a Brevo/MailerLite." })
    if (k === "group") implied.push({ title: "Página o bloque para unirse al grupo", why: "Comunidad en grupo externo: llamado a la acción con enlace; casi sin desarrollo." })
    if (k === "members" && !has("auth")) implied.push({ title: "Cuentas y área privada", why: "Pidió un área de miembros: requiere registro, inicio de sesión y contenido protegido. Cambia el tipo de proyecto hacia aplicación web." })
    if (!k || k === "unsure") implied.push({ title: "Definir el mecanismo de comunidad", why: "Eligió “crear una comunidad” sin ninguna función asociada (newsletter, cuentas o chat): puede ir de un simple enlace a un área de miembros." })
  }
  if (goal("inform") && !has("cms") && !has("blog") && fu("inform", "freq") !== "rarely") implied.push({ title: "CMS y blog", why: "Quiere informar o educar con contenido nuevo pero no pidió CMS ni blog." })
  if (goal("manage") && !has("auth")) implied.push({ title: "Cuentas de usuario", why: "Gestionar clientes o usuarios requiere registro e inicio de sesión." })
  if (goal("leads") && !has("contact-form") && !has("whatsapp")) implied.push({ title: "Captura de leads", why: "Quiere conseguir clientes pero no marcó formulario ni WhatsApp." })
  if (goal("automate") && !has("admin") && !has("api")) implied.push({ title: "Panel o integraciones", why: "Automatizar procesos suele requerir panel de administración o conexión con otros sistemas." })
  if (course) implied.push({ title: "Inscripción o venta del curso", why: "Menciona un curso: definir si se inscriben/pagan en el sitio (pasarela + correo de acceso) o en una plataforma externa (Hotmart/Teachable), y si hay fechas de cohorte." })
  if (isSite && (s.maintenance === "ondemand" || s.maintenance === "none") && !has("cms") && t !== "landing") implied.push({ title: "CMS para autogestión", why: "No tendrá mantenimiento mensual y no pidió CMS: cada cambio de texto dependería de ti." })
  if ((s.status === "redesign" || s.status === "migrate") && isSite) implied.push({ title: "Redirecciones 301 y analítica", why: "Al renovar un sitio existente hay que mapear las URLs viejas para no perder posicionamiento ni enlaces." })
  if (isSite) implied.push({ title: "Analítica y medición", why: "GA4 + Search Console siempre; si hay lanzamiento o pauta, píxel de Meta y UTM para medir campañas." })
  if (has("contact-form") || has("newsletter") || has("auth") || goal("booking")) implied.push({ title: "Política de privacidad y tratamiento de datos", why: "Recoge datos personales: aviso de privacidad y autorización (Ley 1581 de 2012 en Colombia)." })

  /* ── risks ── */
  const risks: Analysis["risks"] = []
  if (src === "ejemplo") {
    const ex = EXAMPLES.find((x) => norm(x.es) === norm(s.pitch) || norm(x.en) === norm(s.pitch))
    risks.push({ level: "alta", title: "La descripción es un ejemplo del formulario", detail: `Tocó el ejemplo predefinido «${ex?.es ?? s.pitch}» en vez de escribir su idea. No tomarlo como requerimiento literal; confirmar con sus palabras qué quiere lograr.` })
  } else if (src === "basada-en-ejemplo") risks.push({ level: "media", title: "Descripción basada en un ejemplo", detail: "Partió de un ejemplo y lo cambió poco: validar qué partes son realmente suyas." })
  else if (src === "vacía") risks.push({ level: "media", title: "Sin descripción propia", detail: "No describió el proyecto con sus palabras: el brief se apoya solo en opciones marcadas." })
  if (e && dw !== null) {
    if (dw < e.weeks[0]) risks.push({ level: "alta", title: "El plazo no alcanza para el alcance pedido", detail: `≈${String(Math.round(dw * 10) / 10).replace(".", ",")} semanas disponibles frente a ${e.weeks[0]}–${e.weeks[1]} estimadas. Proponer Fase 1 recortada para la fecha y el resto después.` })
    else if (dw < e.weeks[1]) risks.push({ level: "media", title: "Plazo ajustado", detail: `≈${String(Math.round(dw * 10) / 10).replace(".", ",")} semanas frente a ${e.weeks[0]}–${e.weeks[1]} estimadas: solo se cumple si el contenido y las aprobaciones llegan a tiempo. Dejar fechas de entrega de contenido en la propuesta.` })
  }
  if (s.priorities.includes("quality") && (s.deadline === "asap" || s.deadline === "1m") && (s.designLevel === "custom" || s.designLevel === "premium")) risks.push({ level: "media", title: "Alta calidad con plazo corto", detail: "Prioriza detalle y calidad, pide diseño a medida y lo quiere pronto: algo debe ceder (alcance de la Fase 1)." })
  if (motionWanted && s.designLevel !== "premium") risks.push({ level: "media", title: "Pide animaciones pero no eligió diseño con motion", detail: `La descripción habla de animaciones/impacto visual, pero eligió “${es(findOpt(DESIGN_LEVEL, s.designLevel))}”. Aclarar expectativas: el motion premium suma ~30 % y 4 días.` })
  if (t && /\blanding\b/.test(anyText) && t !== "landing") risks.push({ level: "media", title: `Habla de “landing” pero eligió ${lc(productName(t, "es"))}`, detail: "Confirmar si necesita una sola página de lanzamiento o un sitio completo; cambia el esfuerzo a más del doble." })
  if (t && /\btienda|vender productos|catalogo/.test(anyText) && t !== "ecommerce") risks.push({ level: "baja", title: "Menciona venta de productos", detail: "Revisar si necesita tienda online." })
  if (t === "landing" && s.goals.length >= 3) risks.push({ level: "media", title: "Demasiados objetivos para una landing", detail: "Una landing convierte con un solo objetivo: definir el principal." })
  else if (s.goals.length >= 3) risks.push({ level: "baja", title: "Tres objetivos a la vez", detail: "Definir cuál es el principal para jerarquizar el sitio y el llamado a la acción." })
  if (contentMissing.length) risks.push({ level: "media", title: "Contenido sin definir", detail: `No respondió sobre ${join(contentMissing)}. El contenido es la causa nº 1 de retrasos.` })
  const needAll = CONTENT_KINDS.filter((k) => s.content[k.id] === "need").map((k) => lc(k.label.es))
  if (needAll.length) risks.push({ level: "media", title: "Contenido por producir", detail: `Necesita ayuda con ${join(needAll)}: incluirlo como entregable con responsable y fecha, o cotizarlo aparte.` })
  if ((s.status === "redesign" || s.status === "migrate") && !s.currentUrl.trim()) risks.push({ level: "media", title: "Falta la URL del sitio actual", detail: "Dice que ya existe pero no hay URL: no se puede auditar ni estimar migración de contenido." })
  if (!s.references.trim() && (s.designLevel === "custom" || s.designLevel === "premium")) risks.push({ level: "baja", title: "Sin referencias visuales", detail: "Pide diseño a medida sin referencias: alto riesgo de rondas extra de diseño." })
  if (!s.audience.trim()) risks.push({ level: "baja", title: "Público no definido", detail: "No dijo para quién es: preguntarlo antes de proponer estructura y mensajes." })
  if (s.hosting === "unsure" || s.domain === "unsure") risks.push({ level: "baja", title: "Desconoce dominio u hosting", detail: "Explicar costos recurrentes desde la propuesta para evitar sorpresas." })
  if (s.rollout === "all" && e && dw !== null && dw < e.weeks[1]) risks.push({ level: "media", title: "Todo de una vez con fecha ajustada", detail: "Quiere todo junto y el plazo no da margen: proponer etapas igualmente." })
  const heavy = FEATURES.filter((f) => has(f.id) && f.weight === 3).map((f) => lc(f.label.es))
  if (heavy.length >= 3) risks.push({ level: "media", title: "Varias funciones pesadas", detail: `${join(heavy)}: candidatas a una segunda etapa.` })
  const order: Record<RiskLevel, number> = { alta: 0, media: 1, baja: 2 }
  risks.sort((a, b) => order[a.level] - order[b.level])

  /* ── sitemap: the same blueprint the client saw ── */
  const items = blueprint(s).map((x) => ({ name: x.phase === 2 ? `${x.name.es} (etapa 2)` : x.name.es, purpose: `${x.what.es} ${x.why.es}` }))
  const edu = ind === "Educación" || course
  const title = t === "landing" ? "Secciones que vio el cliente" : t === "website" ? "Mapa del sitio que vio el cliente" : t === "ecommerce" ? "Mapa de la tienda que vio el cliente" : "Módulos que vio el cliente"
  const target = t === "website" ? ({ p1: "1–5", p2: "6–10", p3: "11–20", p4: "más de 20" }[s.scope.pages ?? ""] ?? "") : ""
  const note = target ? `El cliente espera ${target} páginas.${edu ? " Proyecto educativo: confirmar dónde vive el curso." : ""}` : ""

  /* ── stack ── */
  const stack: Analysis["stack"] = []
  if (t === "mobile") stack.push({ layer: "App", choice: "React Native + Expo (EAS)", why: "Una base de código para iOS y Android con publicación automatizada." })
  else if (t === "desktop") stack.push({ layer: "App", choice: "Tauri (o Electron)", why: "Instaladores livianos por sistema operativo y auto-actualización." })
  else stack.push({ layer: "Frontend", choice: "Next.js + Tailwind CSS", why: "Rendimiento, SEO y generación estática; base de tu portafolio." })
  if (s.designLevel === "premium" || motionWanted) stack.push({ layer: "Animación", choice: "GSAP + ScrollTrigger (y Lenis)", why: "Motion de alto nivel con control de rendimiento." })
  if (has("cms") || has("blog") || (t === "website" && s.maintenance !== "monthly")) stack.push({ layer: "CMS", choice: "Sanity (o Payload)", why: "El cliente edita textos e imágenes sin programar." })
  if (has("auth") || has("admin") || has("dashboard") || fu("community", "kind") === "members" || ["webapp", "mobile"].includes(t ?? "")) stack.push({ layer: "Datos y cuentas", choice: "Supabase (Postgres + Auth + Storage)", why: "Base de datos, autenticación y archivos gestionados." })
  if (goal("booking") || has("booking")) stack.push({ layer: "Reservas", choice: "Cal.com embebido (o motor propio)", why: "Cal.com resuelve disponibilidad y recordatorios en horas en vez de días." })
  if (has("payments") || has("subscriptions") || goal("sell") || course) stack.push({ layer: "Pagos", choice: "Wompi o Mercado Pago (Colombia); Stripe si cobra en USD", why: "Tarjeta, PSE y Nequi con webhooks de confirmación." })
  if (course && (goal("sell") || has("payments"))) stack.push({ layer: "Curso", choice: "Hotmart/Teachable o área privada propia", why: "Decidir si el contenido del curso vive fuera o dentro del sitio." })
  if (has("contact-form") || goal("leads")) stack.push({ layer: "Formularios", choice: "EmailJS o Resend", why: "Avisos por correo sin servidor propio." })
  if (has("newsletter") || fu("community", "kind") === "list") stack.push({ layer: "Correo marketing", choice: "Brevo o MailerLite", why: "Listas, doble opt-in y campañas." })
  if (isSite || t === "webapp") stack.push({ layer: "Hosting", choice: "Vercel", why: "Despliegue automático, HTTPS y CDN." })
  if (isSite) stack.push({ layer: "Analítica", choice: "GA4 + Search Console" + (course || s.deadline === "date" ? " + píxel de Meta" : ""), why: "Medir tráfico, conversiones y campañas." })

  /* ── phases ── */
  const phases: Analysis["phases"] = []
  const tight = e && dw !== null && dw < e.weeks[1]
  if (e && (s.rollout === "phases" || tight)) {
    const p1: string[] = []
    const p2: string[] = []
    if (t === "website" && (tight || s.scope.pages === "p2" || s.scope.pages === "p3")) {
      p1.push(course || /lanzamiento/.test(anyText) ? "Inicio como página de lanzamiento del curso u oferta" : "Inicio + página principal de la oferta", "Página de contacto", "Analítica (GA4 + Search Console)")
      p2.push("Resto de páginas del mapa", "Plantillas de detalle adicionales")
    } else if (t === "landing") {
      p1.push("Landing con las secciones esenciales", "Analítica y medición de conversiones")
      p2.push("Secciones adicionales y pruebas A/B")
    } else {
      p1.push("Flujo principal del producto (lo mínimo que entrega valor)")
      p2.push("Módulos secundarios")
    }
    FEATURES.filter((f) => has(f.id)).forEach((f) => (f.weight === 3 || ["blog", "i18n", "dashboard", "chat", "ai", "subscriptions"].includes(f.id) ? p2 : p1).push(f.label.es))
    implied.filter((i) => /reservas|Pago al reservar|Inscripción/.test(i.title)).forEach((i) => p1.push(i.title))
    const w1 = Math.max(1, Math.round(Math.min(dw ?? e.weeks[0], e.weeks[0] * 0.6)))
    phases.push({ name: "Fase 1 · lanzamiento", weeks: `~${w1}–${w1 + 1} semanas${dw !== null ? ", para la fecha pedida" : ""}`, items: Array.from(new Set(p1)) })
    phases.push({ name: "Fase 2 · crecimiento", weeks: `~${Math.max(1, e.weeks[0] - w1)}–${Math.max(2, e.weeks[1] - w1)} semanas después`, items: Array.from(new Set(p2)) })
  }

  /* ── discovery questions ── */
  const questions: Analysis["questions"] = []
  const ask = (topic: string, q: string) => questions.push({ topic, q })
  if (src !== "propia") ask("Visión", "Con tus palabras: ¿qué quieres lograr con este proyecto y qué te hizo buscarlo ahora?")
  if (s.goals.length > 1) ask("Prioridad", `Si el sitio solo pudiera lograr una cosa, ¿cuál sería: ${joinOr(s.goals.map(goalSay)).replace(/\bsu(s?)\b/g, "tu$1")}?`)
  if (!s.audience.trim()) ask("Público", "¿Quién es tu cliente ideal y qué debería hacer al entrar?")
  if (s.status === "redesign" || s.status === "migrate") ask("Sitio actual", `${s.currentUrl.trim() ? `Sobre ${s.currentUrl.trim()}: ` : "¿Cuál es la URL actual? "}¿qué funciona, qué no y tienes los accesos (dominio, hosting, analítica)?`)
  if (course) ask("Curso", "¿El curso ya existe? ¿Es en vivo o grabado, dónde se dicta, cuántos cupos y cuál es la fecha exacta de lanzamiento?")
  if (goal("booking")) ask("Reservas", "¿Qué se reserva exactamente, cuánto dura cada cita/sesión, hay cupos, se cobra al reservar y con qué calendario trabajas?")
  if (goal("community")) ask("Comunidad", fu("community", "kind") && fu("community", "kind") !== "unsure" ? "¿Qué debe obtener alguien al unirse a la comunidad y cómo se mantiene activa?" : "Cuando dices comunidad, ¿piensas en una lista de correo, un grupo (WhatsApp/Telegram/Discord) o un área de miembros en el sitio?")
  if (goal("sell")) ask("Ventas", "¿Qué vendes exactamente, cuántos productos o precios hay y qué medios de pago necesitas?")
  if (motionWanted || s.designLevel === "premium") ask("Animación", "¿Qué entiendes por “animaciones impactantes”? Comparte un sitio que tenga el efecto que buscas.")
  if (!s.references.trim()) ask("Referencias", "Comparte 2–3 sitios que te gusten y qué te gusta de cada uno.")
  if (contentMissing.length || needAll.length) ask("Contenido", "¿Quién escribe los textos y de dónde saldrán las fotos y videos? ¿Para cuándo estarían?")
  if (s.brand === "complete" || s.brand === "logo") ask("Marca", "¿Puedes enviar el logo en vectorial y el manual de marca?")
  if (dw !== null && (s.deadline === "1m" || s.deadline === "asap" || s.deadline === "date")) ask("Fecha", "¿Qué pasa si no está en la fecha? ¿Hay un evento, campaña o pauta atada al lanzamiento?")
  if (s.domain === "need" || s.domain === "unsure") ask("Dominio", "¿Qué nombre de dominio te gustaría (.com o .co)?")
  if (s.integrations.trim() || has("api")) ask("Integraciones", "¿Qué sistemas exactamente, y tienes acceso a sus credenciales o documentación?")
  e?.open.forEach((o) => { if (!questions.some((q) => q.q.includes(o.es))) ask("Por definir", o.es) })

  /* ── readiness ── */
  let score = 0
  score += src === "propia" ? 15 : src === "basada-en-ejemplo" ? 6 : 0
  score += s.audience.trim() ? 8 : 0
  const fuTotal = s.goals.reduce((n, g) => n + (FOLLOWUPS[g]?.length ?? 0), 0)
  const fuDone = s.goals.reduce((n, g) => n + (FOLLOWUPS[g] ?? []).filter((q) => { const a = s.followups[`${g}:${q.id}`]; return a && a !== "unsure" }).length, 0)
  score += s.goals.length ? 4 + (fuTotal ? Math.round((fuDone / fuTotal) * 8) : 8) : 0
  if (t) {
    const qs = SCOPE.filter((q) => q.types.includes(t))
    score += Math.round((qs.filter((q) => s.scope[q.id] && s.scope[q.id] !== "unsure").length / (qs.length || 1)) * 10)
  }
  score += s.features.length ? 5 : 0
  score += (s.brand && s.brand !== "unsure" ? 5 : 0) + (s.designLevel && s.designLevel !== "unsure" ? 5 : 0)
  score += Math.round((CONTENT_KINDS.filter((k) => s.content[k.id]).length / CONTENT_KINDS.length) * 12)
  score += s.references.trim() ? 8 : 0
  score += s.status ? ((s.status === "redesign" || s.status === "migrate") ? (s.currentUrl.trim() ? 7 : 2) : 7) : 0
  score += (s.domain && s.domain !== "unsure" ? 2 : 0) + (s.hosting && s.hosting !== "unsure" ? 3 : 0)
  score += s.deadline ? 5 : 0
  score += s.contact.notes.trim() ? 5 : 0
  score = Math.min(100, score)
  const readiness = score >= 75
    ? { score, label: "Sólido", note: "Hay suficiente información para preparar una propuesta directamente." }
    : score >= 50
      ? { score, label: "Aceptable", note: "Se puede proponer, pero conviene una llamada corta para cerrar los huecos marcados." }
      : { score, label: "Superficial", note: "Agenda una llamada de descubrimiento (20–30 min) antes de proponer: faltan datos clave." }

  /* ── approach ── */
  const approach: string[] = []
  if (readiness.label !== "Sólido") approach.push(`Responder primero con una invitación a una llamada de 20–30 min${s.contact.channel === "whatsapp" ? " por WhatsApp" : s.contact.channel === "call" ? " (pidió videollamada)" : ""} usando las preguntas de arriba; luego enviar la propuesta.`)
  if (phases.length) approach.push(`Estructurar la propuesta en dos fases: ${phases[0].name.toLowerCase()} (${phases[0].weeks}) y ${phases[1].name.toLowerCase()}. Así cumple su fecha sin sacrificar la calidad que pide.`)
  approach.push("Presentar 2–3 alternativas (esencial / recomendada / completa) ancladas en su objetivo principal, no en la lista de funciones.")
  if (implied.length) approach.push(`Incluir explícitamente lo implícito que no marcó (${join(implied.slice(0, 3).map((i) => lc(i.title)))}…) para evitar discusiones de alcance después.`)
  if (s.maintenance === "monthly") approach.push("Incluir el plan de mantenimiento mensual como línea aparte: ingreso recurrente.")
  if (s.domain === "need" || s.hosting === "unsure" || s.hosting === "need") approach.push("Detallar costos de terceros (dominio, hosting, plataformas) separados de tus honorarios.")
  if (needAll.length || contentMissing.length) approach.push("Poner fechas de entrega de contenido del cliente en el cronograma: el plazo depende de ellas.")
  if (s.contact.phone.trim() && s.contact.channel === "email") approach.push(`Prefiere correo; tiene WhatsApp ${s.contact.phone.trim()} como respaldo.`)

  return { pitchSource: src, summary, readiness, interpretation, implied, risks, sitemap: { title, note, items }, stack, phases, questions: questions.slice(0, 12), approach }
}

/* ─── Plain text version (EmailJS history + any client) ─── */
export function analysisText(a: Analysis): string {
  const L: string[] = []
  L.push("## Lectura del proyecto")
  a.summary.forEach((x) => L.push(x))
  L.push(`\nMadurez del brief: ${a.readiness.score}/100 · ${a.readiness.label} — ${a.readiness.note}`)
  if (a.risks.length) { L.push("\n## Alertas"); a.risks.forEach((r) => L.push(`- [${r.level.toUpperCase()}] ${r.title}: ${r.detail}`)) }
  if (a.implied.length) { L.push("\n## Requisitos implícitos"); a.implied.forEach((r) => L.push(`- ${r.title}: ${r.why}`)) }
  a.interpretation.forEach((g) => { if (!g.items.length) return; L.push(`\n## ${g.area} — interpretación`); g.items.forEach((i) => L.push(`- ${i.q}: ${i.a}\n  → ${i.meaning}`)) })
  if (a.sitemap.items.length) { L.push(`\n## ${a.sitemap.title}${a.sitemap.note ? ` (${a.sitemap.note})` : ""}`); a.sitemap.items.forEach((i) => L.push(`- ${i.name}: ${i.purpose}`)) }
  if (a.stack.length) { L.push("\n## Stack sugerido"); a.stack.forEach((i) => L.push(`- ${i.layer}: ${i.choice} — ${i.why}`)) }
  if (a.phases.length) { L.push("\n## Plan por etapas"); a.phases.forEach((p) => L.push(`- ${p.name} (${p.weeks}): ${p.items.join("; ")}`)) }
  if (a.questions.length) { L.push("\n## Preguntas para la llamada"); a.questions.forEach((q, i) => L.push(`${i + 1}. [${q.topic}] ${q.q}`)) }
  if (a.approach.length) { L.push("\n## Cómo plantear la propuesta"); a.approach.forEach((x) => L.push(`- ${x}`)) }
  return L.join("\n")
}
