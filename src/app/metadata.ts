// SEO metadata and the single JSON-LD graph for the portfolio.
// Every fact here comes from the site copy or the CV; keep them in sync when either changes.
import type { Metadata } from "next"
import { projectsContent } from "@/constants/projects"
import type { SiteSettings } from "@/lib/settings"

/** The public address. Vercel reports the project's production domain at build time, so a custom domain is picked up on the next deploy.
    NEXT_PUBLIC_SITE_URL overrides it. Server only: do not import siteConfig.url from a client component. */
const VERCEL_DOMAIN = process.env.VERCEL_PROJECT_PRODUCTION_URL
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (VERCEL_DOMAIN ? `https://${VERCEL_DOMAIN}` : "https://portfolio-daniel-ricardo.vercel.app")).replace(/\/+$/, "")

export const siteConfig = {
  name: "Daniel Escorcia",
  fullName: "Daniel Ricardo Escorcia",
  title: "Ingeniero de Sistemas & Desarrollador Web",
  titleEn: "Systems Engineer & Web Developer",
  description:
    "Daniel Escorcia, Ingeniero de Sistemas y desarrollador web en Barranquilla, Colombia. Diseño y desarrollo landing pages, sitios web, e-commerce y plataformas con React, Next.js, TypeScript y animación GSAP.",
  descriptionEn:
    "Daniel Escorcia, Systems Engineer and web developer based in Barranquilla, Colombia. I design and build landing pages, websites, e-commerce and web platforms with React, Next.js, TypeScript and GSAP animation.",
  url: SITE_URL,
  email: "danieles1217@gmail.com",
  image: "/opt/me-no-bg3.webp",
  cv: {
    es: "/pdf/Daniel Escorcia - Desarrollador Web.pdf",
    en: "/pdf/Daniel Escorcia - Web Developer.pdf",
  },
  links: {
    github: "https://github.com/ingdanielen",
    linkedin: "https://www.linkedin.com/in/daniel-escorcia-b68182269/",
    instagram: "https://www.instagram.com/daniel.ricardopr/",
  },
}

export const seoMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | ${siteConfig.title}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: `${siteConfig.name} — Portafolio`,
  keywords: [
    "Daniel Escorcia",
    "Daniel Ricardo Escorcia",
    "Ingeniero de Sistemas",
    "Systems Engineer",
    "Desarrollador web",
    "Web developer",
    "Desarrollador frontend",
    "Frontend developer",
    "Desarrollador web Barranquilla",
    "Desarrollador web Colombia",
    "Web developer Colombia",
    "Frontend developer Colombia",
    "Barranquilla",
    "Colombia",
    "Landing pages",
    "Diseño y desarrollo de sitios web",
    "E-commerce",
    "Tiendas online",
    "Plataformas web",
    "Animación web",
    "Motion design",
    "GSAP",
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "SEO técnico",
    "Portafolio desarrollador web",
  ],
  authors: [{ name: siteConfig.fullName, url: siteConfig.url }],
  creator: siteConfig.fullName,
  publisher: siteConfig.fullName,
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // The page is one URL; ?lang=en serves the English copy (read by the language provider).
  alternates: {
    canonical: "/",
    // hreflang links are rendered in layout.tsx: Next strips the ?lang=en query from metadata alternates
  },
  openGraph: {
    type: "profile",
    firstName: "Daniel",
    lastName: "Escorcia",
    locale: "es_CO",
    alternateLocale: ["en_US"],
    url: "/",
    siteName: `${siteConfig.name} — Portafolio`,
    title: `${siteConfig.name} | ${siteConfig.title}`,
    description: siteConfig.description,
    // og:image comes from app/opengraph-image.tsx
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.title}`,
    description: siteConfig.description,
  },
  // Paste the tokens from Google Search Console / Bing Webmaster Tools once the domain is verified:
  // verification: {
  //   google: "GOOGLE_SITE_VERIFICATION_TOKEN",
  //   other: { "msvalidate.01": "BING_VERIFICATION_TOKEN" },
  // },
  category: "technology",
  other: {
    "geo.region": "CO-ATL",
    "geo.placename": "Barranquilla",
  },
}

const abs = (p: string) => (p.startsWith("http") ? p : `${siteConfig.url}${encodeURI(p)}`)

const SERVICES = [
  { name: "Landing pages", description: "Landing pages con animación scroll-driven, motion y SEO técnico." },
  { name: "Sitios web corporativos", description: "Sitios web a la medida para marcas, empresas e instituciones, con CMS cuando el contenido lo necesita." },
  { name: "E-commerce", description: "Tiendas online con catálogo, carrito de compras y pasarela de pagos." },
  { name: "Plataformas y aplicaciones web", description: "Interfaces de plataformas web con React, Next.js, TypeScript y manejo de estado." },
  { name: "Motion y animación web", description: "Microinteracciones, animaciones GSAP y piezas de motion graphics." },
]

const faq = (site: SiteSettings) => [
  {
    q: "¿Quién es Daniel Escorcia?",
    a: "Daniel Ricardo Escorcia es Ingeniero de Sistemas titulado de la Universidad de la Costa (2025) y desarrollador web de Barranquilla, Colombia. Trabaja como desarrollador frontend en Litsight desde julio de 2025.",
  },
  {
    q: "¿Qué tipo de proyectos desarrolla?",
    a: "Landing pages, sitios web corporativos, e-commerce, plataformas web y animación web. Entre sus proyectos están el portafolio de BAZA Estudio, el sitio de la escuela de música Allegretto Salmo 150, el sitio multilingüe de MSC Surveyors, la plataforma de los Juegos Intercolegiados Nacionales 2025 y las plataformas de Litsight.",
  },
  {
    q: "¿Con qué tecnologías trabaja?",
    a: "React, Next.js, TypeScript, JavaScript, Tailwind CSS, GSAP, Framer Motion, Redux, Node.js, Express, PostgreSQL, Python, Sanity CMS, WordPress, Figma y Adobe (Photoshop, After Effects, Premiere).",
  },
  {
    q: "¿Está disponible para proyectos freelance?",
    a: site.availability === "closed"
      ? "Por ahora su agenda está completa. Puedes escribirle para saber cuándo abre cupos."
      : "Sí. Según su portafolio, está disponible para trabajos freelance y oportunidades laborales.",
  },
  {
    q: "¿Cómo contactar a Daniel Escorcia?",
    a: `Por correo a ${site.email}, con el formulario de contacto de su portafolio o por LinkedIn.`,
  },
]

/** One JSON-LD graph: Person, WebSite, ProfilePage, projects, services and FAQ. */
export function generateJsonLd(site: SiteSettings) {
  const personId = `${siteConfig.url}/#person`
  const websiteId = `${siteConfig.url}/#website`
  const projects = (projectsContent.es.projects.professional as { title: string; description: string; liveUrl?: string; tags: string[]; image: string }[])
    .filter((p) => p.liveUrl && p.liveUrl !== "#" && !site.hiddenProjects.includes(p.image))

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: siteConfig.fullName,
        alternateName: siteConfig.name,
        givenName: "Daniel Ricardo",
        familyName: "Escorcia",
        jobTitle: ["Ingeniero de Sistemas", "Desarrollador web", "Frontend Developer"],
        description: siteConfig.description,
        url: siteConfig.url,
        image: abs(siteConfig.image),
        email: `mailto:${site.email}`,
        address: { "@type": "PostalAddress", addressLocality: "Barranquilla", addressRegion: "Atlántico", addressCountry: "CO" },
        nationality: { "@type": "Country", name: "Colombia" },
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "Universidad de la Costa", alternateName: "CUC", address: { "@type": "PostalAddress", addressLocality: "Barranquilla", addressCountry: "CO" } },
          { "@type": "EducationalOrganization", name: "Servicio Nacional de Aprendizaje (SENA)" },
        ],
        hasCredential: {
          "@type": "EducationalOccupationalCredential",
          name: "Ingeniero de Sistemas",
          credentialCategory: "degree",
          dateCreated: "2025-09",
          recognizedBy: { "@type": "CollegeOrUniversity", name: "Universidad de la Costa" },
        },
        worksFor: { "@type": "Organization", name: "Litsight", url: "https://litsight.pro/" },
        hasOccupation: {
          "@type": "Occupation",
          name: "Desarrollador frontend",
          occupationLocation: { "@type": "City", name: "Barranquilla" },
          skills: "React, Next.js, TypeScript, Tailwind CSS, GSAP, Redux, Node.js, PostgreSQL, Figma",
        },
        knowsAbout: [
          "Desarrollo web", "Desarrollo frontend", "Landing pages", "E-commerce", "Plataformas web", "Animación web",
          "Motion graphics", "SEO técnico", "React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "GSAP",
          "Redux", "Node.js", "PostgreSQL", "Sanity CMS", "WordPress", "Figma", "UI/UX",
        ],
        knowsLanguage: [
          { "@type": "Language", name: "Español", alternateName: "es" },
          { "@type": "Language", name: "English", alternateName: "en" },
        ],
        sameAs: [site.linkedin, site.github, site.instagram].filter(Boolean),
        subjectOf: [
          { "@type": "DigitalDocument", name: "CV — Desarrollador Web (ES)", url: abs(siteConfig.cv.es), inLanguage: "es" },
          { "@type": "DigitalDocument", name: "CV — Web Developer (EN)", url: abs(siteConfig.cv.en), inLanguage: "en" },
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteConfig.url,
        name: `${siteConfig.name} — Portafolio`,
        description: siteConfig.description,
        inLanguage: ["es-CO", "en-US"],
        author: { "@id": personId },
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteConfig.url}/#profile`,
        url: siteConfig.url,
        name: `${siteConfig.name} | ${siteConfig.title}`,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
        inLanguage: "es-CO",
        primaryImageOfPage: abs(siteConfig.image),
      },
      {
        "@type": "ItemList",
        "@id": `${siteConfig.url}/#projects`,
        name: "Proyectos destacados de Daniel Escorcia",
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "WebSite",
            name: p.title,
            url: p.liveUrl,
            description: p.description,
            keywords: p.tags.join(", "),
            creator: { "@id": personId },
          },
        })),
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteConfig.url}/#services`,
        name: `${siteConfig.name} — Desarrollo web`,
        url: siteConfig.url,
        description: "Diseño y desarrollo de landing pages, sitios web, e-commerce, plataformas web y animación.",
        image: abs(siteConfig.image),
        email: site.email,
        founder: { "@id": personId },
        address: { "@type": "PostalAddress", addressLocality: "Barranquilla", addressRegion: "Atlántico", addressCountry: "CO" },
        areaServed: { "@type": "Country", name: "Colombia" },
        availableLanguage: ["es", "en"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Servicios",
          itemListElement: SERVICES.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.name, description: s.description, provider: { "@id": personId } },
          })),
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${siteConfig.url}/#faq`,
        inLanguage: "es-CO",
        mainEntity: faq(site).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  }
}
