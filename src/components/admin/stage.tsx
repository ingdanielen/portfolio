import type { CSSProperties, ReactNode } from "react"

/* Width of each capital of the condensed display, in em: lets a headline fill its space whatever it says. */
const EM: Record<string, number> = { " ": .13, I: .18, J: .25, "1": .22, E: .3, F: .29, L: .31, T: .35, Z: .33, "7": .34, M: .61, W: .65, N: .46, X: .44, "-": .19, ".": .15, ",": .15, "&": .56 }
const ems = (t: string) => [...t.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")].reduce((n, c) => n + (EM[c] ?? .415), 0)
const style = (vars: Record<string, number>) => Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v.toFixed(2)])) as CSSProperties

/** Two lines, the second one cobalt. With `wide` they share a single line when the screen has room. */
export function Headline({ lines: [a, b], wide }: { lines: [string, string]; wide?: boolean }) {
  const [x, y] = [ems(a), ems(b)]
  return (
    <h1 className={`pn-big disp ${wide ? "wide" : ""}`} style={style({ "--w": wide ? x + y + .16 : Math.max(x, y), "--wm": Math.max(x, y) })} aria-label={`${a} ${b}`}>
      <span className="lm"><span>{a}</span></span>
      <span className="lm"><span className="acc">{b}</span></span>
    </h1>
  )
}

export const gateSize = ([a, b]: [string, string]) => style({ "--a": ems(a), "--b": ems(b) })

/** A quote's opening scene: what it is on one side, who to answer on the other. */
export const Stage = ({ lines, children, side }: { lines: [string, string]; children?: ReactNode; side: ReactNode }) => (
  <section className="pn-stage grid-bg"><div className="pn-stage-l"><Headline lines={lines} />{children}</div>{side}</section>
)
