"use client"

import { ArrowUpRight } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { PRODUCTS } from "@/lib/quote/catalog"
import { ProductGlyph } from "@/components/quote/product-glyph"

/** Home entry point to /cotizar: each tile deep-links with its type preselected. */
export function QuoteTeaser() {
  const { language } = useLanguage()
  const lang = language as "es" | "en"
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const q = lang === "en" ? "&lang=en" : ""

  return (
    <section id="cotizar" className="qt sec">
      <div className="qt-head">
        <div>
          <span className="lbl" data-rv="left">{T("Cotizador guiado", "Guided brief")}</span>
          <h2 className="disp qt-title" data-rv="lines">
            <span className="lm"><span>{T("¿Qué quieres", "What do you")}</span></span>
            <span className="lm"><span className="acc">{T("construir?", "want to build?")}</span></span>
          </h2>
        </div>
        <div className="qt-side" data-rv="up">
          <p>
            {T(
              "Responde unas preguntas sencillas y recibe un brief con alcance, funciones y tiempo estimado. Cada término técnico viene con un video corto que lo explica.",
              "Answer a few simple questions and get a brief with scope, features and an estimated timeline. Every technical term comes with a short video that explains it.",
            )}
          </p>
          <ul>
            <li><b>~5 min</b>{T("Sin precios ni compromisos", "No prices, no commitment")}</li>
            <li><b>14</b>{T("Videos explicativos", "Explainer videos")}</li>
            <li><b>PDF</b>{T("Te llevas tu brief", "You keep your brief")}</li>
          </ul>
          <a href={`/cotizar${lang === "en" ? "?lang=en" : ""}`} className="btn btn-acc" data-cursor={T("EMPEZAR", "START")}>
            {T("Cotizar mi proyecto", "Start my brief")} <ArrowUpRight size={18} className="arr" />
          </a>
        </div>
      </div>

      <div className="qt-grid" data-rv="up">
        {PRODUCTS.map((p, i) => (
          <a key={p.id} href={`/cotizar?tipo=${p.id}${q}`} className="qt-tile" data-cursor={T("COTIZAR", "QUOTE")}>
            <i>0{i + 1}</i>
            <span className="qt-g"><ProductGlyph type={p.id} /></span>
            <b>{p.name[lang]}</b>
            <span>{p.tagline[lang]}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
