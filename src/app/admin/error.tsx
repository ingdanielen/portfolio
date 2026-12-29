"use client"

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="ad-fail">
      <h1>No se pudieron leer los datos</h1>
      <p>Tus cotizaciones siguen guardadas. Casi siempre es una falla momentánea del almacenamiento de Vercel.</p>
      <button className="ad-btn main" onClick={reset}>Reintentar</button>
    </main>
  )
}
