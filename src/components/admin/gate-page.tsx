import type { ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"
import { gateSize } from "./stage"

/** Everything shown before signing in shares this frame: the portfolio's own opening scene, with the form in it. */
export const GatePage = ({ title: [a, b], lead, children }: { title: [string, string]; lead: ReactNode; children?: ReactNode }) => (
  <main className="ad-gate grid-bg">
    <header>
      <a href="/" className="hd-logo"><span className="hd-mark">DE</span><span className="hd-name">Daniel Ricardo<small>Panel</small></span></a>
      <a href="/" className="ad-gate-back mono">Volver al portafolio<ArrowUpRight size={14} /></a>
    </header>
    <h1 className="disp" style={gateSize([a, b])} aria-label={`${a} ${b}`}>
      <span className="g1"><span>{a}</span></span>
      <span className="g2"><span>{b}</span></span>
    </h1>
    <div className="ad-gate-block" aria-hidden="true" />
    <img className="ad-gate-photo" src="/opt/me-no-bg3.webp" srcSet="/opt/me-no-bg3-sm.webp 820w, /opt/me-no-bg3.webp 1800w" sizes="(max-width: 900px) 1px, 45vw" alt="" width={1002} height={1432} />
    <div className="ad-gate-in"><div className="ad-gate-lead">{lead}</div>{children}</div>
  </main>
)

export const NoStorage = () => (
  <GatePage title={["Falta", "un paso"]} lead={<p>El panel está listo, pero el proyecto aún no tiene dónde guardar. Se conecta una sola vez en Vercel y es gratis.</p>}>
    <ol className="ad-steps">
      <li>Abre el proyecto en Vercel y entra en <b>Storage</b>.</li>
      <li>Elige <b>Create Storage</b>, luego <b>Blob</b>, y marca el acceso <b>Private</b>.</li>
      <li>Conéctalo a este proyecto y vuelve a publicar (<b>Redeploy</b>).</li>
    </ol>
  </GatePage>
)
