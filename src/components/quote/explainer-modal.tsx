"use client"

import * as Dialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import type { ExplainerId, Lang } from "@/lib/quote/types"
import { ExplainerPlayer } from "./explainer-player"
import { SCENES } from "./explainers"

interface Props {
  id: ExplainerId | null
  lang: Lang
  onClose: () => void
  /** When set, the clip ends with a decision instead of a plain "got it". */
  decision?: { selected: boolean; onChange: (v: boolean) => void } | null
}

export function ExplainerModal({ id, lang, onClose, decision }: Props) {
  const T = (es: string, en: string) => (lang === "es" ? es : en)
  const scene = id ? SCENES[id] : null

  return (
    <Dialog.Root open={!!id} onOpenChange={(o) => { if (!o) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="xm-ov" />
        <Dialog.Content className="xm" aria-describedby={undefined}>
          {scene && id && (
            <>
              <div className="xm-head">
                <span className="lbl">{T("Explicación en video", "Video explainer")} · {Math.round(scene.duration)}s</span>
                <Dialog.Close className="xm-x" aria-label={T("Cerrar", "Close")}><X size={16} /></Dialog.Close>
              </div>
              <Dialog.Title className="xm-title disp">{scene.title[lang]}</Dialog.Title>
              <ExplainerPlayer id={id} lang={lang} />
              <div className="xm-foot">
                {decision ? (
                  <>
                    <span className="xm-q">{T("¿Lo necesitas en tu proyecto?", "Do you need it in your project?")}</span>
                    <div className="xm-acts">
                      <button type="button" className={`btn ${decision.selected ? "btn-acc" : ""}`} onClick={() => { decision.onChange(true); onClose() }}>
                        {T("Sí, lo necesito", "Yes, I need it")}
                      </button>
                      <button type="button" className="btn" onClick={() => { decision.onChange(false); onClose() }}>
                        {T("No por ahora", "Not for now")}
                      </button>
                    </div>
                  </>
                ) : (
                  <button type="button" className="btn btn-acc" onClick={onClose}>{T("Entendido", "Got it")}</button>
                )}
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
