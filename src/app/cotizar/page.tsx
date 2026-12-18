import type { Metadata } from "next"
import { Suspense } from "react"
import CustomCursor from "@/components/custom-cursor"
import { QuoteWizard } from "@/components/quote/quote-wizard"
import "./quote.css"

export const metadata: Metadata = {
  title: "Cotiza tu proyecto",
  description:
    "Cotizador guiado: landing page, sitio web, tienda online, aplicación web, app móvil o de escritorio. Videos cortos explican cada término y al final recibes un brief con alcance, funciones y tiempo estimado.",
  alternates: { canonical: "/cotizar", languages: { "es-CO": "/cotizar", "en-US": "/cotizar?lang=en" } },
  openGraph: {
    title: "Cotiza tu proyecto | Daniel Escorcia",
    description: "Un brief guiado de 5 minutos, con videos que explican cada término técnico. Sin precios ni compromisos.",
    url: "/cotizar",
  },
}

export default function QuotePage() {
  return (
    <>
      <CustomCursor />
      <Suspense fallback={null}>
        <QuoteWizard />
      </Suspense>
    </>
  )
}
