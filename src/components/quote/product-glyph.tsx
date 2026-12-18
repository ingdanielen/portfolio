import type { ProductType } from "@/lib/quote/types"

/**
 * Line-art previews of each product type. On hover (CSS, `.pg` parent)
 * each one hints at its own behaviour: the landing scrolls to its CTA,
 * the site switches page, the store fills the cart, the app's bars grow,
 * the phone receives a push, the desktop window opens.
 */
export function ProductGlyph({ type }: { type: ProductType | "unsure" }) {
  return (
    <svg className={`pg pg-${type}`} viewBox="0 0 120 80" aria-hidden>
      {type === "landing" && (
        <>
          <rect x="34" y="4" width="52" height="72" rx="3" className="o" />
          <g className="pg-scroll">
            <rect x="40" y="10" width="40" height="18" rx="2" className="f" />
            <line x1="40" y1="34" x2="74" y2="34" /><line x1="40" y1="40" x2="66" y2="40" />
            <rect x="40" y="48" width="12" height="10" rx="1" /><rect x="54" y="48" width="12" height="10" rx="1" /><rect x="68" y="48" width="12" height="10" rx="1" />
            <rect x="46" y="66" width="28" height="7" rx="2" className="a" />
          </g>
        </>
      )}
      {type === "website" && (
        <>
          <rect x="14" y="8" width="92" height="64" rx="3" className="o" />
          <line x1="14" y1="20" x2="106" y2="20" />
          <circle cx="22" cy="14" r="2" className="a" />
          <line x1="58" y1="14" x2="66" y2="14" /><line x1="72" y1="14" x2="80" y2="14" /><line x1="86" y1="14" x2="98" y2="14" />
          <rect className="pg-page p1" x="22" y="28" width="76" height="36" rx="2" />
          <g className="pg-page p2"><rect x="22" y="28" width="30" height="36" rx="2" className="f" /><line x1="58" y1="34" x2="94" y2="34" /><line x1="58" y1="42" x2="88" y2="42" /><line x1="58" y1="50" x2="92" y2="50" /></g>
        </>
      )}
      {type === "ecommerce" && (
        <>
          <rect x="14" y="8" width="92" height="64" rx="3" className="o" />
          {[0, 1, 2].map((k) => <rect key={k} x={22 + k * 26} y="22" width="20" height="20" rx="2" className={k === 1 ? "f" : ""} />)}
          {[0, 1, 2].map((k) => <line key={k} x1={22 + k * 26} y1="48" x2={36 + k * 26} y2="48" />)}
          <g className="pg-cart"><path d="M84 56 h4 l3 9 h10 l2-7 h-13" /><circle cx="92" cy="68" r="1.5" /><circle cx="100" cy="68" r="1.5" /></g>
          <circle className="pg-badge a" cx="103" cy="55" r="3.5" />
        </>
      )}
      {type === "webapp" && (
        <>
          <rect x="14" y="8" width="92" height="64" rx="3" className="o" />
          <rect x="14" y="8" width="20" height="64" className="f soft" />
          <line x1="19" y1="18" x2="29" y2="18" className="a" /><line x1="19" y1="26" x2="29" y2="26" /><line x1="19" y1="34" x2="29" y2="34" />
          {[0, 1, 2, 3, 4].map((k) => <rect key={k} className={`pg-bar b${k}`} x={42 + k * 12} y={34} width="7" height="30" />)}
        </>
      )}
      {type === "mobile" && (
        <>
          <rect x="44" y="4" width="32" height="72" rx="6" className="o" />
          <line x1="56" y1="9" x2="64" y2="9" />
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={49 + (k % 3) * 8} y={22 + Math.floor(k / 3) * 9} width="6" height="6" rx="1.5" />)}
          <rect className="pg-push a" x="48" y="14" width="24" height="8" rx="2" />
          <rect x="49" y="46" width="22" height="20" rx="2" className="f" />
        </>
      )}
      {type === "desktop" && (
        <>
          <rect x="16" y="6" width="88" height="56" rx="3" className="o" />
          <line x1="60" y1="62" x2="60" y2="72" /><line x1="44" y1="74" x2="76" y2="74" />
          <g className="pg-win">
            <rect x="26" y="14" width="52" height="36" rx="2" className="f" />
            <circle cx="30" cy="18" r="1.2" className="a" /><circle cx="34" cy="18" r="1.2" /><circle cx="38" cy="18" r="1.2" />
          </g>
          <rect x="84" y="14" width="12" height="36" rx="2" />
        </>
      )}
      {type === "unsure" && (
        <>
          <circle cx="60" cy="40" r="26" className="o" />
          <path className="pg-q" d="M52 34 a8 8 0 1 1 11 7.4 c-2 1-3 2.4-3 4.6 v2" />
          <circle cx="60" cy="54" r="1.8" className="a" />
        </>
      )}
    </svg>
  )
}
