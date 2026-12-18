import type { ReactNode } from "react"
import {
  BadgeCheck, Bell, BookOpen, Briefcase, Building2, CalendarCheck, ChartColumn, Cpu, CreditCard, Gem, GraduationCap,
  HeartHandshake, Image, KeyRound, Languages, Layers, LayoutDashboard, Magnet, Mail, MapPin, MessageCircle, MessagesSquare,
  Monitor, Music, Newspaper, Plug, Repeat, Search, Shirt, ShoppingBag, SlidersHorizontal, Smartphone, Sparkles, SquarePen,
  Stethoscope, Terminal, Type, Upload, Users, UtensilsCrossed, Video, Workflow, WifiOff, Zap,
} from "lucide-react"

/* ════════════════════════════════════════════════════════════
   Visual vocabulary of the brief: an icon for every list item,
   a small animated drawing for every option card. Drawings are
   120×56, line-art, accent on what the option *means*.
   ════════════════════════════════════════════════════════════ */

const I = 18

export const GOAL_ICON: Record<string, ReactNode> = {
  sell: <ShoppingBag size={I} />, leads: <Magnet size={I} />, brand: <BadgeCheck size={I} />, inform: <BookOpen size={I} />,
  automate: <Workflow size={I} />, manage: <Users size={I} />, booking: <CalendarCheck size={I} />, community: <MessagesSquare size={I} />,
}

export const FEATURE_ICON: Record<string, ReactNode> = {
  "contact-form": <Mail size={I} />, whatsapp: <MessageCircle size={I} />, newsletter: <Newspaper size={I} />, seo: <Search size={I} />,
  i18n: <Languages size={I} />, notifications: <Bell size={I} />, auth: <KeyRound size={I} />, dashboard: <ChartColumn size={I} />,
  uploads: <Upload size={I} />, chat: <MessagesSquare size={I} />, maps: <MapPin size={I} />, offline: <WifiOff size={I} />,
  payments: <CreditCard size={I} />, subscriptions: <Repeat size={I} />, booking: <CalendarCheck size={I} />, search: <SlidersHorizontal size={I} />,
  cms: <SquarePen size={I} />, blog: <Newspaper size={I} />, admin: <LayoutDashboard size={I} />, api: <Plug size={I} />, ai: <Sparkles size={I} />,
}

/** Same order as INDUSTRIES in the catalog. */
export const INDUSTRY_ICON: ReactNode[] = [
  <Stethoscope key="0" size={16} />, <GraduationCap key="1" size={16} />, <UtensilsCrossed key="2" size={16} />, <Building2 key="3" size={16} />,
  <Shirt key="4" size={16} />, <Briefcase key="5" size={16} />, <Cpu key="6" size={16} />, <Music key="7" size={16} />, <HeartHandshake key="8" size={16} />,
]

export const CONTENT_ICON: Record<string, ReactNode> = { texts: <Type size={I} />, images: <Image size={I} />, video: <Video size={I} /> }
export const PRIORITY_ICON: Record<string, ReactNode> = { speed: <Zap size={I} />, quality: <Gem size={I} />, scope: <Layers size={I} /> }
export const PLATFORM_ICON: Record<string, ReactNode> = { ios: <Smartphone size={I} />, android: <Smartphone size={I} />, win: <Monitor size={I} />, mac: <Monitor size={I} />, linux: <Terminal size={I} /> }
export const CHANNEL_ICON: Record<string, ReactNode> = { email: <Mail size={I} />, whatsapp: <MessageCircle size={I} />, call: <Video size={I} /> }

/* ─── option drawings ─── */

const Q = () => (
  <g className="ov-q">
    <rect x="44" y="8" width="32" height="40" rx="4" className="dash" />
    <path d="M55 22 a5 5 0 1 1 7 4.6 c-1.4.7-2 1.6-2 3 v1.4" /><circle cx="60" cy="36" r="1.3" className="a" />
  </g>
)

const page = (x: number, y: number, h: number, k: string, accent = false) => (
  <g key={k} className="ov-pg">
    <rect x={x} y={y} width="16" height={h} rx="2" className={accent ? "o f" : "o"} />
    <line x1={x + 4} y1={y + 5} x2={x + 12} y2={y + 5} />
  </g>
)

function Scope({ id }: { id: string }) {
  // landing length
  if (id === "s1" || id === "s2" || id === "s3") {
    const n = id === "s1" ? 4 : id === "s2" ? 6 : 9
    return (
      <>
        <rect x="46" y="2" width="28" height="52" rx="3" className="o" />
        <g className="ov-scroll">{Array.from({ length: n }).map((_, k) => <rect key={k} x="50" y={6 + k * 9} width="20" height="6" rx="1" className={k === 0 ? "a" : k === n - 1 ? "f" : ""} />)}</g>
      </>
    )
  }
  // number of pages
  if (/^p[1-4]$/.test(id)) {
    const n = { p1: 3, p2: 6, p3: 10, p4: 15 }[id as "p1"]
    return <g className="ov-grow">{Array.from({ length: n }).map((_, k) => page(8 + (k % 5) * 22, 4 + Math.floor(k / 5) * 17, 14, String(k), k === 0))}</g>
  }
  // catalog density
  if (/^c[1-4]$/.test(id)) {
    const n = { c1: 6, c2: 18, c3: 40, c4: 72 }[id as "c1"]
    const cols = { c1: 6, c2: 9, c3: 14, c4: 18 }[id as "c1"]
    const gap = 104 / cols
    return <g className="ov-grow">{Array.from({ length: n }).map((_, k) => <rect key={k} x={8 + (k % cols) * gap} y={6 + Math.floor(k / cols) * gap} width={gap * 0.7} height={gap * 0.7} rx="1" className={k % 7 === 0 ? "a" : "f"} />)}</g>
  }
  // screens
  if (/^x[1-4]$/.test(id)) {
    const n = { x1: 2, x2: 4, x3: 7, x4: 10 }[id as "x1"]
    return <g className="ov-grow">{Array.from({ length: n }).map((_, k) => <rect key={k} x={10 + (k % 5) * 21} y={4 + Math.floor(k / 5) * 26} width="14" height="22" rx="3" className={k === 0 ? "o f" : "o"} />)}</g>
  }
  // roles
  if (/^r[1-3]$/.test(id)) {
    const n = { r1: 1, r2: 3, r3: 5 }[id as "r1"]
    return (
      <g className="ov-grow">
        {Array.from({ length: n }).map((_, k) => {
          const x = 60 - (n - 1) * 11 + k * 22
          return <g key={k}><circle cx={x} cy="20" r="6" className={k === 0 ? "a" : "o"} /><path d={`M${x - 10} 46 a10 10 0 0 1 20 0`} className="o" /></g>
        })}
      </g>
    )
  }
  // audience
  if (/^u[1-4]$/.test(id)) {
    const n = { u1: 4, u2: 12, u3: 30, u4: 60 }[id as "u1"]
    return <g className="ov-grow">{Array.from({ length: n }).map((_, k) => <circle key={k} cx={10 + ((k * 37) % 100)} cy={8 + ((k * 23) % 40)} r={n > 30 ? 1.6 : 2.4} className={k % 9 === 0 ? "a" : "f"} />)}</g>
  }
  return <Q />
}

const DRAW: Record<string, (id: string) => ReactNode> = {
  scope: (id) => <Scope id={id} />,
  brand: (id) => {
    if (id === "complete") return (<><circle cx="30" cy="28" r="14" className="a" /><text x="58" y="34" className="ov-t">Aa</text>{[0, 1, 2].map((k) => <rect key={k} x={82 + k * 10} y="20" width="8" height="16" rx="2" className={k === 0 ? "a" : "f"} />)}</>)
    if (id === "logo") return (<><circle cx="30" cy="28" r="14" className="a" /><text x="58" y="34" className="ov-t dim">Aa</text>{[0, 1, 2].map((k) => <rect key={k} x={82 + k * 10} y="20" width="8" height="16" rx="2" className="dash" />)}</>)
    if (id === "none") return (<><circle cx="30" cy="28" r="14" className="dash" /><g className="ov-pen"><path d="M70 40 l20 -20 l6 6 l-20 20 h-6z" className="o" /><path d="M86 18 l6 6" /></g><Sparkle x={100} y={12} /></>)
    return <Q />
  },
  design: (id) => {
    if (id === "template") return (<><rect x="20" y="6" width="80" height="44" rx="3" className="o" /><rect x="26" y="12" width="68" height="14" rx="1" className="f" />{[0, 1, 2].map((k) => <rect key={k} x={26 + k * 24} y="32" width="20" height="12" rx="1" className="f" />)}</>)
    if (id === "custom") return (<><rect x="20" y="6" width="80" height="44" rx="3" className="o" /><rect x="20" y="6" width="46" height="44" className="a" /><rect x="72" y="14" width="22" height="28" rx="1" className="f" /><line x1="26" y1="16" x2="52" y2="16" className="inv" /><line x1="26" y1="22" x2="44" y2="22" className="inv" /></>)
    if (id === "premium") return (<><rect x="20" y="6" width="80" height="44" rx="3" className="o" /><rect x="20" y="6" width="46" height="44" className="a ov-wipe" /><rect x="72" y="14" width="22" height="28" rx="1" className="f ov-float" /><g className="ov-trails"><line x1="6" y1="14" x2="16" y2="14" /><line x1="2" y1="24" x2="16" y2="24" /><line x1="8" y1="34" x2="16" y2="34" /></g><Sparkle x={104} y={10} /></>)
    return <Q />
  },
  status: (id) => {
    if (id === "new") return (<><rect x="40" y="6" width="40" height="44" rx="3" className="dash" /><path d="M60 20 v16 M52 28 h16" className="a-s" /></>)
    if (id === "redesign") return (<><rect x="14" y="10" width="34" height="36" rx="3" className="o dim" /><path d="M54 28 h12 m-5 -5 l5 5 -5 5" className="a-s ov-arrow" /><rect x="72" y="10" width="34" height="36" rx="3" className="o" /><rect x="72" y="10" width="34" height="14" className="a" /></>)
    return (<><rect x="12" y="12" width="30" height="32" rx="3" className="o dim" /><text x="17" y="32" className="ov-t xs dim">WIX</text><path d="M48 28 h24 m-6 -6 l6 6 -6 6" className="a-s ov-arrow" /><rect x="78" y="12" width="30" height="32" rx="3" className="o" /><rect x="78" y="12" width="30" height="10" className="a" /></>)
  },
  domain: (id) => {
    if (id === "unsure") return <Q />
    return (
      <>
        <rect x="8" y="18" width="104" height="20" rx="10" className="o" />
        <text x="22" y="32" className="ov-t sm">{id === "have" ? "tumarca.com" : "tumarca.???"}</text>
        {id === "have" ? <path d="M96 28 l4 4 8 -8" className="a-s" /> : <circle cx="100" cy="28" r="5" className="a ov-pulse" />}
      </>
    )
  },
  hosting: (id) => {
    if (id === "unsure") return <Q />
    return (
      <>
        {[0, 1, 2].map((k) => <g key={k}><rect x="34" y={6 + k * 15} width="52" height="12" rx="2" className="o" /><circle cx="78" cy={12 + k * 15} r="2" className="a ov-led" style={{ animationDelay: `${k * 0.3}s` }} /></g>)}
        {id === "need" && <g><rect x="92" y="18" width="20" height="20" className="a" /><text x="95" y="32" className="ov-t xs inv">DE</text></g>}
      </>
    )
  },
  maintenance: (id) => {
    if (id === "monthly") return (<><rect x="30" y="6" width="60" height="44" rx="3" className="o" /><line x1="30" y1="16" x2="90" y2="16" />{Array.from({ length: 8 }).map((_, k) => <circle key={k} cx={38 + (k % 4) * 14} cy={26 + Math.floor(k / 4) * 12} r="2.5" className={k % 4 === 0 ? "a" : "f"} />)}</>)
    if (id === "ondemand") return (<><path d="M48 40 l16 -16 a8 8 0 1 1 6 6 l-16 16z" className="o" /><circle cx="76" cy="20" r="3" className="a ov-pulse" /></>)
    if (id === "none") return (<><circle cx="42" cy="28" r="9" className="o" /><path d="M51 28 h34 v8 M77 28 v6" className="o" /><path d="M92 20 l8 8 -8 8" className="a-s ov-arrow" /></>)
    return <Q />
  },
  deadline: (id) => {
    const len = { asap: 18, "1m": 40, "3m": 76, flex: 100, date: 60 }[id] ?? 50
    return (
      <>
        <line x1="10" y1="34" x2="110" y2="34" className="dim" />
        <circle cx="10" cy="34" r="3" className="a" />
        <line x1="10" y1="34" x2={10 + len} y2="34" className={`a-s ov-bar ${id === "flex" ? "dash-s" : ""}`} />
        {id === "date" ? <g><rect x={10 + len - 8} y="8" width="16" height="16" rx="2" className="o" /><line x1={10 + len - 8} y1="13" x2={10 + len + 8} y2="13" /><circle cx={10 + len} cy="34" r="3" className="a" /></g>
          : id !== "flex" && <circle cx={10 + len} cy="34" r="3.5" className="a ov-pulse" />}
        {id === "asap" && <path d="M40 14 l-6 8 h6 l-4 8" className="a-s" />}
      </>
    )
  },
  rollout: (id) => {
    if (id === "all") return <rect x="30" y="10" width="60" height="38" rx="3" className="a ov-pop" />
    if (id === "phases") return (<>{[0, 1, 2].map((k) => <rect key={k} x={18 + k * 30} y={34 - k * 12} width="26" height={14 + k * 12} rx="2" className={`${k === 0 ? "a" : "f"} ov-step`} style={{ transitionDelay: `${k * 0.08}s` }} />)}</>)
    return <Q />
  },
}

function Sparkle({ x, y }: { x: number; y: number }) {
  return <path className="a ov-spark" d={`M${x} ${y - 6} l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z`} />
}

/** Drawing for an option card, or null if the group has none. */
export function optViz(group: string): ((id: string) => ReactNode) | undefined {
  const d = DRAW[group]
  if (!d) return undefined
  return (id: string) => (
    <svg className={`ov ov-${group} ov-${group}-${id}`} viewBox="0 0 120 56" aria-hidden>{d(id)}</svg>
  )
}
