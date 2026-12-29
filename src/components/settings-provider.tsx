"use client"

import { createContext, useContext, type ReactNode } from "react"
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/settings"

const Ctx = createContext<SiteSettings>(DEFAULT_SETTINGS)

/** What Daniel changed from the panel, available to every public component. */
export const SettingsProvider = ({ value, children }: { value: SiteSettings; children: ReactNode }) => <Ctx.Provider value={value}>{children}</Ctx.Provider>
export const useSettings = () => useContext(Ctx)
