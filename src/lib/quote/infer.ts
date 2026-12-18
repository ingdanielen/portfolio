import { FEATURES, GOALS, INDUSTRIES, PRODUCTS } from "./catalog"
import type { L, ProductType, QuoteState } from "./types"

/* ════════════════════════════════════════════════════════════
   Local "understanding" — no server, no API, no cost.
   Reads a free-text description (ES/EN), returns a partial brief
   plus every detection with the words that triggered it, so the
   client can see *why* and undo anything.
   ════════════════════════════════════════════════════════════ */

export type DetKind = "type" | "goal" | "feature" | "industry" | "scope" | "platform" | "deadline" | "status" | "design" | "brand" | "tool"

export interface Detection {
  key: string        // stable key, also used for the "✦ detected" marks
  kind: DetKind
  label: L
  evidence: string   // the words that triggered it
}

export interface Understanding {
  patch: Partial<QuoteState>
  found: Detection[]
  /** 0–1: how sure we are about the product type */
  typeConfidence: number
}

/** lowercase + strip accents so "clínica" == "clinica" */
export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ")

type Rule = [RegExp, number]

const TYPE_RULES: Record<ProductType, Rule[]> = {
  landing: [[/\blanding\b|pagina de aterrizaje|una sola pagina|one ?page|single page/, 3], [/\bcampana|\bcampaign|lanzamiento|\blaunch|lead magnet|captar (clientes|leads|prospectos)|capture leads/, 2]],
  website: [[/sitio web|pagina web|website|web site|web corporativ|corporate site|pagina para mi (empresa|negocio)/, 3], [/portafolio|portfolio|presencia (en internet|online|digital)|varias paginas|several pages|quienes somos|about us/, 2]],
  ecommerce: [[/tienda (online|virtual|en linea)|e-?commerce|online store|web ?shop|\bshop\b/, 4], [/vender (mis )?productos|vender (en linea|online|por internet)|sell (products|online)|carrito|\bcart\b|catalogo|catalog|\bstore\b|\btienda\b/, 2]],
  webapp: [[/plataforma|platform|app web|aplicacion web|web app|saas|intranet|portal (de|para)|software a la medida|custom software/, 3], [/sistema|system|panel|dashboard|\bcrm\b|\berp\b|gestion|management|usuarios con cuenta|inicio de sesion|\blogin\b|agendamiento/, 2]],
  mobile: [[/app movil|aplicacion movil|mobile app|app para (el )?celular|app (de|para) (iphone|android)|appstore|playstore/, 4], [/celular|smartphone|\bandroid\b|\bios\b|iphone|notificaciones push|push notifications|descargar la app|download the app/, 2]],
  desktop: [[/app de escritorio|aplicacion de escritorio|desktop app|software de escritorio|programa (para|de) (windows|pc|computador)/, 4], [/\bwindows\b|\bmacos\b|instalar en (el )?(pc|computador)|install on (the )?(pc|computer)/, 2]],
}

const GOAL_RULES: Record<string, RegExp> = {
  sell: /vender|ventas|sell|sales|comprar|compren|ecommerce|tienda/,
  leads: /clientes nuevos|captar|prospectos|leads|contactos|cotizaciones|get clients|more clients|que me escriban/,
  brand: /marca|portafolio|portfolio|mostrar (mi|mis|nuestro)|presencia|showcase|brand/,
  inform: /informar|educar|contenido|noticias|blog|inform|educate|news/,
  automate: /automatizar|automatic|automate|procesos|ahorrar tiempo|save time|manual/,
  manage: /gestionar|administrar|gestion|manage|control de|inventario|inventory|usuarios|clientes registrados/,
  booking: /citas|agendar|agenda|reservas|reservar|turnos|booking|appointments|schedule/,
  community: /comunidad|community|foro|forum|red social|social network|miembros|members/,
}

const FEATURE_RULES: Record<string, RegExp> = {
  "contact-form": /formulario|contactarme|que me escriban|contact form|form\b/,
  whatsapp: /whatsapp/,
  newsletter: /newsletter|boletin|suscripcion por correo|email marketing|mailchimp/,
  seo: /\bseo\b|google|posicionamiento|aparecer en (google|buscadores)|rank/,
  i18n: /idiomas|ingles y espanol|bilingue|multi ?idioma|languages|english and spanish|bilingual|multilingual/,
  notifications: /notificacion|recordatorio|alertas|avisos|notifications|reminders|alerts/,
  auth: /login|inicio de sesion|iniciar sesion|cuentas? de usuario|registro de usuarios|registrarse|sign ?up|sign ?in|accounts?\b|perfil(es)? de usuario/,
  dashboard: /reportes|metricas|estadisticas|indicadores|dashboard|graficas|reports|metrics|analytics|kpi/,
  uploads: /subir (archivos|documentos|fotos)|adjuntar|upload|archivos pdf|documentos/,
  chat: /\bchat\b|mensajeria|mensajes entre|messaging/,
  maps: /mapa|ubicacion|geolocaliz|gps|rutas|\bmaps?\b|location/,
  offline: /sin internet|sin conexion|offline/,
  payments: /pagos?|pagar|\bpse\b|tarjeta|nequi|daviplata|wompi|mercado ?pago|stripe|paypal|payments?|checkout|cobrar/,
  subscriptions: /suscripcion(es)?|mensualidad|membresia|plan mensual|subscriptions?|recurring|membership/,
  booking: /citas|agendar|agenda|reservas|reservar|turnos|calendario|booking|appointments|calendar/,
  search: /buscador|busqueda|filtros|search|filters/,
  cms: /editar (yo|nosotros|el contenido)|actualizar (yo|el contenido)|autoadministrable|administrable|cms|cambiar (textos|fotos) (yo|sin)/,
  blog: /\bblog\b|noticias|articulos|news|articles/,
  admin: /panel (de )?admin|administrador|backoffice|back office|admin panel|gestionar pedidos|gestionar usuarios/,
  api: /integrar|integracion|conectar con|api\b|sincronizar|siigo|alegra|hubspot|salesforce|zoho|odoo|\bsap\b|google sheets|excel|quickbooks|sync with|connect (to|with)/,
  ai: /inteligencia artificial|\bia\b|\bai\b|chatbot|asistente virtual|gpt|recomendaciones automaticas|artificial intelligence/,
}

const INDUSTRY_RULES: RegExp[] = [
  /clinica|medic|salud|odontolog|dental|hospital|consultorio|pacientes|psicolog|fisioterap|health|clinic|doctor|patients/,
  /colegio|universidad|curso|academia|clases|estudiantes|profesor|escuela|school|course|students|academy|education|teach/,
  /restaurante|comida|menu|domicilio|cafeteria|cafe\b|\bbar\b|panaderia|restaurant|food|delivery|bakery/,
  /inmobiliaria|propiedades|apartamento|arriendo|finca raiz|real estate|propert|rental|apartments/,
  /ropa|moda|zapatos|boutique|accesorios|joyeria|fashion|clothing|shoes|jewelry/,
  /abogad|contador|contable|consultor|asesoria|agencia|despacho|law firm|lawyer|accounting|consulting|agency/,
  /software|tecnologia|startup|\bsaas\b|\btech\b|desarrollo de software/,
  /evento|festival|concierto|musica|boleta|ticket|event|music|concert/,
  /fundacion|\bong\b|donacion|sin animo de lucro|non-?profit|charity|donation/,
]

/** Features worth suggesting per industry (index matches INDUSTRIES). */
export const INDUSTRY_FEATURES: string[][] = [
  ["booking", "notifications", "whatsapp", "auth"],          // salud
  ["auth", "uploads", "subscriptions", "blog"],              // educación
  ["booking", "whatsapp", "maps", "payments"],               // restaurantes
  ["search", "maps", "whatsapp", "contact-form"],            // inmobiliaria
  ["payments", "search", "newsletter", "i18n"],              // moda
  ["contact-form", "booking", "blog", "seo"],                // servicios
  ["auth", "dashboard", "api", "subscriptions"],             // tecnología
  ["payments", "booking", "newsletter", "i18n"],             // eventos
  ["payments", "blog", "newsletter", "contact-form"],        // ONG
]

const TOOLS = ["HubSpot", "Siigo", "Alegra", "Salesforce", "Zoho", "Odoo", "SAP", "QuickBooks", "Google Sheets", "Excel", "Calendly", "Google Calendar", "Mailchimp", "WhatsApp Business", "Wompi", "Mercado Pago", "Stripe", "PayPal", "Shopify", "Notion", "Slack", "Zapier"]

const bucket = (n: number, edges: number[], ids: string[]) => ids[edges.findIndex((e) => n <= e) === -1 ? ids.length - 1 : edges.findIndex((e) => n <= e)]

export function understand(text: string): Understanding {
  const raw = text.trim()
  const t = ` ${norm(raw)} `.replace(/app ?store|play ?store|google play/g, " appstore playstore ")
  const found: Detection[] = []
  const patch: Partial<QuoteState> = {}
  const hit = (re: RegExp) => { const m = t.match(re); return m ? m[0].trim() : null }

  // Type
  const score = { landing: 0, website: 0, ecommerce: 0, webapp: 0, mobile: 0, desktop: 0 } as Record<ProductType, number>
  const ev: Partial<Record<ProductType, string>> = {}
  ;(Object.keys(TYPE_RULES) as ProductType[]).forEach((k) => TYPE_RULES[k].forEach(([re, w]) => {
    const m = hit(re)
    if (m) { score[k] += w; ev[k] = ev[k] ?? m }
  }))
  const ranked = (Object.entries(score) as [ProductType, number][]).sort((a, b) => b[1] - a[1])
  const [top, topScore] = ranked[0]
  const second = ranked[1][1]
  let typeConfidence = 0
  if (topScore > 0) {
    typeConfidence = Math.min(1, (topScore - second * 0.5) / 4)
    patch.type = top
    found.push({ key: "type", kind: "type", label: PRODUCTS.find((p) => p.id === top)!.name, evidence: ev[top] ?? "" })
  }

  // Goals (max 3)
  const goals: string[] = []
  Object.entries(GOAL_RULES).forEach(([id, re]) => {
    const m = hit(re)
    if (m && goals.length < 3) {
      goals.push(id)
      found.push({ key: `goal:${id}`, kind: "goal", label: GOALS.find((g) => g.id === id)!.label, evidence: m })
    }
  })
  if (goals.length) patch.goals = goals

  // Features (only the ones that fit the detected type, if any)
  const features: string[] = []
  Object.entries(FEATURE_RULES).forEach(([id, re]) => {
    const f = FEATURES.find((x) => x.id === id)
    if (!f) return
    if (patch.type && !f.types.includes(patch.type)) return
    const m = hit(re)
    if (m) {
      features.push(id)
      found.push({ key: `feature:${id}`, kind: "feature", label: f.label, evidence: m })
    }
  })
  if (features.length) patch.features = features

  // Industry
  const ind = INDUSTRY_RULES.findIndex((re) => re.test(t))
  if (ind >= 0) {
    patch.industry = INDUSTRIES[ind].es
    found.push({ key: "industry", kind: "industry", label: INDUSTRIES[ind], evidence: hit(INDUSTRY_RULES[ind]) ?? "" })
  }

  // Size hints from numbers ("15 páginas", "200 productos", "10 pantallas")
  const scope: Record<string, string> = {}
  const num = (re: RegExp) => { const m = t.match(re); return m ? Number(m[1]) : null }
  const pages = num(/(\d+) ?(paginas|pages)/)
  if (pages) { scope.pages = bucket(pages, [5, 10, 20], ["p1", "p2", "p3", "p4"]); found.push({ key: "scope:pages", kind: "scope", label: { es: `${pages} páginas`, en: `${pages} pages` }, evidence: `${pages}` }) }
  const prods = num(/(\d+) ?(productos|products|referencias|items)/)
  if (prods) { scope.products = bucket(prods, [20, 100, 500], ["c1", "c2", "c3", "c4"]); found.push({ key: "scope:products", kind: "scope", label: { es: `${prods} productos`, en: `${prods} products` }, evidence: `${prods}` }) }
  const screens = num(/(\d+) ?(pantallas|screens|vistas|modulos|modules)/)
  if (screens) { scope.screens = bucket(screens, [5, 15, 30], ["x1", "x2", "x3", "x4"]); found.push({ key: "scope:screens", kind: "scope", label: { es: `${screens} pantallas`, en: `${screens} screens` }, evidence: `${screens}` }) }
  const roleHit = hit(/admin(istrador)?(es)? y (clientes?|usuarios?|vendedores?|pacientes?|estudiantes?)|admins? and (customers?|users?)|roles|permisos|permissions/)
  if (roleHit) { scope.roles = /roles|permisos|permissions/.test(roleHit) ? "r2" : "r2"; found.push({ key: "scope:roles", kind: "scope", label: { es: "Varios tipos de usuario", en: "Several user types" }, evidence: roleHit }) }
  if (Object.keys(scope).length) patch.scope = scope

  // Platforms
  const plat: string[] = []
  if (/\bios\b|iphone|appstore/.test(t)) plat.push("ios")
  if (/android|playstore/.test(t)) plat.push("android")
  if (/ambas|both|ios y android|android y ios/.test(t) && plat.length < 2) plat.splice(0, plat.length, "ios", "android")
  if (/\bwindows\b/.test(t)) plat.push("win")
  if (/\bmac(os)?\b/.test(t)) plat.push("mac")
  if (/\blinux\b/.test(t)) plat.push("linux")
  if (plat.length) {
    patch.platforms = plat
    plat.forEach((p) => found.push({ key: `platform:${p}`, kind: "platform", label: { es: p === "ios" ? "iPhone (iOS)" : p === "android" ? "Android" : p === "win" ? "Windows" : p === "mac" ? "macOS" : "Linux", en: p === "ios" ? "iPhone (iOS)" : p === "android" ? "Android" : p === "win" ? "Windows" : p === "mac" ? "macOS" : "Linux" }, evidence: p }))
  }

  // Deadline
  const dl: [RegExp, string, L][] = [
    [/urgente|lo antes posible|cuanto antes|ya mismo|para ayer|asap|urgent|as soon as/, "asap", { es: "Lo antes posible", en: "As soon as possible" }],
    [/(en|in|para|within) (un|1|one|a) (mes|month)/, "1m", { es: "En 1 mes", en: "In 1 month" }],
    [/(2|3|dos|tres|two|three) (meses|months)/, "3m", { es: "En 2–3 meses", en: "In 2–3 months" }],
    [/sin afan|sin prisa|flexible|no hay prisa|no rush|no hurry/, "flex", { es: "Flexible", en: "Flexible" }],
  ]
  for (const [re, id, label] of dl) {
    const m = hit(re)
    if (m) { patch.deadline = id; found.push({ key: "deadline", kind: "deadline", label, evidence: m }); break }
  }

  // Starting point
  const mig = hit(/\bwix\b|wordpress|squarespace|shopify|migrar|migrate|move (it )?from|cambiar de plataforma/)
  const red = hit(/redisen|renovar|modernizar|actualizar (mi|la|el) (web|pagina|sitio|app)|ya tengo (una|un) (web|pagina|sitio|app)|redesign|revamp|outdated|se ve viej/)
  if (mig) { patch.status = "migrate"; found.push({ key: "status", kind: "status", label: { es: "Cambiar de plataforma", en: "Move platform" }, evidence: mig }) }
  else if (red) { patch.status = "redesign"; found.push({ key: "status", kind: "status", label: { es: "Renovar lo que existe", en: "Renew what exists" }, evidence: red }) }

  // Design ambition
  const prem = hit(/premium|animacion|animado|animaciones|impactante|\bwow\b|interactiv|inmersiv|elegante|lujo|luxury|animations?|motion|immersive|stunning/)
  const basic = hit(/sencill|basica|basico|simple|economic|barat|cheap|basic|minimo|minimal/)
  if (prem) { patch.designLevel = "premium"; found.push({ key: "designLevel", kind: "design", label: { es: "Diseño premium con motion", en: "Premium design with motion" }, evidence: prem }) }
  else if (basic) { patch.designLevel = "template"; found.push({ key: "designLevel", kind: "design", label: { es: "Funcional y rápido", en: "Functional and fast" }, evidence: basic }) }

  // Brand
  const noBrand = hit(/no tengo (logo|marca)|sin logo|crear (mi |la )?(marca|logo)|necesito (un )?logo|don'?t have a logo|need a (logo|brand)|no logo/)
  const logo = hit(/tengo (mi |el |un )?logo|ya tengo logo|have a logo|our logo/)
  if (noBrand) { patch.brand = "none"; found.push({ key: "brand", kind: "brand", label: { es: "Crear identidad de marca", en: "Create a brand identity" }, evidence: noBrand }) }
  else if (logo) { patch.brand = "logo"; found.push({ key: "brand", kind: "brand", label: { es: "Ya tiene logo", en: "Already has a logo" }, evidence: logo }) }

  // Named tools → integrations text
  // whole words only: "sap" must not match inside "whatsapp"
  const tools = TOOLS.filter((x) => new RegExp(`(^|[^a-z])${norm(x)}([^a-z]|$)`).test(t))
  if (tools.length) {
    patch.integrations = tools.join(", ")
    found.push({ key: "tools", kind: "tool", label: { es: `Conectar con ${patch.integrations}`, en: `Connect to ${patch.integrations}` }, evidence: tools.map(norm).join(", ") })
  }

  if (raw.length > 12) patch.pitch = raw.length > 280 ? `${raw.slice(0, 277)}…` : raw
  return { patch, found, typeConfidence }
}

export const EXAMPLES: L[] = [
  { es: "Una web para mi clínica donde los pacientes agenden citas, reciban recordatorios por WhatsApp y paguen en línea.", en: "A site for my clinic where patients book appointments, get WhatsApp reminders and pay online." },
  { es: "Quiero una tienda online para vender ropa, unos 150 productos, con pagos por PSE y tarjeta.", en: "I want an online store to sell clothing, about 150 products, with card payments." },
  { es: "Una app móvil para iOS y Android donde mis clientes vean sus pedidos y reciban notificaciones.", en: "A mobile app for iOS and Android where my customers track orders and get notifications." },
  { es: "Una landing para el lanzamiento de mi curso, con animaciones impactantes, en un mes.", en: "A landing page for my course launch, with impressive animations, in one month." },
]
