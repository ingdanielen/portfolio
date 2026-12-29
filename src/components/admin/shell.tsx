import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowUpRight, Inbox, KeyRound, LogOut, SlidersHorizontal } from "lucide-react"
import { logoutAction } from "@/app/admin/actions"
import { isPreview, storageMode } from "@/lib/server/store"
import { ThemeButton } from "./bits"

const NAV = [
  { id: "cotizaciones", href: "/admin", label: "Cotizaciones", Icon: Inbox },
  { id: "sitio", href: "/admin/sitio", label: "Sitio", Icon: SlidersHorizontal },
  { id: "acceso", href: "/admin/acceso", label: "Acceso", Icon: KeyRound },
] as const

export function Shell({ active, children }: { active: (typeof NAV)[number]["id"]; children: ReactNode }) {
  const env = isPreview() ? "Vista previa: estos datos son de prueba" : storageMode() === "local" ? "Datos guardados en este computador" : null
  return (
    <div className="ad">
      <aside className="ad-side">
        <Link href="/admin" className="ad-brand">
          <span className="hd-mark">DE</span>
          <span><b>Daniel Ricardo</b><small>Desarrollador</small></span>
        </Link>
        <nav className="ad-nav" aria-label="Secciones del panel">
          {NAV.map(({ id, href, label, Icon }) => (
            <Link key={id} href={href} aria-current={id === active ? "page" : undefined}><Icon size={18} />{label}</Link>
          ))}
        </nav>
        <div className="ad-side-foot">
          <a href="/" className="ad-quiet"><ArrowUpRight size={16} /><span>Ver portafolio</span></a>
          <ThemeButton />
          <form action={logoutAction}><button className="ad-quiet"><LogOut size={16} /><span>Salir</span></button></form>
        </div>
      </aside>
      <main className="ad-main">
        {env && <p className="ad-env">{env}</p>}
        {children}
      </main>
    </div>
  )
}
