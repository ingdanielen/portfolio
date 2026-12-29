"use client"

import { useRef, useState } from "react"
import emailjs from "@emailjs/browser"
import { ArrowUpRight, Copy, Check, Github, Instagram, Linkedin } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useSettings } from "@/components/settings-provider"
import { contactContent } from "@/constants"
import { availabilityLabel, waNumber } from "@/lib/settings"
import { contactHtml } from "@/lib/quote/email"
import { gsap, useGSAP, prefersReduced } from "@/lib/motion"
import { VelocityTrack } from "@/components/marquee"

// Configuración de EmailJS
const EMAILJS_SERVICE_ID = 'service_d3cyncg'
const EMAILJS_TEMPLATE_ID = 'template_sgww83i'
const EMAILJS_PUBLIC_KEY = 'NDMLroegWmMJC49G-'

type Field = "name" | "email" | "subject" | "message"

export function Contact() {
  const { language } = useLanguage()
  const currentContent = contactContent[language as keyof typeof contactContent]
  const site = useSettings()
  const root = useRef<HTMLElement>(null)
  const social = [
    { name: "LinkedIn", url: site.linkedin, Icon: Linkedin },
    { name: "GitHub", url: site.github, Icon: Github },
    { name: "Instagram", url: site.instagram, Icon: Instagram },
  ].filter((x) => x.url)

  const [formState, setFormState] = useState({ name: "", email: "", subject: "", message: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [copied, setCopied] = useState(false)

  const validateField = (name: string, value: string) => {
    if (!value.trim()) return currentContent.form.errors.required
    if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return currentContent.form.errors.email
    return ""
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormState(prev => ({ ...prev, [name]: value }))
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: "" }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setFieldErrors({})

    const errors: Record<string, string> = {}
    let hasErrors = false
    Object.entries(formState).forEach(([name, value]) => {
      const err = validateField(name, value)
      if (err) { errors[name] = err; hasErrors = true }
    })
    if (hasErrors) { setFieldErrors(errors); return }

    setIsSubmitting(true)
    try {
      const templateParams = {
        name: formState.name,
        email: formState.email,
        subject: formState.subject,
        message: "",
        message_plain: formState.message,
        kind: language === "es" ? "Nuevo mensaje" : "New message",
        content_html: contactHtml(formState.message),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
      }
      const result = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_PUBLIC_KEY)
      if (result.status === 200) {
        setIsSubmitting(false)
        setIsSubmitted(true)
        setFormState({ name: "", email: "", subject: "", message: "" })
        setTimeout(() => setIsSubmitted(false), 5000)
      } else {
        throw new Error('Error en el envío del correo')
      }
    } catch (err) {
      console.error('Error sending email:', err)
      setError(language === 'es'
        ? 'Error al enviar el mensaje. Por favor, intenta de nuevo.'
        : 'Error sending message. Please try again.')
      setIsSubmitting(false)
    }
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${site.email}`
    }
  }

  useGSAP(() => {
    if (prefersReduced()) return
    gsap.fromTo(root.current!.querySelector(".ct-big-wrap"), { yPercent: 40, opacity: 0.2 }, {
      yPercent: 0, opacity: 1, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 30%", scrub: true },
    })
  }, { scope: root })

  const big = language === "es" ? ["¿Hablamos?", "Construyamos algo"] : ["Let's talk", "Let's build something"]
  const fields: { k: Field; full?: boolean; type?: string }[] = [
    { k: "name" }, { k: "email", type: "email" }, { k: "subject", full: true }, { k: "message", full: true },
  ]

  return (
    <section id="contact" className="ct sec" ref={root} style={{ paddingLeft: 0, paddingRight: 0 }}>
      <h2 className="sr-only">{currentContent.title} — {language === "es" ? "Trabajemos juntos" : "Let's work together"}</h2>
      <div className="wrap"><span className="lbl" data-rv="left">06 — {currentContent.title}</span></div>
      <div className="ct-big-wrap ct-big" aria-hidden="true">
        <VelocityTrack key={language} items={big} dir={1} speed={1.2} filledEvery={2} />
      </div>

      <div className="ct-grid">
        <div className="ct-info">
          {/* the written copy says "I'm available": when the panel says otherwise, that wins */}
          <p data-rv="up">{site.availability === "closed" ? (language === "es" ? `¿Tienes un proyecto en mente? ${availabilityLabel(site, "es")}. Escríbeme y te aviso cuando abra cupos.` : `Have a project in mind? ${availabilityLabel(site, "en")}. Write to me and I'll let you know when I open spots.`) : currentContent.description}</p>
          <a className="ct-brief" href={`/cotizar${language === "en" ? "?lang=en" : ""}`} data-rv="up">
            <span>{language === "es" ? "¿Prefieres un brief guiado? Cotiza en 5 minutos" : "Prefer a guided brief? Get a quote in 5 minutes"}</span>
            <ArrowUpRight size={16} />
          </a>
          <div className="ct-list" data-rv="up">
            <div className="ct-li">
              <span className="k mono">Email</span>
              <button className="v" onClick={copyEmail} data-cursor={copied ? "OK" : language === "es" ? "COPIAR" : "COPY"}>
                {site.email} {copied ? <Check size={16} style={{ display: "inline", color: "#22B35E" }} /> : <Copy size={14} style={{ display: "inline", opacity: 0.5 }} />}
              </button>
            </div>
            {site.location && (
              <div className="ct-li">
                <span className="k mono">{language === "es" ? "Ubicación" : "Location"}</span>
                <span className="v">{site.location}</span>
              </div>
            )}
            {site.whatsapp && (
              <div className="ct-li">
                <span className="k mono">WhatsApp</span>
                <a className="v" href={`https://wa.me/${waNumber(site.whatsapp)}`} target="_blank" rel="noopener noreferrer">{site.whatsapp}</a>
              </div>
            )}
            {site.phone && (
              <div className="ct-li">
                <span className="k mono">{language === "es" ? "Teléfono" : "Phone"}</span>
                <a className="v" href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a>
              </div>
            )}
          </div>
          <div className="ct-soc" data-rv="up">
            {social.map(({ name, url, Icon }) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon size={20} /></a>
            ))}
          </div>
        </div>

        <form className="ct-form" onSubmit={handleSubmit} noValidate data-rv="up">
          {fields.map(({ k, full, type }) => (
            <div className={`fld ${full ? "full" : ""}`} key={k}>
              {k === "message"
                ? <textarea id={k} name={k} value={formState[k]} onChange={handleChange} placeholder=" " rows={5} aria-invalid={!!fieldErrors[k]} />
                : <input id={k} name={k} type={type ?? "text"} value={formState[k]} onChange={handleChange} placeholder=" " autoComplete={k === "subject" ? "off" : k} aria-invalid={!!fieldErrors[k]} />}
              <label htmlFor={k}>{currentContent.form[k]}</label>
              <span className="ln" />
              {fieldErrors[k] && <span className="err">{fieldErrors[k]}</span>}
            </div>
          ))}
          <div className="ct-send">
            <button type="submit" className="btn btn-acc" disabled={isSubmitting} data-cursor={language === "es" ? "ENVIAR" : "SEND"}>
              {isSubmitting ? currentContent.form.sending : currentContent.form.send}
              <ArrowUpRight size={18} className="arr" />
            </button>
            {isSubmitted && <span className="ct-msg ok" role="status">{currentContent.form.success}</span>}
            {error && <span className="ct-msg bad" role="alert">{error}</span>}
          </div>
        </form>
      </div>
    </section>
  )
}
