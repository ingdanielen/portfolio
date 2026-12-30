import { redirect } from "next/navigation"

/** Now part of Ajustes: old links keep working. */
export default function Moved() {
  redirect("/admin/ajustes#acceso")
}
