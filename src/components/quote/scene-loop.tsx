"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { gsap, prefersReduced } from "@/lib/motion"
import type { ExplainerId, Lang } from "@/lib/quote/types"
import { SCENES } from "./explainers"

const W = 640
const H = 360

/**
 * One chapter of a scene, looping like a muted video tile.
 * Paused tiles hold a representative "poster" frame so the grid
 * stays readable without six animations fighting for attention.
 */
export function SceneLoop({ id, chapter, lang, playing }: { id: ExplainerId; chapter: number; lang: Lang; playing: boolean }) {
  const scene = SCENES[id]
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const loop = useRef<gsap.core.Tween | null>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const [scale, setScale] = useState(0.4)

  const c = scene.chapters?.[chapter]
  const next = scene.chapters?.[chapter + 1]
  const start = (c?.t ?? 0) + 0.05
  const end = (next?.t ?? scene.duration) - 0.4
  const poster = Math.min(end, start + (end - start) * 0.72)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const ctx = gsap.context(() => {
      const t = gsap.timeline({ paused: true })
      scene.build(t, gsap.utils.selector(el))
      tl.current = t
      t.seek(poster, true)
      loop.current = t.tweenFromTo(start, end, { repeat: -1, repeatDelay: 0.5, ease: "none", paused: true })
    }, el)
    return () => { ctx.revert(); loop.current = null; tl.current = null }
  }, [scene, lang, start, end, poster])

  useEffect(() => {
    const lp = loop.current
    if (!lp) return
    if (playing && !prefersReduced()) lp.restart()
    else { lp.pause(); tl.current?.seek(poster, true) }
  }, [playing, start, poster, lang])

  return (
    <div className="sl" ref={box} style={{ aspectRatio: `${W} / ${H}` }} aria-hidden>
      <div className="xs grid-bg" ref={stage} style={{ width: W, height: H, transform: `scale(${scale})` }}>
        {scene.render(lang)}
      </div>
    </div>
  )
}
