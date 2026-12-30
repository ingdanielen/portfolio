import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowUpRight, Inbox, LogOut, SlidersHorizontal } from "lucide-react"
import { logoutAction } from "@/app/admin/actions"
import { availabilityLabel } from "@/lib/settings"
import { getSettings } from "@/lib/server/settings"
import { isPreview, storageMode } from "@/lib/server/store"
import { ThemeButton } from "./bits"

const NAV = [
  { id: "cotizaciones", href: "/admin", label: "Cotizaciones", Icon: Inbox },
  { id: "ajustes", href: "/admin/ajustes", label: "Ajustes", Icon: SlidersHorizontal },
] as const

export async function Shell({ active, children }: { active: (typeof NAV)[number]["id"]; children: ReactNode }) {
  const env = isPreview() ? "Vista previa: estos datos son de prueba" : storageMode() === "local" ? "Datos guardados en este computador" : null
  const site = await getSettings()
  return (
    <div className="pn">
      <header className="pn-top">
        <Link href="/admin" className="hd-logo">
          <span className="hd-mark">DE</span>
          <span className="hd-name">Daniel Ricardo<small>Panel</small></span>
        </Link>
        <nav className="pn-nav" aria-label="Secciones del panel">
          {NAV.map(({ id, href, label, Icon }) => (
            <Link key={id} href={href} aria-current={id === active ? "page" : undefined}><Icon size={15} />{label}</Link>
          ))}
        </nav>
        <div className="pn-top-r">
          <Link href="/admin/ajustes#disponibilidad" className="hero-status mono" data-av={site.availability} title="Así apareces en la portada. Ábrelo para cambiarlo."><i />{availabilityLabel(site, "es")}</Link>
          <a href="/" className="hd-btn" aria-label="Ver portafolio" title="Ver portafolio"><ArrowUpRight size={16} /></a>
          <ThemeButton />
          <form action={logoutAction}><button className="hd-btn" aria-label="Salir" title="Salir"><LogOut size={15} /></button></form>
        </div>
      </header>
      {env && <p className="pn-env mono">{env}</p>}
      <main className="pn-main">{children}</main>
    </div>
  )
}
