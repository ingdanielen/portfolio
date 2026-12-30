import type { Metadata } from "next"
import { CloseAll, PasswordForm } from "@/components/admin/access-form"
import { Shell } from "@/components/admin/shell"
import { SiteForm } from "@/components/admin/site-form"
import { heroContent } from "@/constants/hero"
import { projectsContent } from "@/constants/projects"
import { passwordChangedAt, requireAdmin } from "@/lib/server/auth"
import { getSettingsFresh } from "@/lib/server/settings"

export const metadata: Metadata = { title: "Ajustes" }

const when = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" })

export default async function SettingsPage() {
  await requireAdmin("/admin/ajustes")
  const [settings, at] = await Promise.all([getSettingsFresh(), passwordChangedAt()])
  const { professional, personal } = projectsContent.es.projects
  const both = (k: "tagline" | "description") => ({ es: heroContent.es[k], en: heroContent.en[k] })
  return (
    <Shell active="ajustes">
      <SiteForm initial={settings} base={{ tagline: both("tagline"), description: both("description") }}
        projects={[...professional, ...personal].map((p) => ({ id: p.image, title: p.title }))}>
        <details className="pn-block pn-access" id="acceso">
          <summary><h2>Contraseña y sesiones</h2><p>Solo tú entras aquí.{at && ` Tu contraseña es la misma desde el ${when.format(new Date(at))}.`}</p></summary>
          <div className="pn-access-in">
            <PasswordForm />
            <div>
              <h3>¿Dejaste el panel abierto en otro equipo?</h3>
              <p>Cada sesión dura 30 días. Desde aquí cierras todas menos esta.</p>
              <CloseAll />
              <h3>¿Olvidaste la contraseña?</h3>
              <p>En la carpeta del proyecto ejecuta <code>npm run admin:clave</code>, publica el sitio y abre el enlace nuevo que queda en <code>acceso-admin.local.txt</code>. Tus cotizaciones no se tocan.</p>
            </div>
          </div>
        </details>
      </SiteForm>
    </Shell>
  )
}
