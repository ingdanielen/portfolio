import type { Metadata } from "next"
import { LoginForm } from "@/components/admin/gate"
import { GatePage, NoStorage } from "@/components/admin/gate-page"
import { QuoteInbox } from "@/components/admin/inbox"
import { Shell } from "@/components/admin/shell"
import { accessState, getSession } from "@/lib/server/auth"
import { listQuotes } from "@/lib/server/quotes"

export const metadata: Metadata = { title: "Cotizaciones" }

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ ir?: string }> }) {
  if (!(await getSession())) {
    const state = await accessState()
    if (state === "no-storage") return <NoStorage />
    if (state === "inactive") return (
      <GatePage title={<>Panel<br /><span className="acc">sin activar</span></>} lead={<p>Abre el enlace del archivo <b>acceso-admin.local.txt</b>, que está en la carpeta del proyecto, y elige tu contraseña.</p>} />
    )
    const { ir } = await searchParams
    return (
      <GatePage title={<>Hola,<br /><span className="acc">Daniel Ricardo</span></>} lead={<p>{ir?.includes("cotizaciones") ? "Entra para ver la cotización que acaba de llegar." : "Entra para ver tus cotizaciones y ajustar el sitio."}</p>}>
        <LoginForm to={ir ?? "/admin"} />
      </GatePage>
    )
  }
  return <Shell active="cotizaciones"><QuoteInbox rows={await listQuotes()} now={Date.now()} /></Shell>
}
