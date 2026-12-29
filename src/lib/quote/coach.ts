import { FOLLOWUPS, INDUSTRIES } from "./catalog"
import type { Estimate } from "./estimate"
import type { L, QuoteState } from "./types"

/* ════════════════════════════════════════════════════════════
   What the CLIENT learns while answering: the live blueprint,
   the coach notes and the take-home plan. Bilingual, plain words,
   100 % local rules. The internal email reuses the same blueprint
   so Daniel and the client are looking at the same map.
   ════════════════════════════════════════════════════════════ */

const l = (es: string, en: string): L => ({ es, en })
const norm = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
const said = (s: QuoteState) => norm([s.pitch, s.audience, s.contact.notes, s.references].join(" "))
const isEdu = (s: QuoteState) => s.industry === INDUSTRIES[1].es || s.industry === INDUSTRIES[1].en
export const hasCourse = (s: QuoteState) => /\bcurso|taller|academia|diplomado|bootcamp|\bcourse|workshop/.test(said(s))

/* ─── Blueprint ─── */
export interface Block {
  id: string
  name: L
  /** what it is, in one plain sentence */
  what: L
  /** why this client needs it */
  why: L
  phase: 1 | 2
}

export function blueprint(s: QuoteState): Block[] {
  const t = s.type
  if (!t) return []
  const out: Block[] = []
  const has = (f: string) => s.features.includes(f)
  const goal = (g: string) => s.goals.includes(g)
  const fu = (g: string, q: string) => s.followups[`${g}:${q}`]
  const edu = isEdu(s) || hasCourse(s)
  const add = (id: string, name: L, what: L, why: L, phase: 1 | 2 = 1) => { if (!out.some((b) => b.id === id)) out.push({ id, name, what, why, phase }) }
  const later: 1 | 2 = s.rollout === "phases" ? 2 : 1

  if (t === "landing") {
    const n = s.scope.sections
    add("hero", l("Portada", "Hero"), l("Lo primero que se ve, sin bajar.", "The first thing people see, without scrolling."), l("En 5 segundos deben entender qué ofreces y qué hacer.", "Within 5 seconds they must get what you offer and what to do."))
    add("benefits", edu ? l("Qué vas a aprender", "What you'll learn") : l("Beneficios", "Benefits"), l("Lo que gana la persona, en pocos puntos.", "What the person gains, in a few points."), l("La gente compra el resultado, no las características.", "People buy the outcome, not the features."))
    if (n !== "s1") add("how", edu ? l("Temario", "Syllabus") : l("Cómo funciona", "How it works"), l("El proceso paso a paso.", "The process, step by step."), l("Quita la incertidumbre antes de decidir.", "It removes uncertainty before deciding."))
    add("proof", l("Testimonios", "Testimonials"), l("Opiniones, cifras o clientes.", "Reviews, numbers or clients."), l("Confiamos en lo que otros ya probaron.", "We trust what others have tried."))
    if (goal("sell") || hasCourse(s)) add("offer", l("Oferta y precio", "Offer and price"), l("Qué incluye y cuánto cuesta.", "What's included and what it costs."), l("Sin oferta clara no hay compra.", "No clear offer, no purchase."))
    if (n !== "s1") add("faq", l("Preguntas frecuentes", "FAQ"), l("Las dudas respondidas de antemano.", "Doubts answered in advance."), l("Cada duda sin respuesta es alguien que se va.", "Every unanswered doubt is someone who leaves."))
    add("cta", l("Llamado final", "Final call"), l("El último empujón para actuar.", "The last nudge to act."), l("Quien llega hasta aquí está interesado.", "Whoever gets here is interested."))
  } else if (t === "website") {
    const small = s.scope.pages === "p1"
    add("home", l("Inicio", "Home"), l("La portada de tu negocio.", "Your business's front door."), l("Orienta a cada visitante hacia lo que busca.", "It points every visitor to what they need."))
    add("about", l("Nosotros", "About"), l("Quién eres y por qué confiar.", "Who you are and why trust you."), l("Las personas contratan personas.", "People hire people."))
    add("services", edu ? l("Cursos", "Courses") : l("Servicios", "Services"), l("Todo lo que ofreces, ordenado.", "Everything you offer, organized."), l("Permite comparar y elegir.", "It lets people compare and choose."))
    if (!small) add("detail", edu ? l("Página de cada curso", "Page per course") : l("Página de cada servicio", "Page per service"), l("Una plantilla que se repite con cada oferta.", "One template repeated for each offer."), l("Cada una puede aparecer en Google por sí sola.", "Each one can show up on Google on its own."))
    if (goal("brand") && fu("brand", "show") === "portfolio") add("portfolio", l("Portafolio", "Portfolio"), l("Tus trabajos con fotos.", "Your work, with photos."), l("Mostrar convence más que describir.", "Showing beats describing."))
    if (!small) add("proof", l("Testimonios", "Testimonials"), l("Opiniones de clientes.", "Client reviews."), l("Prueba de que cumples.", "Proof that you deliver."), later)
    if (!small) add("faq", l("Preguntas frecuentes", "FAQ"), l("Las dudas de siempre, resueltas.", "The usual doubts, answered."), l("Te ahorra responder lo mismo.", "It saves you repeating yourself."), later)
    add("contact", l("Contacto", "Contact"), l("Cómo escribirte o visitarte.", "How to reach or visit you."), l("La puerta por donde llegan los clientes.", "The door clients come through."))
  } else if (t === "ecommerce") {
    add("home", l("Inicio", "Home"), l("Destacados y categorías.", "Highlights and categories."), l("Lleva al producto en pocos toques.", "It gets people to a product in a few taps."))
    add("catalog", l("Catálogo", "Catalog"), l("Tus productos con filtros.", "Your products, with filters."), l("Si no lo encuentran, no lo compran.", "If they can't find it, they can't buy it."))
    add("product", l("Ficha de producto", "Product page"), l("Fotos, precio, tallas y botón de compra.", "Photos, price, variants and buy button."), l("Aquí se toma la decisión.", "This is where the decision happens."))
    add("cart", l("Carrito y pago", "Cart and checkout"), l("Datos, envío y cobro.", "Details, shipping and payment."), l("Cada paso de más pierde compradores.", "Every extra step loses buyers."))
    add("orders", l("Mis pedidos", "My orders"), l("Estado e historial de compras.", "Order status and history."), l("Te evita preguntas de seguimiento.", "It spares you follow-up questions."), later)
  } else {
    add("home", l("Inicio", "Home"), l("Lo primero que ve cada usuario.", "What each user sees first."), l("Resume lo importante del día.", "It sums up what matters today."))
    add("main", l("Función principal", "Core feature"), l("La tarea por la que existe la herramienta.", "The task the tool exists for."), l("Es lo primero que se diseña y se prueba.", "It's designed and tested first."))
    add("profile", l("Perfil y ajustes", "Profile and settings"), l("Datos y preferencias del usuario.", "User data and preferences."), l("Cada quien controla su cuenta.", "Everyone controls their account."))
  }

  // what the goals and features add on top
  if (has("booking") || goal("booking")) add("booking", l("Reservas", "Bookings"), l("Calendario para elegir fecha y hora.", "A calendar to pick date and time."), l("Reservan solos, a cualquier hora, sin escribirte.", "People book by themselves, anytime."))
  if (has("payments") || has("subscriptions") || fu("booking", "pay") === "yes") add("pay", l("Pagos", "Payments"), l("Cobro seguro en línea.", "Secure online payment."), l("Cobras antes y hay menos cancelaciones.", "You get paid upfront, with fewer no-shows."))
  if (has("auth") || fu("community", "kind") === "members") add("auth", l("Cuentas de usuario", "User accounts"), l("Cada persona entra con su usuario.", "Each person signs in."), l("Permite contenido privado y guardar datos.", "It enables private content and saved data."))
  if (goal("community")) add("community", fu("community", "kind") === "members" ? l("Área de miembros", "Members area") : l("Únete a la comunidad", "Join the community"), l("El lugar donde la gente se queda cerca de ti.", "Where people stay close to you."), l("Volver a hablarle a quien ya te conoce cuesta menos.", "Re-engaging people who know you costs less."), later)
  if (has("blog")) add("blog", l("Blog", "Blog"), l("Artículos que publicas.", "Articles you publish."), l("Atrae visitas desde Google con el tiempo.", "It brings Google visitors over time."), later)
  if (has("dashboard")) add("dashboard", l("Reportes", "Reports"), l("Gráficas de lo que pasa.", "Charts of what's happening."), l("Decides con datos, no con corazonadas.", "Decide with data, not hunches."), later)
  if (has("chat")) add("chat", l("Chat", "Chat"), l("Mensajes en tiempo real.", "Real-time messages."), l("La conversación queda dentro de tu producto.", "The conversation stays inside your product."), later)
  if (has("cms") || has("admin")) add("admin", l("Tu panel", "Your panel"), l("Donde tú cambias el contenido.", "Where you change the content."), l("No dependes de nadie para un texto o una foto.", "No need to ask anyone to change a text or photo."))
  return out
}

/* ─── Coach notes ─── */
export interface Tip {
  id: string
  tone: "learn" | "think" | "fix"
  title: L
  body: L
  action?: { label: L; apply: (p: QuoteState) => QuoteState }
}

const addFeature = (f: string) => (p: QuoteState): QuoteState => ({ ...p, features: p.features.includes(f) ? p.features : [...p.features, f] })

export function tips(step: string, s: QuoteState, e: Estimate | null): Tip[] {
  const out: Tip[] = []
  const t = s.type
  if (!t) return out
  const has = (f: string) => s.features.includes(f)
  const goal = (g: string) => s.goals.includes(g)
  const fu = (g: string, q: string) => s.followups[`${g}:${q}`]
  const text = said(s)
  const push = (tone: Tip["tone"], id: string, title: L, body: L, action?: Tip["action"]) => out.push({ id, tone, title, body, action })
  const weeksAvail = s.deadline === "asap" ? 3 : s.deadline === "1m" ? 4.3 : s.deadline === "3m" ? 11 : s.deadline === "date" && s.date ? (new Date(s.date).getTime() - Date.now()) / 6048e5 : null

  if (step === "type") {
    if (t === "landing") push("learn", "t-landing", l("Una landing hace una sola cosa, y la hace bien", "A landing page does one thing, and does it well"), l("Todo empuja a una acción: escribirte, inscribirse o comprar. Si necesitas contar muchas cosas distintas, te conviene un sitio web.", "Everything pushes toward one action: message you, sign up or buy. If you need to tell many different things, a website suits you better."))
    if (t === "website") push("learn", "t-website", l("Un sitio web es tu sede en internet", "A website is your home on the internet"), l("Varias páginas, cada una respondiendo una pregunta del visitante: quién eres, qué ofreces y cómo contactarte.", "Several pages, each answering one visitor question: who you are, what you offer and how to reach you."))
    if (t === "ecommerce") push("learn", "t-store", l("Una tienda es un sitio más una operación", "A store is a website plus an operation"), l("Además de diseñarla, hay que pensar en inventario, envíos, cambios y cobros. Mientras más claro lo tengas, mejor queda.", "Beyond design there's stock, shipping, returns and payments. The clearer you are, the better it turns out."))
    if (t === "webapp" || t === "mobile" || t === "desktop") push("learn", "t-app", l("Una app guarda y procesa información", "An app stores and processes information"), l("A diferencia de una página, cada persona hace cosas dentro. Por eso importa saber quién la usa y para qué tarea.", "Unlike a page, people do things inside it. So it matters who uses it and for what task."))
  }

  if (step === "goal") {
    if (s.goals.length >= 2) push("think", "g-main", l("Si solo pudiera lograr una cosa, ¿cuál sería?", "If it could only achieve one thing, which?"), l("Con varios objetivos, uno manda y los demás acompañan. Ese define el botón más grande de tu sitio.", "With several goals, one leads and the rest support it. That one defines your biggest button."))
    if (goal("community") && !fu("community", "kind")) push("think", "g-comm", l("“Comunidad” puede significar tres cosas", "“Community” can mean three things"), l("Una lista de correo es sencilla; un grupo externo casi no requiere desarrollo; un área de miembros es un proyecto mucho más grande. Elige arriba la que imaginas.", "An email list is simple; an external group needs almost no development; a members area is a much bigger project. Pick the one you picture above."))
    if (t === "landing" && s.goals.length >= 3) push("think", "g-focus", l("Tres objetivos es mucho para una sola página", "Three goals is a lot for one page"), l("Una landing convierte más cuando pide una sola cosa.", "A landing converts better when it asks for one thing."))
    if (!s.audience.trim() && s.goals.length) push("think", "g-aud", l("Imagina a una persona concreta", "Picture one real person"), l("¿Quién es, qué le preocupa y qué la haría escribirte hoy? Esa respuesta mejora los textos, las fotos y los botones.", "Who are they, what worries them, what would make them message you today? That answer improves copy, photos and buttons."))
  }

  if (step === "scope") {
    push("learn", "s-size", l("Más grande no es mejor", "Bigger isn't better"), l("Cada página o pantalla necesita textos, imágenes y mantenimiento. Empezar con lo esencial y crecer suele dar mejores resultados.", "Every page or screen needs copy, images and upkeep. Starting with the essentials and growing usually works better."))
  }

  if (step === "features") {
    if (goal("booking") && !has("booking")) push("fix", "f-book", l("Quieres recibir reservas, pero no marcaste la función", "You want bookings, but didn't pick the feature"), l("Sin un calendario, la gente tendría que escribirte para agendar.", "Without a calendar, people would have to message you to book."), { label: l("Agregar reservas", "Add bookings"), apply: addFeature("booking") })
    if ((goal("sell") || fu("booking", "pay") === "yes") && !has("payments")) push("fix", "f-pay", l("Para cobrar en línea necesitas una pasarela", "Charging online needs a payment gateway"), l("Es el servicio que recibe tarjeta, PSE o Nequi y te deposita el dinero. Cobra una comisión por cada venta.", "It takes cards and local methods and deposits the money to you. It charges a fee per sale."), { label: l("Agregar pagos", "Add payments"), apply: addFeature("payments") })
    if (fu("community", "kind") === "list" && !has("newsletter") && (t === "landing" || t === "website" || t === "ecommerce")) push("fix", "f-news", l("Tu comunidad empieza con una lista", "Your community starts with a list"), l("La suscripción por correo es la forma de armarla, y la lista es tuya.", "Email sign-up is how you build it, and you own the list."), { label: l("Agregar suscripción", "Add newsletter"), apply: addFeature("newsletter") })
    if ((t === "website" || t === "ecommerce") && !has("cms") && s.maintenance !== "monthly") push("think", "f-cms", l("¿Quién cambiará los textos después?", "Who will change the text later?"), l("Con un panel editable (CMS) lo haces tú en minutos. Sin él, cada cambio pasa por un desarrollador.", "With an editable panel (CMS) you do it in minutes. Without it, every change goes through a developer."), { label: l("Quiero editarlo yo", "I want to edit it"), apply: addFeature("cms") })
    if (s.features.length >= 7) push("think", "f-many", l("Son muchas funciones para el primer lanzamiento", "That's a lot for a first launch"), l("Pregúntate cuáles usarías la primera semana. Las demás pueden llegar en una segunda etapa.", "Ask which ones you'd use in week one. The rest can come in a second stage."), s.rollout === "phases" ? undefined : { label: l("Lanzar por etapas", "Launch in stages"), apply: (p) => ({ ...p, rollout: "phases" }) })
  }

  if (step === "design") {
    if (/animaci|impactant|motion|efectos|animation/.test(text) && s.designLevel && s.designLevel !== "premium") push("fix", "d-motion", l("Mencionaste animaciones", "You mentioned animations"), l("El nivel que elegiste incluye detalles sutiles. Las animaciones protagonistas son del nivel Premium con motion.", "The level you picked includes subtle details. Show-stealing animation belongs to Premium with motion."), { label: l("Cambiar a Premium", "Switch to Premium"), apply: (p) => ({ ...p, designLevel: "premium" }) })
    if (Object.values(s.content).includes("need")) push("learn", "d-need", l("El contenido es parte del proyecto", "Content is part of the project"), l("Textos y fotos propios hacen que no parezca una plantilla. Se planean desde el inicio para no frenar el lanzamiento.", "Your own copy and photos keep it from looking like a template. Plan them early so they don't stall launch."))
    push("think", "d-ref", l("Guarda 2 o 3 sitios que te gusten", "Save 2 or 3 sites you like"), l("Y anota qué te gusta de cada uno. Es la forma más rápida de que entendamos tu estilo.", "Note what you like about each. It's the fastest way to share your style."))
  }

  if (step === "tech") {
    if (s.domain && s.domain !== "have") push("learn", "k-domain", l("Tu dominio debe quedar a tu nombre", "Your domain should be in your name"), l("Es tu dirección (tumarca.com) y se paga cada año. Aunque alguien más lo configure, tú debes ser el dueño.", "It's your address (yourbrand.com), paid yearly. Even if someone else sets it up, you should own it."))
    if (s.hosting && s.hosting !== "have") push("learn", "k-host", l("Hosting: el local donde vive tu web", "Hosting: the premises your site lives in"), l("Es un costo aparte del desarrollo. En la propuesta verás cuánto cuesta y quién lo paga.", "It's a cost separate from development. The proposal shows how much and who pays."))
    if (s.status === "redesign" || s.status === "migrate") push("learn", "k-301", l("Renovar sin perder lo ganado", "Renew without losing ground"), l("Si tu sitio actual aparece en Google, las direcciones viejas se redirigen a las nuevas para conservar ese lugar.", "If your current site ranks on Google, old addresses get redirected to the new ones to keep that spot."))
  }

  if (step === "timing") {
    if (e && weeksAvail !== null && weeksAvail < e.weeks[1]) push(weeksAvail < e.weeks[0] ? "fix" : "think", "m-tight", weeksAvail < e.weeks[0] ? l("Esa fecha no alcanza para todo", "That date isn't enough for everything") : l("La fecha está ajustada", "The date is tight"), l(`Lo que describes toma ${e.weeks[0]}–${e.weeks[1]} semanas. Lanzar primero lo esencial te deja cumplir sin sacrificar calidad.`, `What you describe takes ${e.weeks[0]}–${e.weeks[1]} weeks. Launching essentials first lets you hit the date without cutting quality.`), s.rollout === "phases" ? undefined : { label: l("Lanzar por etapas", "Launch in stages"), apply: (p) => ({ ...p, rollout: "phases" }) })
    if (s.priorities.length === 2) push("learn", "m-tri", l("Elegiste dos; la tercera se ajusta", "You picked two; the third flexes"), l("Rapidez, calidad y cantidad de funciones compiten entre sí. Saber cuál cede evita sorpresas.", "Speed, quality and feature count compete. Knowing which one gives avoids surprises."))
  }

  return out.slice(0, 3)
}

/* ─── Take-home plan ─── */
export const GLOSSARY: { term: L; def: L; when: (s: QuoteState) => boolean }[] = [
  { term: l("Landing page", "Landing page"), def: l("Página única pensada para una acción.", "A single page built for one action."), when: (s) => s.type === "landing" },
  { term: l("UX / UI", "UX / UI"), def: l("UX es qué tan fácil se usa; UI es cómo se ve.", "UX is how easy it is to use; UI is how it looks."), when: () => true },
  { term: l("Responsive", "Responsive"), def: l("Se adapta a celular, tablet y computador.", "Adapts to phone, tablet and desktop."), when: () => true },
  { term: l("CTA", "CTA"), def: l("El botón o frase que invita a actuar.", "The button or line that invites action."), when: () => true },
  { term: l("Dominio", "Domain"), def: l("Tu dirección: tumarca.com.", "Your address: yourbrand.com."), when: (s) => !!s.domain },
  { term: l("Hosting", "Hosting"), def: l("El servidor donde vive tu sitio, encendido 24/7.", "The server your site lives on, 24/7."), when: (s) => !!s.hosting },
  { term: l("SEO", "SEO"), def: l("Lo que ayuda a que Google te encuentre.", "What helps Google find you."), when: (s) => s.features.includes("seo") },
  { term: l("CMS", "CMS"), def: l("Panel para cambiar textos y fotos sin programar.", "A panel to edit text and photos without coding."), when: (s) => s.features.includes("cms") || s.features.includes("blog") },
  { term: l("Pasarela de pagos", "Payment gateway"), def: l("Servicio que procesa el cobro y te deposita.", "The service that processes payment and deposits it."), when: (s) => s.features.includes("payments") || s.goals.includes("sell") || s.followups["booking:pay"] === "yes" },
  { term: l("MVP", "MVP"), def: l("La primera versión con lo esencial, para lanzar y aprender.", "The first essential version, to launch and learn."), when: (s) => s.rollout === "phases" },
  { term: l("Redirección 301", "301 redirect"), def: l("Envía una dirección vieja a la nueva sin perder posición en Google.", "Sends an old address to the new one, keeping Google ranking."), when: (s) => s.status === "redesign" || s.status === "migrate" },
  { term: l("API", "API"), def: l("La forma en que dos sistemas se hablan.", "How two systems talk to each other."), when: (s) => s.features.includes("api") || !!s.integrations.trim() },
]

export function thinkList(s: QuoteState): L[] {
  const out: L[] = []
  const goal = (g: string) => s.goals.includes(g)
  out.push(l("¿Qué tendría que pasar en 3 meses para decir “valió la pena”?", "What would need to happen in 3 months for you to say “worth it”?"))
  if (!s.audience.trim()) out.push(l("¿Quién es tu cliente ideal y qué le preocupa?", "Who is your ideal customer and what worries them?"))
  if (hasCourse(s)) out.push(l("¿Fecha de inicio, cupos y modalidad del curso?", "Course start date, seats and format?"))
  if (goal("booking")) out.push(l("¿Cuánto dura cada reserva y qué pasa si alguien cancela?", "How long is each booking, and what if someone cancels?"))
  if (goal("sell")) out.push(l("¿Cómo entregas lo que vendes y qué pasa con los cambios?", "How do you deliver what you sell, and how do returns work?"))
  if (goal("community")) out.push(l("¿Qué recibe alguien por unirse, y con qué frecuencia?", "What does someone get for joining, and how often?"))
  if (goal("leads")) out.push(l("¿Quién responde los mensajes y en cuánto tiempo?", "Who answers the messages, and how fast?"))
  return out.slice(0, 5)
}

export const PROCESS: { title: L; me: L; you: L }[] = [
  { title: l("Conversamos", "We talk"), me: l("Reviso tu plano y te hago preguntas puntuales.", "I review your blueprint and ask specific questions."), you: l("Me cuentas tu negocio.", "You tell me about your business.") },
  { title: l("Propuesta", "Proposal"), me: l("Te envío alcance, etapas, tiempos y precio.", "I send scope, stages, timing and price."), you: l("Eliges lo que te sirve.", "You pick what works for you.") },
  { title: l("Diseño", "Design"), me: l("Diseño las pantallas antes de programar.", "I design the screens before coding."), you: l("Opinas y apruebas.", "You give feedback and approve.") },
  { title: l("Construcción", "Build"), me: l("Desarrollo y te muestro avances.", "I build and show you progress."), you: l("Entregas contenido y pruebas.", "You provide content and test.") },
  { title: l("Lanzamiento", "Launch"), me: l("Publico, y te enseño a usarlo.", "I publish it and show you how to use it."), you: l("Lo estrenas.", "You go live.") },
]

/** Follow-up answers count toward how complete the client's picture is. */
export const followupProgress = (s: QuoteState) => {
  const all = s.goals.flatMap((g) => (FOLLOWUPS[g] ?? []).map((q) => `${g}:${q.id}`))
  return { total: all.length, done: all.filter((k) => s.followups[k]).length }
}
