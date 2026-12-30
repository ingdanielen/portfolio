"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useFormStatus } from "react-dom"
import { useTheme } from "next-themes"
import { Check, Copy, Eye, EyeOff, Moon, Sun } from "lucide-react"
import { revealTheme } from "@/lib/theme-reveal"

export function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme()
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const dark = !ready || resolvedTheme === "dark"
  return (
    <button type="button" className="hd-btn" onClick={(e) => revealTheme(dark ? "light" : "dark", setTheme, e)} aria-label={dark ? "Tema claro" : "Tema oscuro"} title={dark ? "Tema claro" : "Tema oscuro"}>
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

export function Submit({ children, busy }: { children: ReactNode; busy: string }) {
  const { pending } = useFormStatus()
  return <button className="ad-btn main" disabled={pending}>{pending ? busy : children}</button>
}

export function Password({ name, label, fresh, autoFocus, hint }: { name: string; label: string; fresh?: boolean; autoFocus?: boolean; hint?: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="ad-f">
      <label htmlFor={`p-${name}`}>{label}</label>
      <div className="ad-pass">
        <input id={`p-${name}`} name={name} type={show ? "text" : "password"} required minLength={fresh ? 10 : undefined} maxLength={200}
          autoComplete={fresh ? "new-password" : "current-password"} autoFocus={autoFocus} aria-describedby={hint ? `h-${name}` : undefined} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
      {hint && <small id={`h-${name}`}>{hint}</small>}
    </div>
  )
}

export function CopyButton({ text, children, className = "ad-btn" }: { text: string | (() => string); children: ReactNode; className?: string }) {
  const [done, setDone] = useState(false)
  const t = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(t.current), [])
  return (
    <button type="button" className={className} onClick={async () => {
      try { await navigator.clipboard.writeText(typeof text === "string" ? text : text()) } catch { return }
      setDone(true); clearTimeout(t.current); t.current = setTimeout(() => setDone(false), 1800)
    }}>
      {done ? <Check size={16} /> : <Copy size={16} />}{done ? "Copiado" : children}
    </button>
  )
}
