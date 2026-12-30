"use client"

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="ad-fail grid-bg">
      <h1 className="disp">No se pudieron<br /><span className="acc">leer los datos</span></h1>
      <p>Tus cotizaciones siguen guardadas. Casi siempre es una falla momentánea del almacenamiento de Vercel.</p>
      <button className="ad-btn main" onClick={reset}>Reintentar</button>
    </main>
  )
}
