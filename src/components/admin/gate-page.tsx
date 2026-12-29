import type { ReactNode } from "react"

/** Everything shown before signing in shares this frame. */
export const GatePage = ({ title, lead, children }: { title: ReactNode; lead: ReactNode; children?: ReactNode }) => (
  <main className="ad-gate grid-bg">
    <a href="/" className="ad-brand"><span className="hd-mark">DE</span><span><b>Daniel Escorcia</b><small>Volver al portafolio</small></span></a>
    <div className="ad-gate-in">
      <h1 className="disp">{title}</h1>
      <div className="ad-gate-r"><div className="ad-gate-lead">{lead}</div>{children}</div>
    </div>
  </main>
)

export const NoStorage = () => (
  <GatePage title={<>Falta<br /><span className="acc">un paso</span></>} lead={<p>El panel está listo, pero el proyecto aún no tiene dónde guardar. Se conecta una sola vez en Vercel y es gratis.</p>}>
    <ol className="ad-steps">
      <li>Abre el proyecto en Vercel y entra en <b>Storage</b>.</li>
      <li>Elige <b>Create Storage</b>, luego <b>Blob</b>, y marca el acceso <b>Private</b>.</li>
      <li>Conéctalo a este proyecto y vuelve a publicar (<b>Redeploy</b>).</li>
    </ol>
  </GatePage>
)
