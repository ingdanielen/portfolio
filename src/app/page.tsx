import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { Marquee } from "@/components/marquee"
import { WhatIBuild } from "@/components/what-i-build"
import { About } from "@/components/about"
import { Projects } from "@/components/projects"
import { Skills } from "@/components/skills"
import { ContentGallery } from "@/components/content-gallery"
import { Contact } from "@/components/contact"
import { QuoteTeaser } from "@/components/quote-teaser"
import Footer from "@/components/footer"
import { FloatingNav } from "@/components/floating-buttons"
import { SmoothScroll } from "@/components/smooth-scroll"
import { Preloader } from "@/components/preloader"
import CustomCursor from "@/components/custom-cursor"

// Nota: El SEO metadata está configurado en layout.tsx

export default function Home() {
  return (
    <SmoothScroll>
      <Preloader />
      <CustomCursor />
      <Header />
      <main>
        <Hero />
        <Marquee />
        <WhatIBuild />
        <About />
        <Projects />
        <Skills />
        <ContentGallery />
        <QuoteTeaser />
        <Contact />
      </main>
      <Footer />
      <FloatingNav />
    </SmoothScroll>
  )
}
