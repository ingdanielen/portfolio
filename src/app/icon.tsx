import { ImageResponse } from "next/og"

export const size = { width: 64, height: 64 }
export const contentType = "image/png"

// The portfolio mark: cobalt square with "DE"
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#2A4BFF", color: "#FFFFFF", fontSize: 32, fontWeight: 800, letterSpacing: -2 }}>
        DE
      </div>
    ),
    size,
  )
}
