import type { MouseEvent } from "react"
import { prefersReduced } from "@/lib/motion"

/**
 * Theme switch as a circle that opens from the button (View Transitions).
 * Falls back to an instant switch where unsupported or with reduced motion.
 */
export function revealTheme(next: "light" | "dark", setTheme: (t: string) => void, e?: MouseEvent<HTMLElement>) {
  const doc = document as Document & { startViewTransition?: (update: () => void) => { finished: Promise<void> } }
  if (!doc.startViewTransition || prefersReduced()) return setTheme(next)

  const html = document.documentElement
  const r = e?.currentTarget.getBoundingClientRect()
  html.style.setProperty("--tx", `${r ? r.left + r.width / 2 : window.innerWidth - 40}px`)
  html.style.setProperty("--ty", `${r ? r.top + r.height / 2 : 40}px`)
  html.classList.add("theme-vt")
  const t = doc.startViewTransition(() => {
    // applied here as well so the new snapshot already has the new theme
    html.classList.toggle("dark", next === "dark")
    html.style.colorScheme = next
    setTheme(next)
  })
  t.finished.finally(() => html.classList.remove("theme-vt"))
}
