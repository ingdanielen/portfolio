"use client"

import { useEffect, useRef, useState } from "react"
import {
  siJavascript, siBootstrap, siTypescript, siReact, siNextdotjs, siHtml5, siCss, siTailwindcss, siRedux,
  siNodedotjs, siPython, siFigma, siCanva, siGithub, siWordpress, siJira, siNotion, siScrumalliance,
} from "simple-icons"
import { useLanguage } from "@/components/language-provider"
import { skillsContent } from "@/constants"
import { gsap, useGSAP, ScrollTrigger, getLenis, prefersReduced } from "@/lib/motion"
import { VelocityTrack } from "@/components/marquee"

type Skill = { name: string; level: string; color: string; description: string }
type Icon = { path: string }

const ICONS: Record<string, Icon> = {
  JavaScript: siJavascript, Bootstrap: siBootstrap, TypeScript: siTypescript, React: siReact, "Next.js": siNextdotjs,
  HTML5: siHtml5, CSS3: siCss, "Tailwind CSS": siTailwindcss, Redux: siRedux, "Node.js": siNodedotjs, Python: siPython,
  Figma: siFigma, Canva: siCanva, "Git & GitHub": siGithub, WordPress: siWordpress, Jira: siJira, Notion: siNotion,
  "Scrum/Kanban": siScrumalliance,
}
const LETTERS: Record<string, string> = {
  "Adobe Photoshop": "Ps", "Adobe Premiere": "Pr", "Adobe After Effects": "Ae", CapCut: "Cc", "UI/UX Design": "Ux", "Diseño UI/UX": "Ux",
  "API Development": "{ }", "Desarrollo de APIs": "{ }", "VS Code": "</>",
}

const levelOf = (l: string) => {
  const adv = /avanz|advanc/i.test(l), mid = /interm/i.test(l)
  return adv && mid ? 3 : adv ? 4 : mid ? 2 : 2
}
/** Brand colors too dark for the ink background get lifted to the foreground color. */
const tone = (hex: string) => {
  const h = hex.replace("#", "")
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.32 ? "var(--inv-fg)" : hex
}

function SkillTile({ s }: { s: Skill }) {
  const ic = ICONS[s.name]
  const lv = levelOf(s.level)
  return (
    <div className="sk-item" style={{ ["--c" as string]: tone(s.color) }}>
      <span className="lv" aria-label={s.level}>{[0, 1, 2, 3].map((k) => <i key={k} className={k < lv ? "f" : ""} />)}</span>
      <span className="ic">
        {ic ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ic.path} /></svg> : <span className="lt">{LETTERS[s.name] ?? s.name.slice(0, 2)}</span>}
      </span>
      <div>
        <b>{s.name}</b>
        <small>{s.level} · {s.description}</small>
      </div>
    </div>
  )
}

export function Skills() {
  const { language } = useLanguage()
  const c = skillsContent[language]
  const cats = c.categories
  const skills = c.skills as Record<string, Skill[]>
  const root = useRef<HTMLElement>(null)
  const big = useRef<HTMLDivElement>(null)
  const st = useRef<ScrollTrigger | null>(null)
  const [cur, setCur] = useState(0)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    // Pinned stage on every screen: the categories change as you scroll through it
    mm.add({ desktop: "(min-width: 1101px)", mobile: "(max-width: 1100px)" }, (ctx) => {
      st.current = ScrollTrigger.create({
        trigger: root.current!.querySelector(".sk-pin"), pin: true, start: "top top", end: ctx.conditions?.mobile ? "+=180%" : "+=220%", anticipatePin: 1,
        onUpdate: (s) => setCur(Math.min(cats.length - 1, Math.floor(s.progress * cats.length))),
      })
      return () => { st.current = null }
    })
  }, { scope: root })

  // Step change: roll the counter, cascade the tiles in
  useEffect(() => {
    if (big.current) gsap.to(big.current, { yPercent: (-100 / cats.length) * cur, duration: 0.9, ease: "expo.inOut" })
    if (prefersReduced()) return
    const tiles = root.current?.querySelectorAll(".sk-panel.on .sk-item")
    if (tiles?.length) gsap.fromTo(tiles, { y: 40, opacity: 0, rotateX: -30 }, { y: 0, opacity: 1, rotateX: 0, duration: 0.8, ease: "expo.out", stagger: 0.035, overwrite: true })
  }, [cur, cats.length, language])

  const jump = (i: number) => {
    const s = st.current
    if (!s) return setCur(i)
    const y = s.start + ((i + 0.5) / cats.length) * (s.end - s.start)
    const l = getLenis()
    if (l) l.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: "smooth" })
  }

  const all = Object.values(skills).flat().map((s) => s.name)

  return (
    <section id="skills" className="sk" ref={root}>
      <div className="sk-pin">
        <div className="sk-left">
          <span className="lbl">04 — Stack</span>
          <h2 className="sec-title disp" style={{ marginTop: 20, fontSize: "clamp(56px, 7.5vw, 130px)" }}>
            {c.title.split(" ").map((w, i) => <span key={i} className={i === 1 ? "acc" : ""}>{w}<br /></span>)}
          </h2>
          <div className="sk-left-pin">
            <div className="sk-big" aria-hidden="true">
              <div className="sk-big-in" ref={big}>{cats.map((_, i) => <div key={i} className="disp">{String(i + 1).padStart(2, "0")}</div>)}</div>
            </div>
            <div className="sk-cats">
              {cats.map((k, i) => (
                <button key={k.key} className={`sk-cat ${cur === i ? "on" : ""}`} onClick={() => jump(i)}>
                  <b>{k.name}</b><span className="mono">{skills[k.key]?.length ?? 0}</span>
                </button>
              ))}
            </div>
            <p className="sk-desc">{cats[cur]?.description}</p>
          </div>
        </div>

        <div className="sk-right" style={{ perspective: 1200 }}>
          {cats.map((k, i) => (
            <div key={k.key} className={`sk-panel ${cur === i ? "on" : ""}`}>
              <h4 className="lbl">{String(i + 1).padStart(2, "0")} — {k.name}</h4>
              <div className="sk-grid">{(skills[k.key] ?? []).map((s) => <SkillTile key={s.name} s={s} />)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="sk-mq" aria-hidden="true">
        <VelocityTrack key={language} items={all} dir={-1} speed={0.8} />
      </div>
    </section>
  )
}
