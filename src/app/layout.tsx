import type React from "react"
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { LanguageProvider } from "@/components/language-provider"
import { Analytics } from "@/components/analytics"
import { Suspense } from "react"
import type { Viewport } from "next"
import { seoMetadata, generateJsonLd, siteConfig } from "./metadata"

// Display font - variable grotesk; the width axis gives the condensed poster cut
const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  axes: ["wdth", "opsz"],
})

// Body font - Clean, readable
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["300", "400", "500", "600", "700"],
})

// Mono font - code labels, timecodes, tags
const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-tc",
  weight: ["400", "500", "700"],
})

export const metadata = seoMetadata

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ECEFF4" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1018" },
  ],
  colorScheme: "dark light",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const jsonLd = generateJsonLd()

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
            <Suspense fallback={null}>
              <div className="grain" aria-hidden="true" />
              {children}
              <Analytics />
            </Suspense>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
