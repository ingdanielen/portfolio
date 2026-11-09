import { ImageResponse } from "next/og"

export const alt = "Daniel Escorcia — Ingeniero de Sistemas · Desarrollador Web"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// Share card in the portfolio's own system: paper ground, ink type, one cobalt accent.
// Uses the renderer's built-in sans (no font fetch at build time); the horizontal squeeze gives the condensed cut.
export default function OpengraphImage() {
  const grid = "linear-gradient(rgba(13,16,24,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(13,16,24,.06) 1px, transparent 1px)"
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ECEFF4", backgroundImage: grid, backgroundSize: "80px 80px", padding: "64px 72px", color: "#0D1018" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, background: "#2A4BFF", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, letterSpacing: -2 }}>DE</div>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: "rgba(13,16,24,.62)" }}>Barranquilla — Colombia</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 168, fontWeight: 800, lineHeight: 0.86, letterSpacing: -8, transform: "scaleX(0.82)", transformOrigin: "0% 50%" }}>DANIEL</div>
          <div style={{ display: "flex", fontSize: 168, fontWeight: 800, lineHeight: 0.86, letterSpacing: -8, color: "#2A4BFF", transform: "scaleX(0.82)", transformOrigin: "0% 50%" }}>ESCORCIA</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34 }}>
          <div style={{ width: 64, height: 6, background: "#2A4BFF" }} />
          Ingeniero de Sistemas · Desarrollador Web
        </div>
      </div>
    ),
    size,
  )
}
