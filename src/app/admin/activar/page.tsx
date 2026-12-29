import type { Metadata } from "next"
import { ActivateForm } from "@/components/admin/gate"
import { GatePage, NoStorage } from "@/components/admin/gate-page"
import { accessState } from "@/lib/server/auth"

export const metadata: Metadata = { title: "Activar", referrer: "no-referrer" }

export default async function Activate() {
  if ((await accessState()) === "no-storage") return <NoStorage />
  return (
    <GatePage title={<>Activa<br /><span className="acc">tu panel</span></>} lead={<p>Elige la contraseña con la que vas a entrar. Solo se guarda cifrada: nadie más puede leerla.</p>}>
      <ActivateForm />
    </GatePage>
  )
}
