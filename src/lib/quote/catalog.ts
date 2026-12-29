import type { ExplainerId, L, Option, ProductType } from "./types"

/* ════════════════════════════════════════════════════════════
   Quote catalog — every question, option and hint, ES/EN.
   Copy rule: plain words first, the technical term second.
   ════════════════════════════════════════════════════════════ */

export interface ProductDef {
  id: ProductType
  name: L
  tagline: L
  bestFor: L
  /** chapter index inside the "types" explainer */
  chapter: number
}

export const PRODUCTS: ProductDef[] = [
  {
    id: "landing",
    name: { es: "Landing page", en: "Landing page" },
    tagline: { es: "Una sola página con un solo objetivo", en: "One page, one goal" },
    bestFor: { es: "Campañas, lanzamientos, captar clientes", en: "Campaigns, launches, capturing leads" },
    chapter: 0,
  },
  {
    id: "website",
    name: { es: "Sitio web", en: "Website" },
    tagline: { es: "Varias páginas para presentar tu marca", en: "Several pages that present your brand" },
    bestFor: { es: "Empresas, servicios, portafolios", en: "Companies, services, portfolios" },
    chapter: 1,
  },
  {
    id: "ecommerce",
    name: { es: "Tienda online", en: "Online store" },
    tagline: { es: "Catálogo, carrito y pagos", en: "Catalog, cart and payments" },
    bestFor: { es: "Vender productos por internet", en: "Selling products online" },
    chapter: 2,
  },
  {
    id: "webapp",
    name: { es: "Aplicación web", en: "Web app" },
    tagline: { es: "Una herramienta con usuarios y datos", en: "A tool with users and data" },
    bestFor: { es: "Plataformas, portales, sistemas internos", en: "Platforms, portals, internal systems" },
    chapter: 3,
  },
  {
    id: "mobile",
    name: { es: "App móvil", en: "Mobile app" },
    tagline: { es: "Se instala desde App Store / Google Play", en: "Installed from the App Store / Google Play" },
    bestFor: { es: "Uso diario, cámara, GPS, notificaciones", en: "Daily use, camera, GPS, notifications" },
    chapter: 4,
  },
  {
    id: "desktop",
    name: { es: "App de escritorio", en: "Desktop app" },
    tagline: { es: "Se instala en el computador", en: "Installed on the computer" },
    bestFor: { es: "Trabajo intensivo, sin internet, archivos locales", en: "Heavy work, offline, local files" },
    chapter: 5,
  },
]

export const productName = (t: ProductType | null, lang: "es" | "en") =>
  PRODUCTS.find((p) => p.id === t)?.name[lang] ?? "—"

/* ─── "Not sure" helper: four yes/no questions → a recommendation ─── */
export interface AssistQ {
  id: string
  q: L
  yes: Partial<Record<ProductType, number>>
}

export const ASSIST: AssistQ[] = [
  {
    id: "one-action",
    q: { es: "¿Quieres que la gente haga UNA acción concreta? (escribirte, registrarse, comprar un solo producto)", en: "Do you want people to take ONE concrete action? (contact you, sign up, buy a single product)" },
    yes: { landing: 3 },
  },
  {
    id: "sell",
    q: { es: "¿Vas a vender varios productos con carrito de compras?", en: "Will you sell several products with a shopping cart?" },
    yes: { ecommerce: 4 },
  },
  {
    id: "accounts",
    q: { es: "¿Tus usuarios necesitan una cuenta para guardar o gestionar información?", en: "Do your users need an account to save or manage information?" },
    yes: { webapp: 3, mobile: 2, desktop: 1 },
  },
  {
    id: "phone",
    q: { es: "¿Necesitas cámara, GPS, notificaciones en el celular o funcionar sin internet?", en: "Do you need camera, GPS, phone notifications or working offline?" },
    yes: { mobile: 3, desktop: 1 },
  },
]

/** No "yes" at all → a multi-page website is the safe default. */
export function recommend(answers: Record<string, boolean>): ProductType {
  const score: Record<ProductType, number> = { landing: 0, website: 1, ecommerce: 0, webapp: 0, mobile: 0, desktop: 0 }
  ASSIST.forEach((a) => {
    if (!answers[a.id]) return
    Object.entries(a.yes).forEach(([k, v]) => { score[k as ProductType] += v ?? 0 })
  })
  return (Object.entries(score).sort((a, b) => b[1] - a[1])[0][0]) as ProductType
}

/* ─── Goals ─── */
export const GOALS: Option[] = [
  { id: "sell", label: { es: "Vender en línea", en: "Sell online" } },
  { id: "leads", label: { es: "Conseguir clientes / contactos", en: "Get clients / leads" } },
  { id: "brand", label: { es: "Mostrar mi marca o trabajo", en: "Show my brand or work" } },
  { id: "inform", label: { es: "Informar o educar", en: "Inform or educate" } },
  { id: "automate", label: { es: "Automatizar procesos internos", en: "Automate internal processes" } },
  { id: "manage", label: { es: "Gestionar clientes o usuarios", en: "Manage clients or users" } },
  { id: "booking", label: { es: "Recibir reservas o citas", en: "Take bookings or appointments" } },
  { id: "community", label: { es: "Crear una comunidad", en: "Build a community" } },
]

/* ─── Follow-ups: one or two quick questions under each chosen goal ─── */
export interface FollowQ {
  id: string
  title: L
  options: Option[]
}

const NS: Option = { id: "unsure", unsure: true, label: { es: "No sé todavía", en: "Not sure yet" } }

export const FOLLOWUPS: Record<string, FollowQ[]> = {
  sell: [{
    id: "what",
    title: { es: "¿Qué venderías?", en: "What would you sell?" },
    options: [
      { id: "physical", label: { es: "Productos físicos", en: "Physical products" }, hint: { es: "Con envíos", en: "With shipping" } },
      { id: "digital", label: { es: "Cursos o productos digitales", en: "Courses or digital products" } },
      { id: "services", label: { es: "Servicios o asesorías", en: "Services or consulting" } },
      { id: "tickets", label: { es: "Entradas o cupos", en: "Tickets or seats" } },
    ],
  }],
  leads: [{
    id: "route",
    title: { es: "Cuando alguien te escriba, ¿a dónde debe llegar?", en: "When someone reaches out, where should it go?" },
    options: [
      { id: "email", label: { es: "A mi correo", en: "To my email" } },
      { id: "whatsapp", label: { es: "A mi WhatsApp", en: "To my WhatsApp" } },
      { id: "crm", label: { es: "A un CRM o una hoja de cálculo", en: "To a CRM or a spreadsheet" } },
      NS,
    ],
  }],
  brand: [{
    id: "show",
    title: { es: "¿Qué quieres mostrar principalmente?", en: "What do you mainly want to show?" },
    options: [
      { id: "portfolio", label: { es: "Proyectos o portafolio", en: "Projects or portfolio" } },
      { id: "services", label: { es: "Mis servicios", en: "My services" } },
      { id: "story", label: { es: "Mi historia y equipo", en: "My story and team" } },
      { id: "products", label: { es: "Mis productos", en: "My products" } },
    ],
  }],
  inform: [{
    id: "freq",
    title: { es: "¿Cada cuánto publicarías contenido nuevo?", en: "How often would you publish new content?" },
    options: [
      { id: "weekly", label: { es: "Cada semana", en: "Every week" } },
      { id: "monthly", label: { es: "Cada mes", en: "Every month" } },
      { id: "rarely", label: { es: "Casi nunca, es fijo", en: "Rarely, it's fixed" } },
      NS,
    ],
  }],
  automate: [{
    id: "today",
    title: { es: "¿Cómo haces hoy ese proceso?", en: "How do you run that process today?" },
    options: [
      { id: "sheets", label: { es: "En Excel o Google Sheets", en: "In Excel or Google Sheets" } },
      { id: "manual", label: { es: "En papel o por WhatsApp", en: "On paper or via WhatsApp" } },
      { id: "software", label: { es: "Con otro software", en: "With other software" } },
      NS,
    ],
  }],
  manage: [{
    id: "who",
    title: { es: "¿Quiénes tendrían cuenta?", en: "Who would have an account?" },
    options: [
      { id: "clients", label: { es: "Mis clientes", en: "My clients" } },
      { id: "team", label: { es: "Mi equipo", en: "My team" } },
      { id: "both", label: { es: "Ambos", en: "Both" } },
      NS,
    ],
  }],
  booking: [
    {
      id: "what",
      title: { es: "¿Qué se reserva?", en: "What gets booked?" },
      options: [
        { id: "one", label: { es: "Citas o sesiones 1 a 1", en: "1:1 appointments or sessions" } },
        { id: "group", label: { es: "Cupos en clases, talleres o eventos", en: "Seats in classes, workshops or events" } },
        { id: "space", label: { es: "Espacios o mesas", en: "Spaces or tables" } },
        NS,
      ],
    },
    {
      id: "pay",
      title: { es: "¿Se paga al reservar?", en: "Is it paid when booking?" },
      options: [
        { id: "yes", label: { es: "Sí, se paga al reservar", en: "Yes, paid when booking" } },
        { id: "no", label: { es: "No, se paga después", en: "No, paid later" } },
        NS,
      ],
    },
  ],
  community: [{
    id: "kind",
    title: { es: "¿Cómo imaginas la comunidad?", en: "How do you picture the community?" },
    options: [
      { id: "list", label: { es: "Una lista de correo con novedades", en: "An email list with news" } },
      { id: "group", label: { es: "Un grupo en WhatsApp, Telegram o Discord", en: "A WhatsApp, Telegram or Discord group" } },
      { id: "members", label: { es: "Un área de miembros en el sitio", en: "A members area on the site" }, hint: { es: "Con cuenta y contenido privado", en: "With accounts and private content" } },
      NS,
    ],
  }],
}

export const INDUSTRIES: L[] = [
  { es: "Salud", en: "Health" },
  { es: "Educación", en: "Education" },
  { es: "Restaurantes", en: "Food" },
  { es: "Inmobiliaria", en: "Real estate" },
  { es: "Moda / retail", en: "Fashion / retail" },
  { es: "Servicios profesionales", en: "Professional services" },
  { es: "Tecnología", en: "Tech" },
  { es: "Eventos / música", en: "Events / music" },
  { es: "ONG / fundación", en: "Non-profit" },
]

/* ─── Scope: questions shown depend on the product type ─── */
export interface ScopeQ {
  id: string
  title: L
  why: L
  types: ProductType[]
  options: Option[]
  explainer?: ExplainerId
}

const UNSURE = (extra?: L): Option => ({
  id: "unsure",
  unsure: true,
  label: { es: "No sé todavía", en: "Not sure yet" },
  hint: extra ?? { es: "Lo definimos juntos", en: "We'll define it together" },
})

export const SCOPE: ScopeQ[] = [
  {
    id: "sections",
    types: ["landing"],
    title: { es: "¿Qué tan larga imaginas la página?", en: "How long do you picture the page?" },
    why: { es: "Una landing se mide en secciones: cada bloque cuenta una parte de la historia.", en: "A landing is measured in sections: each block tells part of the story." },
    options: [
      { id: "s1", label: { es: "Esencial · 4–5 secciones", en: "Essential · 4–5 sections" }, hint: { es: "Portada, beneficios, testimonios, llamado a la acción", en: "Hero, benefits, testimonials, call to action" } },
      { id: "s2", label: { es: "Completa · 6–8 secciones", en: "Complete · 6–8 sections" }, hint: { es: "Suma precios, preguntas frecuentes, proceso", en: "Adds pricing, FAQ, process" } },
      { id: "s3", label: { es: "Extensa · 9 o más", en: "Extensive · 9 or more" }, hint: { es: "Storytelling largo, varias ofertas", en: "Long storytelling, several offers" } },
      UNSURE(),
    ],
  },
  {
    id: "pages",
    types: ["website"],
    title: { es: "¿Cuántas páginas tendría?", en: "How many pages would it have?" },
    why: { es: "Inicio, Nosotros, Servicios y Contacto ya son 4. Cada servicio con su página suma.", en: "Home, About, Services and Contact are already 4. A page per service adds up." },
    options: [
      { id: "p1", label: { es: "1 a 5 páginas", en: "1 to 5 pages" }, hint: { es: "Presencia esencial", en: "Essential presence" } },
      { id: "p2", label: { es: "6 a 10 páginas", en: "6 to 10 pages" }, hint: { es: "Empresa con varios servicios", en: "Company with several services" } },
      { id: "p3", label: { es: "11 a 20 páginas", en: "11 to 20 pages" }, hint: { es: "Sitio corporativo", en: "Corporate site" } },
      { id: "p4", label: { es: "Más de 20", en: "More than 20" }, hint: { es: "Portal con mucho contenido", en: "Content-heavy portal" } },
      UNSURE(),
    ],
  },
  {
    id: "products",
    types: ["ecommerce"],
    title: { es: "¿Cuántos productos venderías?", en: "How many products would you sell?" },
    why: { es: "Define cómo se organiza el catálogo, los filtros y la carga inicial.", en: "It shapes how the catalog, filters and initial upload are organized." },
    options: [
      { id: "c1", label: { es: "Hasta 20", en: "Up to 20" } },
      { id: "c2", label: { es: "21 a 100", en: "21 to 100" } },
      { id: "c3", label: { es: "101 a 500", en: "101 to 500" } },
      { id: "c4", label: { es: "Más de 500", en: "More than 500" } },
      UNSURE(),
    ],
  },
  {
    id: "screens",
    types: ["webapp", "mobile", "desktop"],
    title: { es: "¿Cuántas pantallas principales imaginas?", en: "How many main screens do you picture?" },
    why: { es: "Una pantalla es una vista distinta: inicio, perfil, lista de pedidos, configuración…", en: "A screen is a distinct view: home, profile, order list, settings…" },
    options: [
      { id: "x1", label: { es: "Hasta 5", en: "Up to 5" }, hint: { es: "Herramienta enfocada", en: "Focused tool" } },
      { id: "x2", label: { es: "6 a 15", en: "6 to 15" }, hint: { es: "Producto completo", en: "Full product" } },
      { id: "x3", label: { es: "16 a 30", en: "16 to 30" }, hint: { es: "Plataforma con módulos", en: "Platform with modules" } },
      { id: "x4", label: { es: "Más de 30", en: "More than 30" }, hint: { es: "Sistema grande", en: "Large system" } },
      UNSURE(),
    ],
  },
  {
    id: "roles",
    types: ["webapp", "mobile", "desktop", "ecommerce"],
    explainer: "roles",
    title: { es: "¿Cuántos tipos de usuario habrá?", en: "How many kinds of user will there be?" },
    why: { es: "Ej: administrador, vendedor y cliente ven cosas distintas. Cada tipo es un 'rol'.", en: "E.g. admin, seller and customer see different things. Each kind is a 'role'." },
    options: [
      { id: "r1", label: { es: "Uno solo", en: "Just one" }, hint: { es: "Todos ven lo mismo", en: "Everyone sees the same" } },
      { id: "r2", label: { es: "2 o 3", en: "2 or 3" }, hint: { es: "Ej: admin + cliente", en: "E.g. admin + customer" } },
      { id: "r3", label: { es: "4 o más", en: "4 or more" }, hint: { es: "Permisos detallados", en: "Detailed permissions" } },
      UNSURE(),
    ],
  },
  {
    id: "users",
    types: ["webapp", "mobile", "ecommerce"],
    title: { es: "¿Cuántas personas la usarían al mes?", en: "How many people would use it per month?" },
    why: { es: "No cambia el diseño, pero sí cómo se prepara el servidor para que no se caiga.", en: "It doesn't change the design, but it changes how the server is prepared so it doesn't go down." },
    options: [
      { id: "u1", label: { es: "Menos de 1.000", en: "Under 1,000" } },
      { id: "u2", label: { es: "1.000 a 10.000", en: "1,000 to 10,000" } },
      { id: "u3", label: { es: "10.000 a 100.000", en: "10,000 to 100,000" } },
      { id: "u4", label: { es: "Más de 100.000", en: "Over 100,000" } },
      UNSURE(),
    ],
  },
]

export const PLATFORMS: Record<"mobile" | "desktop", { title: L; why: L; options: Option[] }> = {
  mobile: {
    title: { es: "¿En qué celulares?", en: "On which phones?" },
    why: { es: "Con una sola base de código se pueden publicar ambas tiendas.", en: "A single codebase can ship to both stores." },
    options: [
      { id: "ios", label: { es: "iPhone (iOS)", en: "iPhone (iOS)" } },
      { id: "android", label: { es: "Android", en: "Android" } },
    ],
  },
  desktop: {
    title: { es: "¿En qué computadores?", en: "On which computers?" },
    why: { es: "Cada sistema operativo se empaqueta y se prueba por separado.", en: "Each operating system is packaged and tested separately." },
    options: [
      { id: "win", label: { es: "Windows", en: "Windows" } },
      { id: "mac", label: { es: "macOS", en: "macOS" } },
      { id: "linux", label: { es: "Linux", en: "Linux" } },
    ],
  },
}

/* ─── Features ─── */
export type FeatureGroup = "reach" | "users" | "sales" | "content" | "connect"

export interface FeatureDef {
  id: string
  group: FeatureGroup
  label: L
  desc: L
  /** 1 light · 2 medium · 3 heavy */
  weight: 1 | 2 | 3
  types: ProductType[]
  explainer?: ExplainerId
}

const ALL: ProductType[] = ["landing", "website", "ecommerce", "webapp", "mobile", "desktop"]

export const FEATURE_GROUPS: { id: FeatureGroup; label: L }[] = [
  { id: "reach", label: { es: "Captar y comunicar", en: "Reach and communicate" } },
  { id: "users", label: { es: "Usuarios y datos", en: "Users and data" } },
  { id: "sales", label: { es: "Ventas y pagos", en: "Sales and payments" } },
  { id: "content", label: { es: "Contenido y gestión", en: "Content and management" } },
  { id: "connect", label: { es: "Conectar y automatizar", en: "Connect and automate" } },
]

export const FEATURES: FeatureDef[] = [
  { id: "contact-form", group: "reach", weight: 1, types: ALL, label: { es: "Formularios de contacto", en: "Contact forms" }, desc: { es: "Las personas te escriben y te llega un correo", en: "People write to you and you get an email" } },
  { id: "whatsapp", group: "reach", weight: 1, types: ["landing", "website", "ecommerce", "webapp"], label: { es: "Botón de WhatsApp", en: "WhatsApp button" }, desc: { es: "Abre el chat contigo en un toque", en: "Opens a chat with you in one tap" } },
  { id: "newsletter", group: "reach", weight: 1, types: ["landing", "website", "ecommerce"], label: { es: "Suscripción por correo", en: "Email newsletter" }, desc: { es: "Recoge correos para enviar novedades", en: "Collects emails to send news" } },
  { id: "seo", group: "reach", weight: 1, types: ["landing", "website", "ecommerce"], explainer: "seo", label: { es: "Aparecer en Google (SEO)", en: "Show up on Google (SEO)" }, desc: { es: "Estructura y métricas para que te encuentren", en: "Structure and metrics so people find you" } },
  { id: "i18n", group: "reach", weight: 1, types: ALL, explainer: "i18n", label: { es: "Varios idiomas", en: "Multiple languages" }, desc: { es: "La misma experiencia en español, inglés…", en: "The same experience in Spanish, English…" } },
  { id: "notifications", group: "reach", weight: 2, types: ["ecommerce", "webapp", "mobile", "desktop"], label: { es: "Notificaciones", en: "Notifications" }, desc: { es: "Avisos por correo o en el celular", en: "Alerts by email or on the phone" } },

  { id: "auth", group: "users", weight: 2, types: ["website", "ecommerce", "webapp", "mobile", "desktop"], explainer: "auth", label: { es: "Registro e inicio de sesión", en: "Sign-up and login" }, desc: { es: "Cada persona entra con su cuenta", en: "Each person signs in with their account" } },
  { id: "dashboard", group: "users", weight: 3, types: ["ecommerce", "webapp", "mobile", "desktop"], label: { es: "Reportes y métricas", en: "Reports and metrics" }, desc: { es: "Gráficas e indicadores para decidir", en: "Charts and indicators to decide" } },
  { id: "uploads", group: "users", weight: 1, types: ["website", "webapp", "mobile", "desktop"], label: { es: "Subir archivos", en: "File uploads" }, desc: { es: "Fotos, documentos, PDFs", en: "Photos, documents, PDFs" } },
  { id: "chat", group: "users", weight: 3, types: ["webapp", "mobile", "desktop"], label: { es: "Chat o mensajería", en: "Chat or messaging" }, desc: { es: "Conversaciones en tiempo real dentro de la app", en: "Real-time conversations inside the app" } },
  { id: "maps", group: "users", weight: 1, types: ["website", "webapp", "mobile"], label: { es: "Mapas y ubicación", en: "Maps and location" }, desc: { es: "Mostrar sedes, rutas o la posición del usuario", en: "Show locations, routes or the user's position" } },
  { id: "offline", group: "users", weight: 3, types: ["webapp", "mobile", "desktop"], explainer: "offline", label: { es: "Funcionar sin internet", en: "Works offline" }, desc: { es: "Sigue funcionando y sincroniza al volver la señal", en: "Keeps working and syncs when signal returns" } },

  { id: "payments", group: "sales", weight: 3, types: ALL, explainer: "payments", label: { es: "Pagos en línea", en: "Online payments" }, desc: { es: "Tarjeta, PSE, Nequi… con pasarela segura", en: "Card and local methods via a secure gateway" } },
  { id: "subscriptions", group: "sales", weight: 3, types: ["website", "webapp", "mobile"], label: { es: "Suscripciones", en: "Subscriptions" }, desc: { es: "Cobros recurrentes mes a mes", en: "Recurring monthly charges" } },
  { id: "booking", group: "sales", weight: 2, types: ["landing", "website", "webapp", "mobile"], label: { es: "Reservas y agenda", en: "Bookings and calendar" }, desc: { es: "Elegir fecha y hora disponible", en: "Pick an available date and time" } },
  { id: "search", group: "sales", weight: 1, types: ["website", "ecommerce", "webapp", "mobile", "desktop"], label: { es: "Buscador y filtros", en: "Search and filters" }, desc: { es: "Encontrar rápido entre mucho contenido", en: "Find things fast in lots of content" } },

  { id: "cms", group: "content", weight: 2, types: ["landing", "website", "ecommerce"], explainer: "cms", label: { es: "Editar contenido tú mismo (CMS)", en: "Edit content yourself (CMS)" }, desc: { es: "Cambias textos e imágenes sin programar", en: "Change text and images without coding" } },
  { id: "blog", group: "content", weight: 2, types: ["landing", "website", "ecommerce", "webapp"], label: { es: "Blog o noticias", en: "Blog or news" }, desc: { es: "Publicar artículos con frecuencia", en: "Publish articles regularly" } },
  { id: "admin", group: "content", weight: 3, types: ["ecommerce", "webapp", "mobile", "desktop"], label: { es: "Panel de administración", en: "Admin panel" }, desc: { es: "Gestionar usuarios, pedidos y datos", en: "Manage users, orders and data" } },

  { id: "api", group: "connect", weight: 3, types: ALL, explainer: "api", label: { es: "Conectar con otros sistemas", en: "Connect to other systems" }, desc: { es: "CRM, facturación, inventario, Google Sheets…", en: "CRM, invoicing, inventory, Google Sheets…" } },
  { id: "ai", group: "connect", weight: 3, types: ALL, label: { es: "Funciones con IA", en: "AI features" }, desc: { es: "Asistente, recomendaciones, resúmenes automáticos", en: "Assistant, recommendations, automatic summaries" } },
]

export const RECOMMENDED: Record<ProductType, string[]> = {
  landing: ["contact-form", "whatsapp", "seo"],
  website: ["contact-form", "cms", "seo"],
  ecommerce: ["payments", "search", "seo"],
  webapp: ["auth", "admin", "dashboard"],
  mobile: ["auth", "notifications"],
  desktop: ["auth", "offline"],
}

/* ─── Design & content ─── */
export const BRAND: Option[] = [
  { id: "complete", label: { es: "Sí, tengo marca completa", en: "Yes, a full brand" }, hint: { es: "Logo, colores y tipografías definidos", en: "Logo, colors and fonts defined" } },
  { id: "logo", label: { es: "Solo tengo el logo", en: "Only the logo" }, hint: { es: "Completamos colores y estilo", en: "We'll complete colors and style" } },
  { id: "none", label: { es: "No, necesito crearla", en: "No, I need one" }, hint: { es: "Diseñamos la identidad desde cero", en: "We design the identity from scratch" } },
  UNSURE(),
]

export const DESIGN_LEVEL: Option[] = [
  { id: "template", explainer: "design", label: { es: "Funcional y rápido", en: "Functional and fast" }, hint: { es: "Estructura probada, adaptada a tu marca", en: "Proven structure, adapted to your brand" } },
  { id: "custom", explainer: "design", label: { es: "Diseño a medida", en: "Custom design" }, hint: { es: "Composición única pensada para tu negocio", en: "A unique layout built for your business" } },
  { id: "premium", explainer: "design", label: { es: "Premium con motion", en: "Premium with motion" }, hint: { es: "Animaciones e interacciones que impactan", en: "Animations and interactions that impress" } },
  UNSURE(),
]

export const CONTENT_KINDS: { id: string; label: L }[] = [
  { id: "texts", label: { es: "Textos", en: "Copy" } },
  { id: "images", label: { es: "Fotos e imágenes", en: "Photos and images" } },
  { id: "video", label: { es: "Videos", en: "Videos" } },
]

export const CONTENT_READY: Option[] = [
  { id: "have", label: { es: "Los tengo", en: "I have it" } },
  { id: "partial", label: { es: "Una parte", en: "Some" } },
  { id: "need", label: { es: "Necesito ayuda", en: "I need help" } },
]

/* ─── Technical ─── */
export const STATUS: Option[] = [
  { id: "new", label: { es: "Es nuevo, desde cero", en: "It's new, from scratch" } },
  { id: "redesign", label: { es: "Ya existe y quiero renovarlo", en: "It exists and I want to renew it" } },
  { id: "migrate", label: { es: "Quiero cambiarlo de plataforma", en: "I want to move it to another platform" }, hint: { es: "Ej: de Wix o WordPress a algo propio", en: "E.g. from Wix or WordPress to something custom" } },
]

export const DOMAIN: Option[] = [
  { id: "have", label: { es: "Ya tengo uno", en: "I already have one" }, hint: { es: "Ej: tumarca.com", en: "E.g. yourbrand.com" } },
  { id: "need", label: { es: "Necesito comprarlo", en: "I need to buy one" } },
  { id: "unsure", unsure: true, explainer: "domain", label: { es: "No sé qué es", en: "I don't know what it is" }, hint: { es: "Mira el video de 10 segundos", en: "Watch the 10-second clip" } },
]

export const HOSTING: Option[] = [
  { id: "have", label: { es: "Ya tengo servidor / hosting", en: "I already have hosting" } },
  { id: "need", label: { es: "Que lo gestione Daniel", en: "Let Daniel handle it" }, hint: { es: "Opción recomendada", en: "Recommended" } },
  { id: "unsure", unsure: true, explainer: "domain", label: { es: "No sé qué es", en: "I don't know what it is" } },
]

export const MAINTENANCE: Option[] = [
  { id: "monthly", label: { es: "Acompañamiento mensual", en: "Monthly support" }, hint: { es: "Actualizaciones, respaldos, mejoras", en: "Updates, backups, improvements" } },
  { id: "ondemand", label: { es: "Solo cuando lo necesite", en: "Only when I need it" } },
  { id: "none", label: { es: "Lo manejo yo después", en: "I'll handle it afterwards" }, hint: { es: "Incluye capacitación de entrega", en: "Includes a handover training" } },
  UNSURE(),
]

/* ─── Timing ─── */
export const DEADLINE: Option[] = [
  { id: "asap", label: { es: "Lo antes posible", en: "As soon as possible" } },
  { id: "1m", label: { es: "En 1 mes", en: "In 1 month" } },
  { id: "3m", label: { es: "En 2–3 meses", en: "In 2–3 months" } },
  { id: "flex", label: { es: "Flexible", en: "Flexible" }, hint: { es: "Prima la calidad", en: "Quality first" } },
  { id: "date", label: { es: "Tengo una fecha", en: "I have a date" }, hint: { es: "Un evento o lanzamiento", en: "An event or launch" } },
]

export const PRIORITIES: Option[] = [
  { id: "speed", explainer: "triangle", label: { es: "Rapidez", en: "Speed" }, hint: { es: "Lanzar pronto", en: "Launch soon" } },
  { id: "quality", explainer: "triangle", label: { es: "Detalle y calidad", en: "Detail and quality" }, hint: { es: "Que se sienta impecable", en: "It should feel flawless" } },
  { id: "scope", explainer: "triangle", label: { es: "Más funciones", en: "More features" }, hint: { es: "Que haga muchas cosas", en: "It should do many things" } },
]

export const ROLLOUT: Option[] = [
  { id: "all", label: { es: "Todo de una vez", en: "Everything at once" } },
  { id: "phases", explainer: "mvp", label: { es: "Por etapas (MVP)", en: "In stages (MVP)" }, hint: { es: "Lanzas lo esencial y creces", en: "Launch the essentials and grow" } },
  UNSURE(),
]

export const CHANNELS: Option[] = [
  { id: "email", label: { es: "Correo", en: "Email" } },
  { id: "whatsapp", label: { es: "WhatsApp", en: "WhatsApp" } },
  { id: "call", label: { es: "Videollamada", en: "Video call" } },
]

export const findOpt = (opts: Option[], id: string | null | undefined) => opts.find((o) => o.id === id)
