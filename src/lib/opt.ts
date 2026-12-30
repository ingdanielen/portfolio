/** Optimized image path: /projects/jin-img.png -> /opt/jin-img.webp (or -sm). */
export function opt(src: string, size: "lg" | "sm" = "lg") {
  const name = src.split("/").pop()!.replace(/\.(png|jpe?g|webp)$/i, "")
  return `/opt/${name}${size === "sm" ? "-sm" : ""}.webp`
}

export function optSet(src: string) {
  return `${opt(src, "sm")} 820w, ${opt(src)} 1800w`
}
