import type { Metadata } from "next"
import { Shell } from "@/components/admin/shell"
import { SiteForm } from "@/components/admin/site-form"
import { heroContent } from "@/constants/hero"
import { projectsContent } from "@/constants/projects"
import { requireAdmin } from "@/lib/server/auth"
import { getSettingsFresh } from "@/lib/server/settings"

export const metadata: Metadata = { title: "Sitio" }

export default async function SitePage() {
  await requireAdmin("/admin/sitio")
  const { professional, personal } = projectsContent.es.projects
  const both = (k: "tagline" | "description") => ({ es: heroContent.es[k], en: heroContent.en[k] })
  return (
    <Shell active="sitio">
      <header className="ad-head"><div><h1>Sitio</h1><p>Los cambios se publican al instante, sin volver a desplegar.</p></div></header>
      <SiteForm initial={await getSettingsFresh()} base={{ tagline: both("tagline"), description: both("description") }}
        projects={[...professional, ...personal].map((p) => ({ id: p.image, title: p.title }))} />
    </Shell>
  )
}
