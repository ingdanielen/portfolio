"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

type Language = "es" | "en"

interface LanguageContextType {
  language: Language
  /** `remember: false` changes only what is on screen (the panel's live preview) */
  setLanguage: (language: Language, remember?: boolean) => void
  isReady: boolean
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("es")
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // An explicit ?lang=es|en wins (it is the URL search engines index for each language)
    const fromUrl = new URLSearchParams(window.location.search).get("lang")
    if (fromUrl === "es" || fromUrl === "en") {
      setLanguageState(fromUrl)
      localStorage.setItem("language", fromUrl)
      setIsReady(true)
      return
    }
    // Solo acceder a localStorage en el cliente
    const savedLanguage = localStorage.getItem("language") as Language
    if (savedLanguage === "es" || savedLanguage === "en") {
      setLanguageState(savedLanguage)
    } else {
      // Detectar idioma del navegador como alternativa
      const browserLanguage = navigator.language.startsWith("es") ? "es" : "en"
      setLanguageState(browserLanguage)
      // Guardar el idioma detectado
      localStorage.setItem("language", browserLanguage)
    }
    setIsReady(true)
  }, [])

  // Keep <html lang> and the shareable URL in sync with the visible language
  useEffect(() => {
    document.documentElement.lang = language
    if (!isReady) return
    const url = new URL(window.location.href)
    if (language === "en") url.searchParams.set("lang", "en")
    else url.searchParams.delete("lang")
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
  }, [language, isReady])

  const setLanguage = (newLanguage: Language, remember = true) => {
    setLanguageState(newLanguage)
    if (remember) localStorage.setItem("language", newLanguage)
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isReady }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
