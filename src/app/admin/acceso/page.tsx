import type { Metadata } from "next"
import { CloseAll, PasswordForm } from "@/components/admin/access-form"
import { Shell } from "@/components/admin/shell"
import { passwordChangedAt, requireAdmin } from "@/lib/server/auth"

export const metadata: Metadata = { title: "Acceso" }

const when = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" })

export default async function AccessPage() {
  await requireAdmin("/admin/acceso")
  const at = await passwordChangedAt()
  return (
    <Shell active="acceso">
      <header className="ad-head"><div><h1>Acceso</h1><p>Solo tú entras aquí.{at && ` Contraseña vigente desde el ${when.format(new Date(at))}.`}</p></div></header>
      <div className="ad-form">
        <section className="ad-block"><div className="ad-block-h"><h2>Contraseña</h2><p>Al cambiarla se cierran las sesiones en otros dispositivos.</p></div><PasswordForm /></section>
        <section className="ad-block"><div className="ad-block-h"><h2>Sesiones</h2><p>Cada sesión dura 30 días. Úsalo si dejaste el panel abierto en otro equipo.</p></div><CloseAll /></section>
        <section className="ad-block"><div className="ad-block-h"><h2>Si olvidas la contraseña</h2></div>
          <p className="ad-p">En la carpeta del proyecto ejecuta <code>npm run admin:clave</code>, publica el sitio y abre el enlace nuevo que queda en <code>acceso-admin.local.txt</code>. Tus cotizaciones no se tocan.</p>
        </section>
      </div>
    </Shell>
  )
}
