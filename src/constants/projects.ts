// Scroll "moments" per project: real captures of each site, played inside the
// browser frame while the project card stays pinned. `path` is shown in the URL bar.
export type Moment = { image: string; label: string; path?: string }
const m = (key: string, n: number, label: string, path = "/"): Moment => ({ image: `/projects/m-${key}-${n}.webp`, label, path })

const MOMENTS: Record<"es" | "en", Record<string, Moment[]>> = {
  es: {
    baza: [m("baza", 1, "Hero"), m("baza", 2, "Proyectos destacados", "/#work"), m("baza", 3, "Pósters", "/#posters"), m("baza", 4, "Redes sociales", "/#social")],
    allegretto: [m("allegretto", 1, "Inicio"), m("allegretto", 2, "Instrumentos", "/#cursos"), m("allegretto", 3, "Programas por edad", "/#edades"), m("allegretto", 4, "Galería", "/galeria"), m("allegretto", 5, "Cursos", "/cursos")],
    msc: [m("msc", 1, "Inicio"), m("msc", 2, "Servicios"), m("msc", 3, "Inspecciones"), m("msc", 4, "Contacto")],
    jin: [m("jin", 1, "Inicio"), m("jin", 2, "Novedades"), m("jin", 3, "Inscripciones"), m("jin", 4, "Galería multimedia")],
    fervor: [m("fervor", 1, "Inicio"), m("fervor", 2, "Galería"), m("fervor", 3, "Momentos")],
    landing: [{ image: "/projects/landing-litsight.png", label: "Landing", path: "/" }],
    app: [{ image: "/projects/app-litsight.png", label: "Plataforma", path: "/" }, m("app", 1, "Inicio de sesión", "/login")],
    play: [m("play", 1, "Acceso del facilitador", "/login")],
  },
  en: {
    baza: [m("baza", 1, "Hero"), m("baza", 2, "Featured work", "/#work"), m("baza", 3, "Posters", "/#posters"), m("baza", 4, "Social media", "/#social")],
    allegretto: [m("allegretto", 1, "Home"), m("allegretto", 2, "Instruments", "/#cursos"), m("allegretto", 3, "Programs by age", "/#edades"), m("allegretto", 4, "Gallery", "/galeria"), m("allegretto", 5, "Courses", "/cursos")],
    msc: [m("msc", 1, "Home"), m("msc", 2, "Services"), m("msc", 3, "Inspections"), m("msc", 4, "Contact")],
    jin: [m("jin", 1, "Home"), m("jin", 2, "News"), m("jin", 3, "Registration"), m("jin", 4, "Media gallery")],
    fervor: [m("fervor", 1, "Home"), m("fervor", 2, "Gallery"), m("fervor", 3, "Moments")],
    landing: [{ image: "/projects/landing-litsight.png", label: "Landing", path: "/" }],
    app: [{ image: "/projects/app-litsight.png", label: "Platform", path: "/" }, m("app", 1, "Sign in", "/login")],
    play: [m("play", 1, "Facilitator access", "/login")],
  },
}

export const projectsContent = {
  es: {
    title: "Proyectos destacados",
    description: "Una selección de mis trabajos más recientes en desarrollo web y producción de contenido.",
    professionalTitle: "Proyectos Profesionales",
    personalTitle: "Proyectos Personales",
    viewProject: "Ver proyecto",
    viewCode: "Ver código",
    projects: {
      professional: [
        {
          title: "BAZA — Portafolio de diseño gráfico",
          description:
            "Portafolio creativo para una diseñadora gráfica de Barranquilla: identidad de marca, print, editorial y social. Secciones fijadas con desplazamiento horizontal y vertical, parallax, visor de revistas, galerías por servicio y cotizador directo a WhatsApp. Optimizado para móvil y tablet.",
          image: "/projects/baza-estudio.webp",
          tags: ["HTML", "CSS", "JavaScript", "GSAP", "ScrollTrigger", "Vercel"],
          liveUrl: "https://baza-portfolio.vercel.app",
          moments: MOMENTS.es.baza,
          featured: true,
        },
        {
          title: "Allegretto Salmo 150 — Escuela de música",
          description:
            "Sitio web desarrollado desde cero para una escuela de música de Barranquilla: hero con reproductor, piano interactivo con sonido, selector de programas por edad controlado por scroll, metrónomo, galería de 680+ fotos optimizadas por álbum, transiciones de ruta tipo telón y mapa de la sede. Contenido gestionable con Sanity y SEO técnico (JSON-LD, sitemap, metadatos por ruta).",
          image: "/projects/allegretto-2026.webp",
          tags: ["Next.js 15", "TypeScript", "GSAP", "Lenis", "Sanity CMS", "SEO"],
          liveUrl: "https://allegretto-150.vercel.app",
          moments: MOMENTS.es.allegretto,
          featured: true,
        },
        {
          title: "MSC Surveyors",
          description:
            "Sitio web corporativo para compañía internacional de inspección marítima. Cuenta con un CMS personalizado basado en Git que sincroniza automáticamente los cambios de contenido con GitHub, activando despliegues instantáneos. Incluye soporte multilingüe (ES/EN/ZH), panel de administración con doble autenticación, blog y galería de imágenes.",
          image: "/projects/msc-surveyors.webp",
          tags: ["Next.js", "TypeScript", "Tailwind CSS", "NextAuth.js", "GitHub API", "Framer Motion"],
          liveUrl: "https://mscsurveyors.org",
          moments: MOMENTS.es.msc,
          featured: true,
        },
        {
          title: "Juegos Intercolegiados 2025",
          description:
            "Plataforma web para la inscripción y gestión de los Juegos Intercolegiados Nacionales 2025. Desarrollada con Next.js, TypeScript y Tailwind CSS.",
          image: "/projects/jin-img.png",
          tags: ["Next.js", "TypeScript", "Tailwind CSS", "Redux"],
          liveUrl: "https://www.juegosintercolegiados.com.co/",
          moments: MOMENTS.es.jin,
          featured: true,
        },
        {
          title: "Fervor",
          description:
            "En tiempos en que el ruido del mundo intenta apagar la fe, Fervor es una invitación a volver al fuego original: la presencia viva de Dios. Más que un evento, es una experiencia diseñada para renovar tu pasión, fortalecer tu fe y reavivar lo que Dios depositó en ti.",
          image: "/projects/fervor-web.png",
          tags: ["Next.js", "TypeScript", "Tailwind CSS"],
          liveUrl: "https://fervor-landing-page.vercel.app",
          moments: MOMENTS.es.fervor,
        },
        {
          title: "Litsight - Landing Page",
          description:
            "Landing page para exponer la plataforma Litsight. Evalúa comportamiento y competencias con una sola plataforma. Selecciona, desarrolla y acompaña personas con base en datos objetivos. Plataforma de talento humano para decisiones estratégicas en RRHH.",
          image: "/projects/landing-litsight.png",
          tags: ["Next.js", "TypeScript", "Tailwind CSS"],
          liveUrl: "https://litsight.pro/",
          moments: MOMENTS.es.landing,
        },
        {
          title: "Litsight - Aplicación",
          description:
            "Plataforma en la nube para aplicar evaluaciones de comportamiento y competencias fácilmente. Optimiza procesos de selección, identifica competencias clave, genera reportes comparativos y desarrolla el potencial de tu equipo con análisis de potencial y planes personalizados.",
          image: "/projects/app-litsight.png",
          tags: ["Next.js", "TypeScript", "Tailwind CSS", "Plataforma Cloud"],
          liveUrl: "https://app.litsight.pro/",
          moments: MOMENTS.es.app,
        },
        {
          title: "LITplay",
          description:
            "Plataforma de Litsight para convertir talleres en experiencias interactivas: el facilitador crea actividades grupales dinámicas y los participantes se unen con un código de acceso para colaborar en tiempo real.",
          image: "/projects/m-play-1.webp",
          tags: ["Frontend", "Tiempo real", "Gamificación", "Litsight"],
          liveUrl: "https://play.litsight.pro/",
          moments: MOMENTS.es.play,
        },
      ],
      personal: [
        {
          title: "Zentro - Bazar Online",
          description:
            "Rediseño y desarrollo de e-commerce para bazar de productos artesanales. Incluye catálogo, carrito de compras y pasarela de pagos.",
          image: "/projects/zentro-img.png",
          tags: ["Next.js", "Tailwind CSS", "Stripe", "Supabase"],
          liveUrl: "https://zentro-woad.vercel.app/",
          githubUrl: "https://github.com/ingdanielen/frontend-zentro.git",
          backendUrl: "https://github.com/ingdanielen/backend-zentro.git",
        },
        {
          title: "Poder Ciudadano",
          description:
            "Aplicación cívica para empoderar a la ciudadanía mediante consulta de información y asesoría. Promueve la transparencia y la participación activa en la gestión pública.",
          image: "/projects/pc-img.png",
          tags: ["React Native", "Firebase", "Google Maps API", "Node.js"],
          liveUrl: "#",
          githubUrl: "#",
        },
      ],
    },
  },
  en: {
    title: "Featured Projects",
    description: "A selection of my most recent work in web development and content production.",
    professionalTitle: "Professional Projects",
    personalTitle: "Personal Projects",
    viewProject: "View project",
    viewCode: "View code",
    projects: {
      professional: [
        {
          title: "BAZA — Graphic Design Portfolio",
          description:
            "Creative portfolio for a graphic designer from Barranquilla: brand identity, print, editorial and social. Pinned horizontal and vertical scroll sections, parallax, a magazine viewer, per-service galleries and a WhatsApp quote builder. Optimized for mobile and tablet.",
          image: "/projects/baza-estudio.webp",
          tags: ["HTML", "CSS", "JavaScript", "GSAP", "ScrollTrigger", "Vercel"],
          liveUrl: "https://baza-portfolio.vercel.app",
          moments: MOMENTS.en.baza,
          featured: true,
        },
        {
          title: "Allegretto Salmo 150 — Music School",
          description:
            "Website built from scratch for a music school in Barranquilla: a player-style hero, an interactive piano with sound, a scroll-driven program-by-age selector, a metronome, a 680+ photo gallery optimized per album, curtain route transitions and a location map. Content managed in Sanity, with technical SEO (JSON-LD, sitemap, per-route metadata).",
          image: "/projects/allegretto-2026.webp",
          tags: ["Next.js 15", "TypeScript", "GSAP", "Lenis", "Sanity CMS", "SEO"],
          liveUrl: "https://allegretto-150.vercel.app",
          moments: MOMENTS.en.allegretto,
          featured: true,
        },
        {
          title: "MSC Surveyors",
          description:
            "Corporate website for an international maritime inspection company. Features a custom Git-based CMS that automatically syncs content changes with GitHub, triggering instant deployments. Includes multilingual support (ES/EN/ZH), admin panel with dual authentication, blog, and image gallery.",
          image: "/projects/msc-surveyors.webp",
          tags: ["Next.js", "TypeScript", "Tailwind CSS", "NextAuth.js", "GitHub API", "Framer Motion"],
          liveUrl: "https://mscsurveyors.org",
          moments: MOMENTS.en.msc,
          featured: true,
        },
        {
          title: "National School Games 2025",
          description:
            "Web platform for registration and management of the 2025 National School Games. Developed with Next.js, TypeScript and Tailwind CSS.",
          image: "/projects/jin-img.png",
          tags: ["Next.js", "TypeScript", "Tailwind CSS", "Redux"],
          liveUrl: "https://www.juegosintercolegiados.com.co/",
          moments: MOMENTS.en.jin,
          featured: true,
        },
        {
          title: "Fervor",
          description:
            "In times when the noise of the world tries to extinguish faith, Fervor is an invitation to return to the original fire: the living presence of God. More than an event, it is an experience designed to renew your passion, strengthen your faith and rekindle what God deposited in you.",
          image: "/projects/fervor-web.png",
          tags: ["Next.js", "TypeScript", "Tailwind CSS"],
          liveUrl: "https://fervor-landing-page.vercel.app",
          moments: MOMENTS.en.fervor,
        },
        {
          title: "Litsight - Landing Page",
          description:
            "Landing page to showcase the Litsight platform. Evaluate behavior and competencies with a single platform. Select, develop and accompany people based on objective data. Human talent platform for strategic HR decisions.",
          image: "/projects/landing-litsight.png",
          tags: ["Next.js", "TypeScript", "Tailwind CSS"],
          liveUrl: "https://litsight.pro/",
          moments: MOMENTS.en.landing,
        },
        {
          title: "Litsight - Application",
          description:
            "Cloud platform to easily apply behavior and competency assessments. Optimize selection processes, identify key competencies, generate comparative reports and develop your team's potential with potential analysis and personalized plans.",
          image: "/projects/app-litsight.png",
          tags: ["Next.js", "TypeScript", "Tailwind CSS", "Cloud Platform"],
          liveUrl: "https://app.litsight.pro/",
          moments: MOMENTS.en.app,
        },
        {
          title: "LITplay",
          description:
            "Litsight platform that turns workshops into interactive experiences: facilitators create dynamic group activities and participants join with an access code to collaborate in real time.",
          image: "/projects/m-play-1.webp",
          tags: ["Frontend", "Real time", "Gamification", "Litsight"],
          liveUrl: "https://play.litsight.pro/",
          moments: MOMENTS.en.play,
        },
      ],
      personal: [
        {
          title: "Zentro - Online Bazaar",
          description:
            "Redesign and development of e-commerce for artisanal products bazaar. Includes catalog, shopping cart and payment gateway.",
          image: "/projects/zentro-img.png",
          tags: ["Next.js", "Tailwind CSS", "Stripe", "Supabase"],
          liveUrl: "https://zentro-woad.vercel.app/",
          githubUrl: "https://github.com/ingdanielen/frontend-zentro.git",
          backendUrl: "https://github.com/ingdanielen/backend-zentro.git",
        },
        {
          title: "Citizen Power",
          description:
            "Civic application to empower citizens through information queries and advice. Promotes transparency and active participation in public management.",
          image: "/projects/pc-img.png",
          tags: ["React Native", "Firebase", "Google Maps API", "Node.js"],
          liveUrl: "#",
          githubUrl: "#",
        },
      ],
    },
  },
} 