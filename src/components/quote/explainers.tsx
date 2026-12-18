"use client"

import type { CSSProperties, ReactNode } from "react"
import {
  Bell, Camera, Check, CloudOff, FileText, Flag, Folder, Globe, Lock, LockOpen, MapPin, RefreshCw,
  Search, Server, ShieldCheck, ShoppingCart, User, Wifi, WifiOff,
} from "lucide-react"
import type gsap from "gsap"
import type { ExplainerId, L, Lang } from "@/lib/quote/types"

/* ════════════════════════════════════════════════════════════
   Motion explainers — short "clips" built in code.
   Stage is a fixed 640×360 canvas scaled by the player, so every
   scene is authored in pixels. One GSAP timeline per scene; the
   player owns play / pause / scrub / captions.
   ════════════════════════════════════════════════════════════ */

export type Q = (selector: string) => Element[]
type TL = gsap.core.Timeline

export interface Scene {
  id: ExplainerId
  title: L
  duration: number
  captions: { t: number; text: L }[]
  chapters?: { t: number; label: L }[]
  render: (lang: Lang) => ReactNode
  build: (tl: TL, q: Q) => void
}

const at = (left: number, top: number, width?: number, height?: number, extra?: CSSProperties): CSSProperties => ({
  position: "absolute", left, top, width, height, ...extra,
})

const tr = (lang: Lang) => (es: string, en: string) => (lang === "es" ? es : en)

function Cursor({ cls = "cur", x = 0, y = 0 }: { cls?: string; x?: number; y?: number }) {
  return (
    <svg className={`xs-cur ${cls}`} style={at(x, y, 16, 20)} viewBox="0 0 16 20" aria-hidden>
      <path d="M1 1 L1 15 L5 11.5 L8 18 L10.5 17 L7.6 10.6 L13 10.6 Z" fill="var(--fg)" stroke="var(--bg)" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}

function Win({ x, y, w, h, cls = "", children, title }: { x: number; y: number; w: number; h: number; cls?: string; children?: ReactNode; title?: string }) {
  return (
    <div className={`xs-win ${cls}`} style={at(x, y, w, h)}>
      <div className="xs-wbar"><i /><i /><i />{title && <span>{title}</span>}</div>
      <div className="xs-wbody">{children}</div>
    </div>
  )
}

const Ln = ({ x, y, w, cls = "" }: { x: number; y: number; w: number; cls?: string }) => <i className={`xs-l ${cls}`} style={at(x, y, w)} />
const Blk = ({ x, y, w, h, cls = "" }: { x: number; y: number; w: number; h: number; cls?: string }) => <i className={`xs-blk ${cls}`} style={at(x, y, w, h)} />

/** Cursor glide + click ripple helper. */
function click(tl: TL, q: Q, cur: string, x: number, y: number, t: number | string, ring?: string) {
  tl.to(q(cur), { x, y, duration: 0.7, ease: "power3.inOut" }, t)
  tl.to(q(cur), { scale: 0.82, duration: 0.09, yoyo: true, repeat: 1, ease: "power1.inOut" }, ">")
  if (ring) tl.fromTo(q(ring), { x: x - 10, y: y - 10, scale: 0.2, autoAlpha: 0.9 }, { scale: 1.6, autoAlpha: 0, duration: 0.5, ease: "power2.out" }, "<")
}

/* ═══════════ 1. PRODUCT TYPES (chapters) ═══════════ */

const CH = 5 // seconds per chapter

const typesScene: Scene = {
  id: "types",
  title: { es: "Landing, sitio, tienda, web app, móvil o escritorio", en: "Landing, website, store, web app, mobile or desktop" },
  duration: CH * 6,
  chapters: [
    { t: 0, label: { es: "Landing", en: "Landing" } },
    { t: CH, label: { es: "Sitio web", en: "Website" } },
    { t: CH * 2, label: { es: "Tienda", en: "Store" } },
    { t: CH * 3, label: { es: "Web app", en: "Web app" } },
    { t: CH * 4, label: { es: "Móvil", en: "Mobile" } },
    { t: CH * 5, label: { es: "Escritorio", en: "Desktop" } },
  ],
  captions: [
    { t: 0, text: { es: "Una landing es UNA página larga con un solo objetivo.", en: "A landing is ONE long page with a single goal." } },
    { t: 2.6, text: { es: "Todo empuja a una acción: escribirte, registrarse o comprar.", en: "Everything pushes one action: contact, sign up or buy." } },
    { t: CH, text: { es: "Un sitio web tiene varias páginas y un menú para navegar.", en: "A website has several pages and a menu to move around." } },
    { t: CH + 2.6, text: { es: "Sirve para presentar tu marca, tus servicios y quién eres.", en: "It presents your brand, your services and who you are." } },
    { t: CH * 2, text: { es: "Una tienda online agrega catálogo, carrito y pagos.", en: "An online store adds a catalog, a cart and payments." } },
    { t: CH * 2 + 2.6, text: { es: "El cliente compra solo, a cualquier hora.", en: "Customers buy on their own, at any hour." } },
    { t: CH * 3, text: { es: "Una aplicación web es una herramienta: usuarios con cuenta y datos que cambian.", en: "A web app is a tool: users with accounts and data that changes." } },
    { t: CH * 3 + 2.6, text: { es: "Se usa desde el navegador, sin instalar nada.", en: "It runs in the browser, nothing to install." } },
    { t: CH * 4, text: { es: "Una app móvil se descarga desde App Store o Google Play.", en: "A mobile app is downloaded from the App Store or Google Play." } },
    { t: CH * 4 + 2.6, text: { es: "Puede usar la cámara, el GPS y enviar notificaciones.", en: "It can use the camera, GPS and send notifications." } },
    { t: CH * 5, text: { es: "Una app de escritorio se instala en el computador.", en: "A desktop app is installed on the computer." } },
    { t: CH * 5 + 2.6, text: { es: "Ideal para trabajo intenso, archivos locales y sin internet.", en: "Ideal for heavy work, local files and no internet." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    const chapters: { n: string; title: string[]; chips: string[] }[] = [
      { n: "01", title: ["Landing", "page"], chips: [T("1 página", "1 page"), T("1 objetivo", "1 goal"), T("Campañas", "Campaigns")] },
      { n: "02", title: [T("Sitio", "Web"), T("web", "site")], chips: [T("Varias páginas", "Several pages"), T("Menú", "Menu"), T("Tu marca", "Your brand")] },
      { n: "03", title: [T("Tienda", "Online"), T("online", "store")], chips: [T("Catálogo", "Catalog"), T("Carrito", "Cart"), T("Pagos", "Payments")] },
      { n: "04", title: ["Web", "app"], chips: [T("Cuentas", "Accounts"), T("Datos", "Data"), T("Navegador", "Browser")] },
      { n: "05", title: ["App", T("móvil", "mobile")], chips: [T("Tiendas de apps", "App stores"), "GPS", T("Notificaciones", "Push")] },
      { n: "06", title: ["App", T("escritorio", "desktop")], chips: [T("Se instala", "Installed"), "Offline", T("Archivos", "Files")] },
    ]
    return (
      <>
        {chapters.map((c, i) => (
          <div key={i} className={`ch ch-${i}`} style={at(0, 0, 640, 360)}>
            <span className="xs-mono" style={at(30, 40)}>{c.n} / 06</span>
            <div className="xs-h" style={at(28, 62, 250)}>
              <span className="tw">{c.title[0]}</span>
              <span className="tw acc">{c.title[1]}</span>
            </div>
            {c.chips.map((chip, k) => <span key={k} className="xs-tag ttag" style={at(30, 170 + k * 30)}>{chip}</span>)}
          </div>
        ))}

        {/* 0 · landing */}
        <div className="ch ch-0" style={at(0, 0, 640, 360)}>
          <Win x={300} y={40} w={300} h={270}>
            <div className="lp-page" style={at(0, 0, 300, 640)}>
              <Blk x={0} y={0} w={300} h={130} cls="soft" />
              <Ln x={22} y={30} w={170} cls="big" />
              <Ln x={22} y={52} w={130} cls="big" />
              <Ln x={22} y={78} w={200} />
              <i className="xs-btn" style={at(22, 96, 74, 18)} />
              {[0, 1, 2].map((k) => <Blk key={k} x={22 + k * 88} y={150} w={78} h={60} />)}
              <Ln x={22} y={235} w={240} /><Ln x={22} y={250} w={200} />
              <Blk x={22} y={280} w={256} h={80} />
              <Ln x={22} y={385} w={150} cls="big" />
              {[0, 1, 2].map((k) => <Ln key={k} x={22} y={410 + k * 14} w={230 - k * 30} />)}
              <div className="lp-cta xs-btn big" style={at(70, 500, 160, 38)}>{T("Quiero empezar", "Get started")}</div>
            </div>
          </Win>
          <Cursor cls="cur0" x={560} y={320} />
          <i className="xs-ring ring0" style={at(560, 320, 20, 20)} />
        </div>

        {/* 1 · website */}
        <div className="ch ch-1" style={at(0, 0, 640, 360)}>
          <Win x={300} y={40} w={300} h={270}>
            <div style={at(0, 0, 300, 30)} className="ws-nav">
              <i className="xs-blk acc" style={at(14, 10, 22, 10)} />
              {[T("Inicio", "Home"), T("Nosotros", "About"), T("Servicios", "Services"), T("Contacto", "Contact")].map((n, k) => (
                <span key={k} className="ws-tab" style={at(70 + k * 56, 9)}>{n}</span>
              ))}
              <i className="ws-ul" style={at(70, 24, 34, 2)} />
            </div>
            <div className="ws-p ws-a" style={at(0, 30, 300, 230)}>
              <Blk x={0} y={0} w={300} h={110} cls="soft" />
              <Ln x={20} y={34} w={160} cls="big" /><Ln x={20} y={56} w={120} />
              {[0, 1, 2].map((k) => <Blk key={k} x={20 + k * 90} y={130} w={80} h={70} />)}
            </div>
            <div className="ws-p ws-b" style={at(0, 30, 300, 230)}>
              <Blk x={20} y={20} w={120} h={150} />
              <Ln x={160} y={30} w={120} cls="big" />
              {[0, 1, 2, 3, 4].map((k) => <Ln key={k} x={160} y={60 + k * 16} w={110 - (k % 2) * 30} />)}
            </div>
            <div className="ws-p ws-c" style={at(0, 30, 300, 230)}>
              <Ln x={20} y={24} w={140} cls="big" />
              {[0, 1, 2, 3].map((k) => (
                <div key={k} style={at(20 + (k % 2) * 135, 50 + Math.floor(k / 2) * 80, 125, 70)} className="xs-card">
                  <Ln x={10} y={14} w={60} cls="acc" /><Ln x={10} y={32} w={95} /><Ln x={10} y={46} w={70} />
                </div>
              ))}
            </div>
          </Win>
          <Cursor cls="cur1" x={560} y={320} />
        </div>

        {/* 2 · store */}
        <div className="ch ch-2" style={at(0, 0, 640, 360)}>
          <Win x={300} y={40} w={300} h={270}>
            <div className="st-cart" style={at(252, 6, 34, 20)}>
              <ShoppingCart size={14} /><b className="st-badge"><span className="b0">0</span><span className="b1">1</span></b>
            </div>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <div key={k} className={`xs-card st-p st-p${k}`} style={at(16 + (k % 3) * 92, 34 + Math.floor(k / 3) * 112, 84, 102)}>
                <Blk x={6} y={6} w={72} h={56} cls={k === 1 ? "acc" : ""} />
                <Ln x={8} y={70} w={50} /><Ln x={8} y={84} w={30} cls="acc" />
              </div>
            ))}
            <i className="st-fly" style={at(0, 0, 14, 14)} />
            <div className="st-co" style={at(150, 0, 150, 250)}>
              <span className="xs-mono" style={at(14, 14)}>Checkout</span>
              {[0, 1, 2].map((k) => <Ln key={k} x={14} y={44 + k * 18} w={110 - k * 20} />)}
              <i className="xs-field" style={at(14, 110, 122, 22)} />
              <i className="xs-field" style={at(14, 140, 122, 22)} />
              <div className="xs-btn" style={at(14, 178, 122, 26)}>{T("Pagar", "Pay")}</div>
              <span className="st-ok" style={at(60, 214)}><Check size={18} /></span>
            </div>
          </Win>
          <Cursor cls="cur2" x={560} y={320} />
        </div>

        {/* 3 · web app */}
        <div className="ch ch-3" style={at(0, 0, 640, 360)}>
          <Win x={300} y={40} w={300} h={270} title="app.tumarca.com">
            <div className="wa-login xs-card" style={at(80, 50, 140, 150)}>
              <span className="xs-mono" style={at(14, 14)}>Login</span>
              <i className="xs-field" style={at(14, 40, 112, 20)} />
              <i className="xs-field" style={at(14, 68, 112, 20)} />
              <div className="xs-btn" style={at(14, 102, 112, 24)}>{T("Entrar", "Sign in")}</div>
            </div>
            <div className="wa-dash" style={at(0, 0, 300, 250)}>
              <Blk x={0} y={0} w={64} h={250} cls="soft" />
              {[0, 1, 2, 3].map((k) => <Ln key={k} x={12} y={24 + k * 22} w={40} cls={k === 0 ? "acc" : ""} />)}
              {[0, 1, 2].map((k) => (
                <div key={k} className="xs-card wa-kpi" style={at(76 + k * 72, 14, 64, 46)}>
                  <b className="wa-num" data-to={[128, 54, 92][k]}>0</b><Ln x={8} y={34} w={36} />
                </div>
              ))}
              <div className="xs-card" style={at(76, 72, 208, 160)}>
                {[0, 1, 2, 3, 4, 5, 6].map((k) => <i key={k} className="wa-bar" style={at(14 + k * 27, 30, 16, 116)} data-h={[40, 70, 55, 95, 80, 110, 90][k]} />)}
              </div>
            </div>
          </Win>
          <Cursor cls="cur3" x={560} y={320} />
        </div>

        {/* 4 · mobile */}
        <div className="ch ch-4" style={at(0, 0, 640, 360)}>
          <div className="xs-phone" style={at(392, 34, 150, 292)}>
            <i className="xs-notch" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <i key={k} className="mb-ico" style={at(18 + (k % 3) * 40, 44 + Math.floor(k / 3) * 46, 30, 30)} />
            ))}
            <i className="mb-new" style={at(98, 136, 30, 30)} />
            <div className="mb-push" style={at(10, 18, 126)}>
              <Bell size={12} />
              <span>{T("Tu pedido va en camino", "Your order is on its way")}</span>
            </div>
          </div>
          <div className="mb-dl xs-tag" style={at(30, 272)}><DownloadMini /> App Store · Google Play</div>
          <span className="mb-f mb-cam" style={at(560, 120)}><Camera size={20} /></span>
          <span className="mb-f mb-gps" style={at(572, 190)}><MapPin size={20} /></span>
          <span className="mb-f mb-bell" style={at(556, 256)}><Bell size={20} /></span>
        </div>

        {/* 5 · desktop */}
        <div className="ch ch-5" style={at(0, 0, 640, 360)}>
          <div className="dk-screen" style={at(290, 30, 320, 270)}>
            <Win x={14} y={14} w={292} h={196} title={T("Editor · local", "Editor · local")}>
              <Blk x={0} y={0} w={56} h={176} cls="soft" />
              {[0, 1, 2, 3].map((k) => <span key={k} className="dk-file" style={at(10, 12 + k * 24)}><FileText size={11} /></span>)}
              <Blk x={70} y={14} w={206} h={146} />
              <i className="dk-sel" style={at(90, 40, 90, 60)} />
            </Win>
            <div className="dk-bar" style={at(0, 226, 320, 30)}>
              {[0, 1, 2, 3, 4].map((k) => <i key={k} className={`dk-app ${k === 2 ? "on" : ""}`} style={at(100 + k * 26, 6, 18, 18)} />)}
              <span className="dk-net" style={at(270, 6)}>
                <span className="on"><Wifi size={14} /></span>
                <span className="off"><WifiOff size={14} /></span>
              </span>
            </div>
          </div>
          <span className="xs-tag dk-ok" style={at(30, 272)}>{T("Sin internet · todo sigue funcionando", "Offline · everything still works")}</span>
        </div>
      </>
    )
  },
  build: (tl, q) => {
    for (let i = 0; i < 6; i++) {
      const s = i * CH
      const g = `.ch-${i}`
      tl.fromTo(q(g), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, s)
      tl.from(q(`${g} .tw`), { yPercent: 105, duration: 0.6, ease: "expo.out", stagger: 0.07 }, s + 0.05)
      tl.from(q(`${g} .ttag`), { x: -14, autoAlpha: 0, duration: 0.45, ease: "power3.out", stagger: 0.12 }, s + 0.35)
      tl.from(q(`${g} .xs-win, ${g} .xs-phone, ${g} .dk-screen`), { y: 22, autoAlpha: 0, duration: 0.6, ease: "power3.out" }, s + 0.1)
      if (i < 5) tl.to(q(g), { autoAlpha: 0, duration: 0.3 }, s + CH - 0.3)
    }
    // landing: scroll the long page, then the single CTA wins
    tl.to(q(".lp-page"), { y: -380, duration: 2.6, ease: "power2.inOut" }, 0.7)
    tl.fromTo(q(".lp-cta"), { scale: 1 }, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 3.3)
    tl.set(q(".cur0"), { x: 0, y: 0 }, 0)
    click(tl, q, ".cur0", -110, -123, 3.2, ".ring0")
    // website: switch pages through the menu
    click(tl, q, ".cur1", -58, -247, CH + 0.8)
    tl.to(q(".ws-ul"), { x: 112, duration: 0.4, ease: "power3.inOut" }, CH + 1.6)
    tl.to(q(".ws-a"), { autoAlpha: 0, duration: 0.25 }, CH + 1.6)
    tl.fromTo(q(".ws-c"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35 }, CH + 1.75)
    click(tl, q, ".cur1", -114, -247, CH + 2.6)
    tl.to(q(".ws-ul"), { x: 56, duration: 0.4, ease: "power3.inOut" }, CH + 3.4)
    tl.to(q(".ws-c"), { autoAlpha: 0, duration: 0.25 }, CH + 3.4)
    tl.fromTo(q(".ws-b"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35 }, CH + 3.55)
    // store: add to cart → checkout
    const S2 = CH * 2
    click(tl, q, ".cur2", -110, -170, S2 + 0.7)
    tl.fromTo(q(".st-fly"), { x: 150, y: 80, autoAlpha: 1, scale: 1 }, { x: 268, y: 14, scale: 0.4, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, S2 + 1.55)
    tl.set(q(".st-badge .b1"), { autoAlpha: 0 }, 0)
    tl.to(q(".st-badge .b0"), { autoAlpha: 0, duration: 0.1 }, S2 + 2.1)
    tl.to(q(".st-badge .b1"), { autoAlpha: 1, duration: 0.1 }, S2 + 2.1)
    tl.fromTo(q(".st-cart"), { scale: 1 }, { scale: 1.3, duration: 0.15, yoyo: true, repeat: 1 }, S2 + 2.1)
    tl.fromTo(q(".st-co"), { xPercent: 105 }, { xPercent: 0, duration: 0.6, ease: "expo.out" }, S2 + 2.5)
    tl.from(q(".st-ok"), { scale: 0, autoAlpha: 0, duration: 0.4, ease: "back.out(2)" }, S2 + 3.7)
    // web app: login → dashboard
    const S3 = CH * 3
    click(tl, q, ".cur3", -110, -98, S3 + 0.7)
    tl.to(q(".wa-login"), { autoAlpha: 0, scale: 0.94, duration: 0.3 }, S3 + 1.6)
    tl.fromTo(q(".wa-dash"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, S3 + 1.75)
    q(".wa-bar").forEach((b, k) => {
      const h = Number((b as HTMLElement).dataset.h)
      tl.fromTo(b, { height: 0, y: 116 }, { height: h, y: 116 - h, duration: 0.7, ease: "expo.out" }, S3 + 1.9 + k * 0.06)
    })
    q(".wa-num").forEach((n) => {
      const o = { v: 0 }
      const to = Number((n as HTMLElement).dataset.to)
      tl.to(o, { v: to, duration: 1, ease: "power2.out", onUpdate: () => { n.textContent = String(Math.round(o.v)) } }, S3 + 1.9)
    })
    tl.to(q(".cur3"), { autoAlpha: 0, duration: 0.2 }, S3 + 1.7)
    // mobile: install → push → capabilities
    const S4 = CH * 4
    tl.from(q(".mb-dl"), { y: -10, autoAlpha: 0, duration: 0.4 }, S4 + 0.5)
    tl.fromTo(q(".mb-new"), { y: -90, autoAlpha: 0, scale: 0.6 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.7, ease: "bounce.out" }, S4 + 0.9)
    tl.fromTo(q(".mb-push"), { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: "expo.out" }, S4 + 2)
    tl.from(q(".mb-f"), { scale: 0, autoAlpha: 0, duration: 0.45, ease: "back.out(2.2)", stagger: 0.15 }, S4 + 2.6)
    // desktop: work continues offline
    const S5 = CH * 5
    tl.fromTo(q(".dk-sel"), { scale: 0.2, autoAlpha: 0, transformOrigin: "0 0" }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: "power3.out" }, S5 + 0.9)
    tl.to(q(".dk-net .on"), { autoAlpha: 0, duration: 0.2 }, S5 + 2)
    tl.fromTo(q(".dk-net .off"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, S5 + 2)
    tl.from(q(".dk-ok"), { y: 8, autoAlpha: 0, duration: 0.4 }, S5 + 2.3)
    tl.fromTo(q(".dk-sel"), { x: 0 }, { x: 80, duration: 1.2, ease: "power2.inOut" }, S5 + 2.6)
  },
}

function DownloadMini() {
  return <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M5 1v6M2 4.5 5 7.5 8 4.5M1 9h8" stroke="currentColor" fill="none" strokeWidth="1.3" /></svg>
}

/* ═══════════ 2. CMS ═══════════ */

const cmsScene: Scene = {
  id: "cms",
  title: { es: "¿Qué es un CMS?", en: "What is a CMS?" },
  duration: 9.5,
  captions: [
    { t: 0, text: { es: "Un CMS es un panel privado para editar tu contenido.", en: "A CMS is a private panel to edit your content." } },
    { t: 3.2, text: { es: "Cambias el texto, presionas Publicar…", en: "You change the text, press Publish…" } },
    { t: 6, text: { es: "…y tu sitio se actualiza al instante. Sin programar.", en: "…and your site updates instantly. No coding." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    return (
      <>
        <Win x={36} y={62} w={250} h={230} title={T("Panel", "Panel")} cls="cms-panel">
          <span className="xs-mono" style={at(16, 18)}>{T("Título", "Title")}</span>
          <div className="xs-field" style={at(16, 36, 218, 28)}>
            <span className="cms-typed">{T("Nueva colección", "New collection")}</span>
            <i className="cms-caret" />
          </div>
          <span className="xs-mono" style={at(16, 80)}>{T("Imagen", "Image")}</span>
          <Blk x={16} y={98} w={100} h={54} cls="acc" />
          <div className="xs-btn cms-pub" style={at(140, 164, 94, 28)}>{T("Publicar", "Publish")}</div>
        </Win>
        <svg className="cms-arrow" style={at(296, 166, 40, 20)} viewBox="0 0 40 20" aria-hidden>
          <path d="M2 10h32M28 4l7 6-7 6" stroke="var(--acc)" strokeWidth="2" fill="none" />
        </svg>
        <Win x={346} y={62} w={260} h={230} title="tumarca.com">
          <Blk x={0} y={0} w={260} h={120} cls="soft" />
          <div className="cms-head" style={at(18, 26, 225)}>
            <span className="cms-old">{T("Colección 2024", "2024 collection")}</span>
            <span className="cms-new">{T("Nueva colección", "New collection")}</span>
          </div>
          <Ln x={18} y={72} w={150} />
          <i className="xs-btn" style={at(18, 88, 66, 16)} />
          <Blk x={150} y={40} w={92} h={64} cls="acc cms-img" />
          {[0, 1, 2].map((k) => <Blk key={k} x={18 + k * 78} y={136} w={68} h={60} />)}
        </Win>
        <Cursor cls="cur" x={300} y={320} />
        <span className="xs-tag" style={at(36, 30)}>CMS</span>
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".xs-win"), { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.15, ease: "power3.out" }, 0.1)
    tl.fromTo(q(".cms-typed"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.6, ease: "steps(15)" }, 1.4)
    tl.fromTo(q(".cms-caret"), { x: 0 }, { x: 108, duration: 1.6, ease: "steps(15)" }, 1.4)
    click(tl, q, ".cur", -77, -62, 3.4)
    tl.fromTo(q(".cms-arrow"), { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, 4.4)
    tl.to(q(".cms-old"), { yPercent: -110, autoAlpha: 0, duration: 0.45, ease: "power3.in" }, 4.9)
    tl.fromTo(q(".cms-new"), { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: "expo.out" }, 5.25)
    tl.fromTo(q(".cms-head"), { backgroundColor: "rgba(42,75,255,0)" }, { backgroundColor: "rgba(42,75,255,.18)", duration: 0.3, yoyo: true, repeat: 1 }, 5.3)
    tl.fromTo(q(".cms-img"), { scale: 0.85 }, { scale: 1, duration: 0.6, ease: "back.out(2)" }, 5.4)
  },
}

/* ═══════════ 3. AUTH ═══════════ */

const authScene: Scene = {
  id: "auth",
  title: { es: "Registro e inicio de sesión", en: "Sign-up and login" },
  duration: 9,
  captions: [
    { t: 0, text: { es: "Iniciar sesión le da a cada persona su propia cuenta.", en: "Logging in gives each person their own account." } },
    { t: 3.4, text: { es: "Al entrar, cada quien ve solo su información.", en: "Once inside, each person sees only their information." } },
    { t: 6.2, text: { es: "Sus datos quedan guardados y protegidos.", en: "Their data stays saved and protected." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    return (
      <>
        <div className="xs-card au-login" style={at(220, 70, 200, 220)}>
          <span className="au-lock" style={at(86, 18)}>
            <span className="c"><Lock size={22} /></span>
            <span className="o"><LockOpen size={22} /></span>
          </span>
          <span className="xs-mono" style={at(18, 62)}>Email</span>
          <div className="xs-field" style={at(18, 78, 164, 24)}><span className="au-mail">ana@correo.com</span></div>
          <span className="xs-mono" style={at(18, 112)}>{T("Contraseña", "Password")}</span>
          <div className="xs-field" style={at(18, 128, 164, 24)}><span className="au-pw">••••••••</span></div>
          <div className="xs-btn" style={at(18, 168, 164, 30)}>{T("Entrar", "Sign in")}</div>
        </div>
        <div className="au-dash" style={at(130, 56, 380, 250)}>
          <Win x={0} y={0} w={380} h={250} title={T("Mi cuenta", "My account")}>
            <i className="au-av" style={at(20, 20, 46, 46)}><User size={22} /></i>
            <span className="xs-h sm" style={at(80, 24)}>{T("Hola, Ana", "Hi, Ana")}</span>
            <Ln x={80} y={54} w={120} />
            {[0, 1, 2].map((k) => (
              <div key={k} className="xs-card au-row" style={at(20, 86 + k * 44, 340, 36)}>
                <Ln x={14} y={14} w={150 - k * 30} /><span className="au-pv" style={at(306, 9)}><Lock size={12} /></span>
              </div>
            ))}
          </Win>
        </div>
        <Cursor cls="cur" x={500} y={330} />
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".au-login"), { y: 20, autoAlpha: 0, duration: 0.6, ease: "power3.out" }, 0.1)
    tl.fromTo(q(".au-mail"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "steps(14)" }, 0.8)
    tl.fromTo(q(".au-pw"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.6, ease: "steps(8)" }, 1.8)
    click(tl, q, ".cur", -180, -77, 2.4)
    tl.to(q(".au-lock .c"), { autoAlpha: 0, duration: 0.15 }, 3.3)
    tl.fromTo(q(".au-lock .o"), { autoAlpha: 0, rotate: -20 }, { autoAlpha: 1, rotate: 0, duration: 0.35, ease: "back.out(2)" }, 3.3)
    tl.to(q(".au-login"), { scale: 0.9, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 3.8)
    tl.to(q(".cur"), { autoAlpha: 0, duration: 0.2 }, 3.8)
    tl.fromTo(q(".au-dash"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out" }, 4.1)
    tl.from(q(".au-row"), { x: 20, autoAlpha: 0, duration: 0.4, stagger: 0.12 }, 4.5)
    tl.from(q(".au-pv"), { scale: 0, duration: 0.35, stagger: 0.12, ease: "back.out(2)" }, 6.3)
  },
}

/* ═══════════ 4. ROLES ═══════════ */

const MODS: L[] = [
  { es: "Usuarios", en: "Users" }, { es: "Pedidos", en: "Orders" }, { es: "Contenido", en: "Content" },
  { es: "Reportes", en: "Reports" }, { es: "Pagos", en: "Payments" }, { es: "Mi perfil", en: "My profile" },
]
const ACCESS = [[0, 1, 2, 3, 4, 5], [2, 3, 5], [1, 5]]

const rolesScene: Scene = {
  id: "roles",
  title: { es: "Roles y permisos", en: "Roles and permissions" },
  duration: 9,
  captions: [
    { t: 0, text: { es: "Un rol es un tipo de usuario con sus propios permisos.", en: "A role is a kind of user with its own permissions." } },
    { t: 3, text: { es: "El administrador ve todo. El editor, solo el contenido…", en: "The admin sees everything. The editor, only content…" } },
    { t: 6, text: { es: "…y el cliente solo lo suyo: sus pedidos y su perfil.", en: "…and the customer only their own: orders and profile." } },
  ],
  render: (lang) => {
    const roles = [lang === "es" ? "Admin" : "Admin", "Editor", lang === "es" ? "Cliente" : "Customer"]
    return (
      <>
        {roles.map((r, i) => (
          <div key={i} className={`ro-u ro-u${i}`} style={at(120 + i * 150, 34, 110, 64)}>
            <i className="au-av" style={at(33, 0, 44, 44)}><User size={20} /></i>
            <span className="xs-mono" style={at(0, 50, 110, 14, { textAlign: "center" })}>{r}</span>
          </div>
        ))}
        {MODS.map((m, k) => (
          <div key={k} className={`xs-card ro-m ro-m${k}`} style={at(110 + (k % 3) * 146, 130 + Math.floor(k / 3) * 92, 128, 76)}>
            <span className="xs-mono" style={at(14, 14)}>{m[lang]}</span>
            <Ln x={14} y={40} w={80} /><Ln x={14} y={54} w={56} />
            <span className="ro-lk" style={at(100, 12)}><Lock size={12} /></span>
          </div>
        ))}
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".ro-u"), { y: -16, autoAlpha: 0, duration: 0.5, stagger: 0.1 }, 0.1)
    tl.from(q(".ro-m"), { y: 16, autoAlpha: 0, duration: 0.5, stagger: 0.05 }, 0.4)
    ACCESS.forEach((allowed, r) => {
      const t0 = 1.2 + r * 2.8
      tl.to(q(".ro-u"), { opacity: 0.3, duration: 0.25 }, t0)
      tl.to(q(`.ro-u${r}`), { opacity: 1, scale: 1.08, duration: 0.3, ease: "back.out(2)" }, t0)
      if (r > 0) tl.to(q(`.ro-u${r - 1}`), { scale: 1, duration: 0.3 }, t0)
      MODS.forEach((_, k) => {
        const on = allowed.includes(k)
        tl.to(q(`.ro-m${k}`), { opacity: on ? 1 : 0.25, borderColor: on ? "var(--acc)" : "var(--line)", duration: 0.35 }, t0 + 0.2)
        tl.to(q(`.ro-m${k} .ro-lk`), { autoAlpha: on ? 0 : 1, duration: 0.25 }, t0 + 0.2)
      })
    })
  },
}

/* ═══════════ 5. PAYMENTS ═══════════ */

const payScene: Scene = {
  id: "payments",
  title: { es: "Pagos en línea", en: "Online payments" },
  duration: 9.5,
  captions: [
    { t: 0, text: { es: "Los pagos pasan por una pasarela segura (Wompi, Mercado Pago, Stripe…).", en: "Payments go through a secure gateway (Stripe, Mercado Pago…)." } },
    { t: 3.6, text: { es: "Tú nunca ves ni guardas los datos de la tarjeta.", en: "You never see or store card details." } },
    { t: 6.4, text: { es: "El dinero llega a tu cuenta y el pedido se confirma solo.", en: "Money reaches your account and the order confirms itself." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    return (
      <>
        <div className="xs-card py-card" style={at(40, 60, 220, 240)}>
          <span className="xs-mono" style={at(18, 18)}>{T("Tu pedido", "Your order")}</span>
          <Blk x={18} y={42} w={44} h={44} cls="acc" />
          <Ln x={74} y={50} w={110} /><Ln x={74} y={66} w={70} />
          <i className="xs-field" style={at(18, 108, 184, 26)} />
          <span className="py-cc" style={at(28, 115)}>•••• •••• •••• 4242</span>
          <div className="xs-btn py-btn" style={at(18, 150, 184, 32)}>{T("Pagar", "Pay")}</div>
          <span className="py-ok" style={at(18, 196, 184)}><Check size={14} /> {T("Pago aprobado", "Payment approved")}</span>
        </div>
        <div className="py-node py-g" style={at(330, 80, 120, 70)}>
          <ShieldCheck size={22} /><span className="xs-mono">{T("Pasarela", "Gateway")}</span>
        </div>
        <div className="py-node py-b" style={at(480, 200, 130, 70)}>
          <span className="xs-mono">{T("Tu cuenta", "Your account")}</span>
          <span className="py-b-ok"><Check size={14} /></span>
        </div>
        <svg style={at(260, 100, 360, 160)} viewBox="0 0 360 160" aria-hidden className="py-lines">
          <path className="py-l1" d="M0 70 C 30 70 40 15 70 15" />
          <path className="py-l2" d="M190 15 C 215 15 195 135 220 135" />
        </svg>
        <i className="py-dot" style={at(0, 0, 10, 10)} />
        <Cursor cls="cur" x={400} y={330} />
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".py-card"), { y: 20, autoAlpha: 0, duration: 0.6 }, 0.1)
    tl.from(q(".py-node"), { scale: 0.8, autoAlpha: 0, duration: 0.5, stagger: 0.15, ease: "back.out(2)" }, 0.5)
    tl.fromTo(q(".py-cc"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1, ease: "steps(19)" }, 1)
    click(tl, q, ".cur", -250, -104, 2.2)
    tl.fromTo(q(".py-lines path"), { strokeDashoffset: 260 }, { strokeDashoffset: 0, duration: 0.8, stagger: 0.9, ease: "power2.inOut" }, 3.2)
    tl.fromTo(q(".py-dot"), { x: 262, y: 166, autoAlpha: 1 }, { x: 334, y: 110, duration: 0.8, ease: "power2.inOut" }, 3.2)
    tl.fromTo(q(".py-g"), { borderColor: "var(--line)" }, { borderColor: "var(--acc)", duration: 0.3 }, 3.9)
    tl.to(q(".py-dot"), { x: 474, y: 230, duration: 0.8, ease: "power2.inOut" }, 4.4)
    tl.to(q(".py-dot"), { autoAlpha: 0, duration: 0.2 }, 5.2)
    tl.from(q(".py-b-ok"), { scale: 0, duration: 0.4, ease: "back.out(2.4)" }, 5.2)
    tl.from(q(".py-ok"), { y: 8, autoAlpha: 0, duration: 0.45, ease: "expo.out" }, 5.5)
  },
}

/* ═══════════ 6. API / INTEGRATIONS ═══════════ */

const apiScene: Scene = {
  id: "api",
  title: { es: "Conectar con otros sistemas (API)", en: "Connecting other systems (API)" },
  duration: 9,
  captions: [
    { t: 0, text: { es: "Una integración (API) conecta tu web con otras herramientas.", en: "An integration (API) connects your site with other tools." } },
    { t: 3, text: { es: "Cuando alguien te escribe o compra, los datos viajan solos…", en: "When someone writes or buys, the data travels on its own…" } },
    { t: 6, text: { es: "…a tu CRM, tu facturación o una hoja de cálculo. Cero copiar y pegar.", en: "…to your CRM, invoicing or a spreadsheet. Zero copy-paste." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    const targets = ["CRM", T("Facturación", "Invoicing"), "Google Sheets"]
    return (
      <>
        <Win x={40} y={100} w={200} h={170} title={T("Tu web", "Your site")}>
          <span className="xs-mono" style={at(14, 12)}>{T("Formulario", "Form")}</span>
          <i className="xs-field" style={at(14, 30, 170, 20)} />
          <i className="xs-field" style={at(14, 58, 170, 20)} />
          <div className="xs-btn" style={at(14, 94, 90, 24)}>{T("Enviar", "Send")}</div>
        </Win>
        <svg style={at(240, 60, 180, 250)} viewBox="0 0 180 250" aria-hidden className="ap-lines">
          <path d="M0 125 C 90 125 90 30 180 30" /><path d="M0 125 L 180 125" /><path d="M0 125 C 90 125 90 220 180 220" />
        </svg>
        {targets.map((n, k) => (
          <div key={k} className={`py-node ap-t ap-t${k}`} style={at(420, 56 + k * 95, 180, 70)}>
            <span className="xs-mono">{n}</span>
            {[0, 1, 2].map((r) => <i key={r} className={`ap-row ap-r${k}`} style={at(14, 30 + r * 11, 120 - r * 20, 5)} />)}
          </div>
        ))}
        {[0, 1, 2].map((k) => <i key={k} className={`ap-pk ap-pk${k}`} style={at(0, 0, 10, 10)} />)}
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".xs-win"), { x: -20, autoAlpha: 0, duration: 0.6 }, 0.1)
    tl.from(q(".ap-t"), { x: 20, autoAlpha: 0, duration: 0.5, stagger: 0.12 }, 0.4)
    tl.fromTo(q(".ap-lines path"), { strokeDashoffset: 240 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.12, ease: "power2.inOut" }, 1)
    const ends = [[420, 86], [420, 181], [420, 276]]
    for (let round = 0; round < 2; round++) {
      const t0 = 2.6 + round * 2.6
      ends.forEach(([x, y], k) => {
        tl.fromTo(q(`.ap-pk${k}`), { x: 236, y: 181, autoAlpha: 1, scale: 1 }, { x, y: y - 5, duration: 0.9, ease: "power2.inOut" }, t0 + k * 0.15)
        tl.to(q(`.ap-pk${k}`), { autoAlpha: 0, scale: 0.4, duration: 0.15 }, t0 + k * 0.15 + 0.9)
        tl.fromTo(q(`.ap-t${k}`), { borderColor: "var(--line)" }, { borderColor: "var(--acc)", duration: 0.2, yoyo: true, repeat: 1 }, t0 + k * 0.15 + 0.9)
      })
    }
    ;[0, 1, 2].forEach((k) => tl.from(q(`.ap-r${k}`), { scaleX: 0, transformOrigin: "0 50%", duration: 0.4, stagger: 0.25 }, 3.6 + k * 0.15))
  },
}

/* ═══════════ 7. MULTI-LANGUAGE ═══════════ */

const I18N = [
  ["Hola, bienvenido", "Diseño que convierte"],
  ["Hello, welcome", "Design that converts"],
  ["Olá, bem-vindo", "Design que converte"],
]

const i18nScene: Scene = {
  id: "i18n",
  title: { es: "Sitio en varios idiomas", en: "A multi-language site" },
  duration: 8,
  captions: [
    { t: 0, text: { es: "Multi-idioma: el mismo sitio en varios idiomas.", en: "Multi-language: the same site in several languages." } },
    { t: 2.8, text: { es: "El visitante elige y todo el contenido cambia.", en: "The visitor picks one and all the content switches." } },
    { t: 5.4, text: { es: "Ideal si vendes o atiendes en otros países.", en: "Ideal if you sell or serve other countries." } },
  ],
  render: () => (
    <>
      <Win x={90} y={50} w={460} h={260} title="tumarca.com">
        <div className="i8-sw" style={at(330, 12, 116, 26)}>
          <i className="i8-pill" />
          {["ES", "EN", "PT"].map((l, k) => <span key={l} style={at(6 + k * 36, 6, 32)} className="xs-mono">{l}</span>)}
        </div>
        <span className="i8-globe" style={at(24, 18)}><Globe size={18} /></span>
        {I18N.map((pair, k) => (
          <div key={k} className={`i8-t i8-t${k}`} style={at(24, 70, 400)}>
            <span className="xs-h">{pair[0]}</span>
            <span className="i8-sub">{pair[1]}</span>
          </div>
        ))}
        <i className="xs-btn" style={at(24, 170, 110, 26)} />
        <Blk x={280} y={150} w={150} h={70} cls="soft" />
      </Win>
    </>
  ),
  build: (tl, q) => {
    tl.from(q(".xs-win"), { y: 20, autoAlpha: 0, duration: 0.6 }, 0.1)
    tl.set(q(".i8-t1, .i8-t2"), { autoAlpha: 0 }, 0)
    ;[1, 2].forEach((k) => {
      const t0 = 1.6 + (k - 1) * 2.6
      tl.to(q(".i8-pill"), { x: k * 36, duration: 0.45, ease: "expo.out" }, t0)
      tl.to(q(`.i8-t${k - 1}`), { yPercent: -30, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, t0 + 0.1)
      tl.fromTo(q(`.i8-t${k}`), { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "expo.out" }, t0 + 0.35)
    })
    tl.to(q(".i8-globe"), { rotate: 360, duration: 6, ease: "none" }, 0.5)
  },
}

/* ═══════════ 8. SEO ═══════════ */

const seoScene: Scene = {
  id: "seo",
  title: { es: "Aparecer en Google (SEO)", en: "Showing up on Google (SEO)" },
  duration: 9,
  captions: [
    { t: 0, text: { es: "SEO es lo que ayuda a que Google te encuentre.", en: "SEO is what helps Google find you." } },
    { t: 3, text: { es: "Estructura, velocidad y buen contenido…", en: "Structure, speed and good content…" } },
    { t: 5.6, text: { es: "…te suben en los resultados, sin pagar anuncios.", en: "…move you up the results, without paying for ads." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    const others = ["competencia-uno.com", "directorio.co", "otra-agencia.com", "blog-generico.net"]
    return (
      <>
        <div className="se-bar" style={at(110, 34, 420, 40)}>
          <Search size={16} />
          <span className="se-q">{T("diseño web barranquilla", "web design studio near me")}</span>
        </div>
        {others.map((d, k) => (
          <div key={d} className={`se-r se-o se-o${k}`} style={at(110, 96 + k * 50, 420, 42)}>
            <Ln x={0} y={6} w={220 - k * 20} /><span className="xs-mono dim" style={at(0, 22)}>{d}</span>
          </div>
        ))}
        <div className="se-r se-me" style={at(110, 96 + 4 * 50, 420, 42)}>
          <Ln x={0} y={6} w={240} cls="acc" /><span className="xs-mono acc" style={at(0, 22)}>tumarca.com</span>
          <span className="se-1 xs-tag" style={at(330, 6)}>#1</span>
        </div>
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".se-bar"), { y: -14, autoAlpha: 0, duration: 0.5 }, 0.1)
    tl.fromTo(q(".se-q"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "steps(22)" }, 0.6)
    tl.from(q(".se-r"), { y: 10, autoAlpha: 0, duration: 0.4, stagger: 0.08 }, 1.8)
    tl.to(q(".se-me"), { y: -200, duration: 1.8, ease: "power3.inOut" }, 3.6)
    tl.to(q(".se-o"), { y: 50, duration: 1.8, ease: "power3.inOut" }, 3.6)
    tl.from(q(".se-1"), { scale: 0, autoAlpha: 0, duration: 0.45, ease: "back.out(2.4)" }, 5.5)
  },
}

/* ═══════════ 9. OFFLINE ═══════════ */

const offlineScene: Scene = {
  id: "offline",
  title: { es: "Funcionar sin internet", en: "Working offline" },
  duration: 9.5,
  captions: [
    { t: 0, text: { es: "Funcionar sin internet: la app sigue trabajando aunque no haya señal.", en: "Offline mode: the app keeps working with no signal." } },
    { t: 3.2, text: { es: "Lo que hagas se guarda en el dispositivo…", en: "Whatever you do is saved on the device…" } },
    { t: 6.4, text: { es: "…y se sincroniza solo cuando vuelve la conexión.", en: "…and syncs by itself when the connection returns." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    return (
      <>
        <div className="xs-phone" style={at(244, 30, 152, 300)}>
          <i className="xs-notch" />
          <div className="of-st" style={at(14, 30, 124, 24)}>
            <span className="on"><Wifi size={12} /> {T("En línea", "Online")}</span>
            <span className="off"><WifiOff size={12} /> {T("Sin conexión", "Offline")}</span>
            <span className="sy"><RefreshCw size={12} className="of-spin" /> {T("Sincronizando", "Syncing")}</span>
          </div>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} className={`xs-card of-it of-it${k}`} style={at(14, 66 + k * 50, 124, 40)}>
              <Ln x={10} y={12} w={70} /><Ln x={10} y={24} w={44} />
              {k >= 2 && (
                <span className="of-flag" style={at(100, 12)}>
                  <span className="p"><CloudOff size={12} /></span>
                  <span className="d"><Check size={12} /></span>
                </span>
              )}
            </div>
          ))}
        </div>
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".xs-phone"), { y: 20, autoAlpha: 0, duration: 0.6 }, 0.1)
    tl.set(q(".of-st .off, .of-st .sy, .of-it2, .of-it3, .of-flag .d"), { autoAlpha: 0 }, 0)
    tl.to(q(".of-st .on"), { autoAlpha: 0, duration: 0.2 }, 1.6)
    tl.to(q(".of-st .off"), { autoAlpha: 1, duration: 0.2 }, 1.6)
    tl.fromTo(q(".of-st"), { x: 0 }, { x: 4, duration: 0.06, repeat: 5, yoyo: true }, 1.6)
    tl.fromTo(q(".of-it2"), { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: "expo.out" }, 3)
    tl.fromTo(q(".of-it3"), { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: "expo.out" }, 3.9)
    tl.to(q(".of-st .off"), { autoAlpha: 0, duration: 0.2 }, 5.6)
    tl.to(q(".of-st .sy"), { autoAlpha: 1, duration: 0.2 }, 5.6)
    tl.to(q(".of-spin"), { rotate: 360, duration: 1.2, ease: "none" }, 5.6)
    tl.to(q(".of-flag .p"), { autoAlpha: 0, duration: 0.2 }, 6.8)
    tl.fromTo(q(".of-flag .d"), { scale: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2.4)", stagger: 0.15 }, 6.8)
    tl.to(q(".of-st .sy"), { autoAlpha: 0, duration: 0.2 }, 7.4)
    tl.to(q(".of-st .on"), { autoAlpha: 1, duration: 0.2 }, 7.4)
  },
}

/* ═══════════ 10. DOMAIN + HOSTING ═══════════ */

const domainScene: Scene = {
  id: "domain",
  title: { es: "Dominio y hosting", en: "Domain and hosting" },
  duration: 9.5,
  captions: [
    { t: 0, text: { es: "El dominio es tu dirección en internet: tumarca.com.", en: "The domain is your address on the internet: yourbrand.com." } },
    { t: 3.4, text: { es: "El hosting es el computador donde vive tu web, encendido 24/7.", en: "Hosting is the computer where your site lives, on 24/7." } },
    { t: 6.6, text: { es: "Si no los tienes, yo los gestiono por ti.", en: "If you don't have them, I can manage both for you." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    return (
      <>
        <div className="se-bar dm-url" style={at(60, 40, 300, 40)}>
          <Globe size={16} /><span className="dm-q">{T("tumarca.com", "yourbrand.com")}</span>
        </div>
        <span className="xs-tag acc-tag dm-t1" style={at(380, 50)}>{T("Dominio = tu dirección", "Domain = your address")}</span>
        <svg style={at(200, 82, 20, 90)} viewBox="0 0 20 90" aria-hidden className="dm-ln">
          <path d="M10 0 V 80 M4 74 l6 8 6-8" />
        </svg>
        <div className="dm-srv" style={at(130, 176, 160, 130)}>
          {[0, 1, 2].map((k) => (
            <div key={k} className="dm-u" style={at(0, k * 42, 160, 36)}>
              <Server size={14} /><i className="dm-led" style={at(132, 14, 6, 6)} /><i className="dm-led" style={at(142, 14, 6, 6)} />
            </div>
          ))}
        </div>
        <span className="xs-tag acc-tag dm-t2" style={at(310, 230)}>{T("Hosting = donde vive tu web", "Hosting = where your site lives")}</span>
        {[0, 1, 2].map((k) => <span key={k} className="dm-f" style={at(160 + k * 34, 186)}><Folder size={14} /></span>)}
        <Win x={430} y={110} w={180} h={110} cls="dm-site">
          <Blk x={0} y={0} w={180} h={48} cls="soft" /><Ln x={12} y={18} w={90} cls="big" /><Ln x={12} y={62} w={130} />
        </Win>
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".dm-url"), { y: -14, autoAlpha: 0, duration: 0.5 }, 0.1)
    tl.fromTo(q(".dm-q"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1, ease: "steps(12)" }, 0.6)
    tl.from(q(".dm-t1"), { x: -12, autoAlpha: 0, duration: 0.45 }, 1.8)
    tl.fromTo(q(".dm-ln path"), { strokeDashoffset: 120 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 3)
    tl.from(q(".dm-u"), { x: -16, autoAlpha: 0, duration: 0.4, stagger: 0.1 }, 3.4)
    tl.fromTo(q(".dm-f"), { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.12, ease: "bounce.out" }, 3.8)
    tl.from(q(".dm-t2"), { x: -12, autoAlpha: 0, duration: 0.45 }, 4.6)
    tl.fromTo(q(".dm-led"), { opacity: 0.25 }, { opacity: 1, duration: 0.25, repeat: 9, yoyo: true, stagger: 0.07 }, 4)
    tl.from(q(".dm-site"), { scale: 0.9, autoAlpha: 0, duration: 0.6, ease: "expo.out" }, 6.4)
  },
}

/* ═══════════ 11. RESPONSIVE ═══════════ */

const respScene: Scene = {
  id: "responsive",
  title: { es: "Se adapta a cada pantalla", en: "Adapts to every screen" },
  duration: 8,
  captions: [
    { t: 0, text: { es: "Responsive: el diseño se acomoda a cada pantalla.", en: "Responsive: the design rearranges for every screen." } },
    { t: 2.8, text: { es: "Computador, tablet y celular…", en: "Desktop, tablet and phone…" } },
    { t: 5.4, text: { es: "…sin perder claridad ni funciones. Va incluido siempre.", en: "…without losing clarity or features. Always included." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    return (
      <>
        <div className="rs-frame" style={at(70, 40, 500, 280)}>
          <i className="rs-head" />
          {[0, 1, 2].map((k) => <i key={k} className={`rs-b rs-b${k}`} />)}
        </div>
        <span className="xs-tag rs-lbl" style={at(70, 326, 150, 24)}>
          {[T("Computador", "Desktop"), "Tablet", T("Celular", "Phone")].map((n, k) => <span key={k} className={`rs-n rs-n${k}`}>{n}</span>)}
        </span>
      </>
    )
  },
  build: (tl, q) => {
    const frame = q(".rs-frame")
    const b = [q(".rs-b0"), q(".rs-b1"), q(".rs-b2")]
    // desktop: 3 columns
    tl.set(frame, { width: 500, x: 0 }, 0)
    tl.set(q(".rs-head"), { width: 460 }, 0)
    b.forEach((el, k) => tl.set(el, { x: 20 + k * 156, y: 120, width: 144, height: 130 }, 0))
    tl.from(frame, { y: 20, autoAlpha: 0, duration: 0.6 }, 0.1)
    tl.set(q(".rs-n1, .rs-n2"), { autoAlpha: 0 }, 0)
    const swap = (from: number, to: number, t: number) => {
      tl.to(q(`.rs-n${from}`), { autoAlpha: 0, duration: 0.15 }, t)
      tl.to(q(`.rs-n${to}`), { autoAlpha: 1, duration: 0.15 }, t)
    }
    swap(0, 1, 2.9)
    swap(1, 2, 5.5)
    // tablet: 2 + 1
    tl.to(frame, { width: 320, x: 90, duration: 1, ease: "expo.inOut" }, 2.4)
    tl.to(q(".rs-head"), { width: 280, duration: 1, ease: "expo.inOut" }, 2.4)
    tl.to(b[0], { x: 20, y: 110, width: 134, height: 70, duration: 1, ease: "expo.inOut" }, 2.4)
    tl.to(b[1], { x: 166, y: 110, width: 134, height: 70, duration: 1, ease: "expo.inOut" }, 2.4)
    tl.to(b[2], { x: 20, y: 190, width: 280, height: 70, duration: 1, ease: "expo.inOut" }, 2.4)
    // phone: stacked
    tl.to(frame, { width: 150, x: 175, duration: 1, ease: "expo.inOut" }, 5)
    tl.to(q(".rs-head"), { width: 110, duration: 1, ease: "expo.inOut" }, 5)
    b.forEach((el, k) => tl.to(el, { x: 20, y: 100 + k * 58, width: 110, height: 48, duration: 1, ease: "expo.inOut" }, 5))
  },
}

/* ═══════════ 12. DESIGN LEVELS ═══════════ */

const designScene: Scene = {
  id: "design",
  title: { es: "Niveles de diseño", en: "Design levels" },
  duration: 10.5,
  captions: [
    { t: 0, text: { es: "Funcional: estructura probada, adaptada a tu marca. Sale rápido.", en: "Functional: a proven structure, adapted to your brand. Ships fast." } },
    { t: 3.4, text: { es: "A medida: una composición única pensada para tu negocio.", en: "Custom: a unique layout built for your business." } },
    { t: 6.8, text: { es: "Premium: animaciones e interacciones que te hacen memorable.", en: "Premium: animations and interactions that make you memorable." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    const names = [T("Funcional", "Functional"), T("A medida", "Custom"), "Premium"]
    return (
      <>
        {names.map((n, i) => (
          <div key={i} className={`dl-p dl-p${i}`} style={at(28 + i * 200, 40, 184, 250)}>
            {i === 0 && (
              <>
                <Blk x={12} y={12} w={160} h={70} />
                <Ln x={12} y={96} w={120} /><Ln x={12} y={110} w={90} />
                {[0, 1, 2].map((k) => <Blk key={k} x={12 + k * 55} y={130} w={48} h={48} />)}
                <Ln x={12} y={194} w={150} /><Ln x={12} y={208} w={110} />
              </>
            )}
            {i === 1 && (
              <>
                <Blk x={0} y={0} w={184} h={110} cls="acc" />
                <span className="xs-h sm inv" style={at(14, 18)}>{T("Tu", "Your")}<br />{T("marca", "brand")}</span>
                <Blk x={104} y={74} w={68} h={90} />
                <Ln x={14} y={128} w={80} /><Ln x={14} y={142} w={60} />
                <i className="xs-btn" style={at(14, 166, 70, 18)} />
                <Blk x={14} y={202} w={156} h={36} cls="soft" />
              </>
            )}
            {i === 2 && (
              <>
                <Blk x={0} y={0} w={184} h={110} cls="acc pm-bg" />
                <div className="pm-mq" style={at(0, 120, 400, 26)}><span className="xs-h sm">MOTION · MOTION · MOTION · MOTION ·</span></div>
                <span className="xs-h sm inv pm-t" style={at(14, 18)}>{T("Tu", "Your")}<br />{T("marca", "brand")}</span>
                <Blk x={104} y={60} w={68} h={90} cls="pm-img" />
                {[0, 1, 2].map((k) => <Blk key={k} x={14 + k * 56} y={160} w={48} h={48} cls="pm-c" />)}
                <i className="xs-btn pm-btn" style={at(14, 220, 80, 18)} />
              </>
            )}
            <span className="xs-mono dl-n" style={at(0, 262, 184, 14, { textAlign: "center" })}>{n}</span>
          </div>
        ))}
      </>
    )
  },
  build: (tl, q) => {
    tl.set(q(".dl-p"), { autoAlpha: 0.25 }, 0)
    // functional: appears at once
    tl.to(q(".dl-p0"), { autoAlpha: 1, borderColor: "var(--acc)", duration: 0.3 }, 0.3)
    tl.from(q(".dl-p0 .xs-blk, .dl-p0 .xs-l"), { autoAlpha: 0, duration: 0.3 }, 0.4)
    // custom: simple fade-up
    tl.to(q(".dl-p0"), { borderColor: "var(--line)", duration: 0.3 }, 3.3)
    tl.to(q(".dl-p1"), { autoAlpha: 1, borderColor: "var(--acc)", duration: 0.3 }, 3.3)
    tl.from(q(".dl-p1 > *:not(.dl-n)"), { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: "power2.out" }, 3.4)
    // premium: choreographed
    tl.to(q(".dl-p1"), { borderColor: "var(--line)", duration: 0.3 }, 6.7)
    tl.to(q(".dl-p2"), { autoAlpha: 1, borderColor: "var(--acc)", duration: 0.3 }, 6.7)
    tl.fromTo(q(".pm-bg"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.inOut" }, 6.8)
    tl.from(q(".pm-t"), { yPercent: 60, autoAlpha: 0, duration: 0.7, ease: "expo.out" }, 7.2)
    tl.fromTo(q(".pm-img"), { scale: 1.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: "expo.out" }, 7.3)
    tl.from(q(".pm-c"), { y: 30, rotate: (i: number) => (i - 1) * 10, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "back.out(1.6)" }, 7.6)
    tl.fromTo(q(".pm-mq"), { x: 0 }, { x: -180, duration: 3, ease: "none" }, 7.4)
    tl.fromTo(q(".pm-btn"), { scale: 1 }, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 3 }, 8.6)
  },
}

/* ═══════════ 13. MVP ═══════════ */

const mvpScene: Scene = {
  id: "mvp",
  title: { es: "¿Qué es lanzar por etapas (MVP)?", en: "What is launching in stages (MVP)?" },
  duration: 10,
  captions: [
    { t: 0, text: { es: "MVP: lanzas primero lo esencial, bien hecho.", en: "MVP: you launch the essentials first, done right." } },
    { t: 3.4, text: { es: "Usuarios reales lo usan y te dicen qué falta…", en: "Real users try it and tell you what's missing…" } },
    { t: 6.6, text: { es: "…y sumas funciones por etapas, con menos riesgo.", en: "…and you add features in stages, with less risk." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    const stack = [3, 2, 2]
    return (
      <>
        <i className="mv-axis" style={at(40, 290, 560, 2)} />
        {stack.map((n, p) => (
          <div key={p} className={`mv-ph mv-ph${p}`} style={at(70 + p * 180, 0, 150, 360)}>
            {Array.from({ length: n }).map((_, k) => (
              <i key={k} className={`mv-b mv-b${p}`} style={at(0, 246 - k * 40, 150, 34)} />
            ))}
            <span className="xs-mono" style={at(0, 304, 150, 14, { textAlign: "center" })}>{T("Etapa", "Stage")} {p + 1}</span>
          </div>
        ))}
        <span className="mv-flag" style={at(70, 92)}><Flag size={18} /> <span className="xs-mono">{T("Lanzamiento", "Launch")}</span></span>
        {[0, 1, 2, 3, 4].map((k) => <i key={k} className="mv-u" style={at(110 + k * 24, 60, 14, 14)} />)}
      </>
    )
  },
  build: (tl, q) => {
    tl.from(q(".mv-axis"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.8, ease: "expo.out" }, 0.1)
    tl.from(q(".mv-b0"), { y: -120, autoAlpha: 0, duration: 0.6, stagger: 0.15, ease: "bounce.out" }, 0.6)
    tl.from(q(".mv-flag"), { y: 10, autoAlpha: 0, duration: 0.4, ease: "back.out(2)" }, 2.2)
    tl.from(q(".mv-u"), { scale: 0, autoAlpha: 0, duration: 0.35, stagger: 0.12, ease: "back.out(2.4)" }, 3.4)
    tl.to(q(".mv-u"), { y: 30, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: "power2.in" }, 5.6)
    tl.from(q(".mv-b1"), { y: -120, autoAlpha: 0, duration: 0.6, stagger: 0.15, ease: "bounce.out" }, 6.2)
    tl.from(q(".mv-b2"), { y: -120, autoAlpha: 0, duration: 0.6, stagger: 0.15, ease: "bounce.out" }, 7.6)
  },
}

/* ═══════════ 14. TRIANGLE ═══════════ */

const triScene: Scene = {
  id: "triangle",
  title: { es: "Tiempo, calidad y alcance", en: "Time, quality and scope" },
  duration: 10,
  captions: [
    { t: 0, text: { es: "Todo proyecto equilibra tres cosas: rapidez, calidad y alcance.", en: "Every project balances three things: speed, quality and scope." } },
    { t: 3.2, text: { es: "Puedes priorizar dos…", en: "You can prioritize two…" } },
    { t: 5.8, text: { es: "…y la tercera se ajusta. Elegir ayuda a planear mejor.", en: "…and the third one adjusts. Choosing helps plan better." } },
  ],
  render: (lang) => {
    const T = tr(lang)
    const v = [
      { k: "speed", x: 320, y: 50, l: T("Rapidez", "Speed") },
      { k: "quality", x: 150, y: 300, l: T("Calidad", "Quality") },
      { k: "scope", x: 490, y: 300, l: T("Alcance", "Scope") },
    ]
    return (
      <>
        <svg style={at(0, 0, 640, 360)} viewBox="0 0 640 360" aria-hidden className="tr-svg">
          <path className="tr-edge" d="M320 50 L150 300 L490 300 Z" />
        </svg>
        {v.map((p) => (
          <div key={p.k} className={`tr-v tr-${p.k}`} style={at(p.x - 50, p.y - 14, 100, 28)}>
            <span className="xs-tag">{p.l}</span>
          </div>
        ))}
        <i className="tr-dot" style={at(0, 0, 16, 16)} />
      </>
    )
  },
  build: (tl, q) => {
    tl.fromTo(q(".tr-edge"), { strokeDashoffset: 900 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }, 0.1)
    tl.from(q(".tr-v"), { scale: 0.6, autoAlpha: 0, duration: 0.45, stagger: 0.12, ease: "back.out(2)" }, 0.8)
    tl.fromTo(q(".tr-dot"), { x: 312, y: 208, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.6)
    const combos: [string, number, number][] = [["scope", 235, 175], ["speed", 320, 292], ["quality", 405, 175]]
    combos.forEach(([dim, x, y], i) => {
      const t0 = 3 + i * 2.2
      tl.to(q(".tr-v"), { opacity: 1, duration: 0.2 }, t0)
      tl.to(q(".tr-dot"), { x: x - 8, y: y - 8, duration: 0.8, ease: "expo.inOut" }, t0)
      tl.to(q(`.tr-${dim}`), { opacity: 0.25, duration: 0.3 }, t0 + 0.5)
    })
  },
}

export const SCENES: Record<ExplainerId, Scene> = {
  types: typesScene,
  cms: cmsScene,
  auth: authScene,
  roles: rolesScene,
  payments: payScene,
  api: apiScene,
  i18n: i18nScene,
  seo: seoScene,
  offline: offlineScene,
  domain: domainScene,
  responsive: respScene,
  design: designScene,
  mvp: mvpScene,
  triangle: triScene,
}

