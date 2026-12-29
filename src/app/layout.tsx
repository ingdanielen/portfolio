import type React from "react"
import localFont from "next/font/local"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { LanguageProvider } from "@/components/language-provider"
import { Analytics } from "@/components/analytics"
import type { Viewport } from "next"
import { SettingsProvider } from "@/components/settings-provider"
import { getSettings } from "@/lib/server/settings"
import { seoMetadata, generateJsonLd, siteConfig } from "./metadata"

// Display font - variable grotesk; the width axis gives the condensed poster cut
const displayFont = localFont({
  src: "./fonts/bricolage-grotesque.woff2",
  variable: "--font-display",
  weight: "200 800",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
})

// Body font - Clean, readable
const dmSans = localFont({
  src: "./fonts/dm-sans.woff2",
  variable: "--font-dm-sans",
  weight: "100 1000",
  display: "swap",
})

// Mono font - code labels, timecodes, tags
const monoFont = localFont({
  src: "./fonts/jetbrains-mono.woff2",
  variable: "--font-mono-tc",
  weight: "100 800",
  display: "swap",
})

export const metadata = seoMetadata

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ECEFF4" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1018" },
  ],
  colorScheme: "dark light",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const settings = await getSettings()
  const jsonLd = generateJsonLd(settings)

  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Language alternates: one URL, English through ?lang=en (read by the language provider) */}
        <link rel="alternate" hrefLang="es-CO" href={`${siteConfig.url}/`} />
        <link rel="alternate" hrefLang="en-US" href={`${siteConfig.url}/?lang=en`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteConfig.url}/`} />
      </head>
      <body className={`${displayFont.variable} ${dmSans.variable} ${monoFont.variable} font-sans antialiased`}>
        {/* One JSON-LD graph (Person, WebSite, ProfilePage, projects, services, FAQ) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <LanguageProvider>
            <div className="grain" aria-hidden="true" />
            <SettingsProvider value={settings}>{children}</SettingsProvider>
            <Analytics />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
