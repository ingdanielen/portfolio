import type { Metadata } from "next"
import type { ReactNode } from "react"
import "./admin.css"

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel" },
  description: "Acceso privado.",
  robots: { index: false, follow: false, nocache: true },
  alternates: {},
}
export const dynamic = "force-dynamic"

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children
}
