"use client";

import Image from "next/image";
import { useState } from "react";
import { Download, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/brand";
import { site, type CvInfo } from "@/lib/site";
import { AbidjanTime } from "./abidjan-clock";
import { SecPill } from "./section-head";

/** International number without "+" or spaces, the form wa.me expects. */
const waNumber = site.phone.href.replace(/\D/g, "");

const channels = [
  { label: "E-mail", value: site.email, href: `mailto:${site.email}`, Icon: Mail },
  { label: "Téléphone", value: site.phone.display, href: site.phone.href, Icon: Phone },
  { label: "WhatsApp", value: site.phone.display, href: `https://wa.me/${waNumber}`, Icon: MessageCircle, external: true, wa: true },
  { label: "GitHub", value: "Dépôts publics", href: site.links.github, Icon: GithubIcon, external: true },
  { label: "LinkedIn", value: "Profil", href: site.links.linkedin, Icon: LinkedinIcon, external: true },
];

type FieldId = "name" | "email" | "subject" | "message";

/**
 * Contact: a short form that opens the visitor's mail app or WhatsApp with
 * the message filled in (nothing is sent to a server, so no data is stored),
 * beside a profile card and the direct channels.
 */
export function Contact({ cv }: { cv: CvInfo }) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  /** Validates the form; returns its values, or null after focusing the first error. */
  const read = (form: HTMLFormElement) => {
    const f = new FormData(form);
    const v = (k: FieldId) => String(f.get(k) ?? "").trim();
    const values = { name: v("name"), email: v("email"), subject: v("subject"), message: v("message") };
    const next: Record<string, string> = {};
    if (!values.name) next.name = "Indiquez votre nom.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = "Indiquez une adresse e-mail valide.";
    if (values.message.length < 10) next.message = "Écrivez au moins dix caractères.";
    setErrors(next);
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return null;
    }
    return values;
  };

  const onSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const x = read(e.currentTarget);
    if (!x) return;
    const subject = encodeURIComponent(`${x.subject || "Contact depuis le portfolio"} : ${x.name}`);
    const body = encodeURIComponent(`${x.message}\n\n${x.name}\n${x.email}`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  };

  const onWhatsApp = (e: React.MouseEvent<HTMLButtonElement>) => {
    const form = e.currentTarget.form;
    const x = form && read(form);
    if (!x) return;
    const text = `${x.subject ? `${x.subject}\n\n` : ""}${x.message}\n\n${x.name}, ${x.email}`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const field = (id: FieldId, label: string, type = "text") => (
    <div className="c-field">
      <label htmlFor={`c-${id}`}>{label}</label>
      {id === "message" ? (
        <textarea
          id={`c-${id}`}
          name={id}
          rows={5}
          aria-invalid={!!errors[id] || undefined}
          aria-describedby={errors[id] ? `c-${id}-err` : undefined}
        />
      ) : (
        <input
          id={`c-${id}`}
          name={id}
          type={type}
          autoComplete={id === "email" ? "email" : id === "name" ? "name" : "off"}
          aria-invalid={!!errors[id] || undefined}
          aria-describedby={errors[id] ? `c-${id}-err` : undefined}
        />
      )}
      {errors[id] ? (
        <p id={`c-${id}-err`} className="c-error">
          {errors[id]}
        </p>
      ) : null}
    </div>
  );

  return (
    <section id="contact" className="g-section" aria-labelledby="contact-title">
      <div className="g-container contact-grid">
        <div className="contact-intro">
          <SecPill n="06">Contact</SecPill>
          <h2 id="contact-title" className="h-section" data-reveal="">
            Vous avez un projet <span className="grad-text">ou une opportunité ?</span>
          </h2>
          <p className="lead" data-reveal="">
            {site.availability.sentence}
          </p>

          <div className="glass c-profile" data-reveal="">
            <span className="c-avatar">
              <Image src="/images/asaph-photo.webp" alt="" fill sizes="56px" className="object-cover object-top" />
            </span>
            <span>
              <strong>{site.name}</strong>
              <span className="c-online">
                <span className="live-dot" aria-hidden />
                Disponible
              </span>
              <span>
                {site.city}, il est <AbidjanTime />
              </span>
            </span>
          </div>

          <a href={cv.href} download={cv.downloadName} className="btn btn-outline" data-reveal="">
            <Download size={17} aria-hidden />
            {cv.label}
          </a>

          <ul className="contact-channels">
            {channels.map(({ label, value, href, Icon, external, wa }) => (
              <li key={label} data-reveal="">
                <a
                  href={href}
                  className="glass contact-channel"
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  <span className="contact-icon" data-wa={wa || undefined}>
                    <Icon size={18} aria-hidden />
                  </span>
                  <span>
                    <strong>{label}</strong>
                    <span>{value}</span>
                  </span>
                  {external ? <span className="sr-only"> (nouvel onglet)</span> : null}
                </a>
              </li>
            ))}
            <li data-reveal="">
              <div className="glass contact-channel">
                <span className="contact-icon">
                  <MapPin size={18} aria-hidden />
                </span>
                <span>
                  <strong>Localisation</strong>
                  <span>{site.location}</span>
                </span>
              </div>
            </li>
          </ul>
        </div>

        <form className="glass contact-form" noValidate onSubmit={onSubmit} data-reveal="">
          {field("name", "Nom")}
          {field("email", "E-mail", "email")}
          {field("subject", "Sujet")}
          {field("message", "Message")}
          <div className="c-actions">
            <button type="submit" className="btn btn-primary">
              <Send size={17} aria-hidden />
              Préparer l&apos;e-mail
            </button>
            <button type="button" className="btn btn-outline c-wa" onClick={onWhatsApp}>
              <MessageCircle size={17} aria-hidden />
              Envoyer sur WhatsApp
              <span className="sr-only"> (nouvel onglet)</span>
            </button>
          </div>
          <p className="c-note">Les boutons ouvrent votre messagerie ou WhatsApp, rien n&apos;est envoyé depuis ce site.</p>
        </form>
      </div>
    </section>
  );
}
