import type { MetadataRoute } from "next"
import { siteConfig } from "./metadata"

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const u = (p: string) => `${siteConfig.url}${encodeURI(p)}`
  return [
    {
      url: u("/"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
      alternates: { languages: { "es-CO": u("/"), "en-US": u("/?lang=en") } },
      images: [u(siteConfig.image)],
      videos: [
        {
          title: "Reel — Daniel Escorcia (ES)",
          description: "Motion graphics: landing pages, páginas web, e-commerce, plataformas y motion. Diseñado y animado por Daniel Escorcia.",
          thumbnail_loc: u("/video/reel-es.jpg"),
          content_loc: u("/video/reel-es.mp4"),
        },
        {
          title: "Reel — Daniel Escorcia (EN)",
          description: "Motion graphics: landing pages, websites, e-commerce, platforms and motion. Designed and animated by Daniel Escorcia.",
          thumbnail_loc: u("/video/reel-en.jpg"),
          content_loc: u("/video/reel-en.mp4"),
        },
      ],
    },
    {
      url: u("/cotizar"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: { languages: { "es-CO": u("/cotizar"), "en-US": u("/cotizar?lang=en") } },
    },
    { url: u("/llms.txt"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: u(siteConfig.cv.es), lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: u(siteConfig.cv.en), lastModified: now, changeFrequency: "yearly", priority: 0.6 },
  ]
}
