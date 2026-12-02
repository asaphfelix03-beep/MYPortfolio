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
const waHref = `https://wa.me/${waNumber}`;

const cards = [
  { label: "Email", value: site.email, href: `mailto:${site.email}`, Icon: Mail },
  { label: "Téléphone", value: site.phone.display, href: site.phone.href, Icon: Phone },
];

const socials = [
  { label: "GitHub", href: site.links.github, Icon: GithubIcon },
  { label: "LinkedIn", href: site.links.linkedin, Icon: LinkedinIcon },
  { label: "WhatsApp", href: waHref, Icon: MessageCircle, wa: true },
];

type FieldId = "name" | "email" | "subject" | "message";

/**
 * Contact: a short form that opens the visitor's mail app or WhatsApp with
 * the message filled in (nothing is sent to a server, so no data is stored),
 * beside the direct channels: WhatsApp first, then e-mail, phone, place and
 * the social profiles.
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
    window.open(`${waHref}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const field = (id: FieldId, label: string, type = "text") => (
    <div className="c-field" data-wide={id === "subject" || id === "message" || undefined}>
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
      <div className="g-container">
        <div className="g-head g-head-center">
          <SecPill n="06" jp="連絡">
            Contact
          </SecPill>
          <h2 id="contact-title" className="h-section" data-reveal="">
            Me Contacter
          </h2>
          <p className="c-avail" data-reveal="">
            <span className="live-dot" aria-hidden />
            {site.availability.sentence}
          </p>
        </div>

        <div className="contact-grid">
          <form className="glass contact-form" noValidate onSubmit={onSubmit} data-reveal="">
            <div className="c-form-head">
              <span className="c-avatar">
                <Image src="/images/asaph-photo.webp" alt="" fill sizes="48px" className="object-cover object-top" />
              </span>
              <div>
                <h3>Vous avez un projet ou une opportunité ? N&apos;hésitez pas à me contacter !</h3>
                <p>Écrivez votre message, puis choisissez comment l&apos;envoyer.</p>
              </div>
            </div>
            <div className="c-fields">
              {field("name", "Nom complet")}
              {field("email", "Email", "email")}
              {field("subject", "Sujet")}
              {field("message", "Votre message")}
            </div>
            <div className="c-actions">
              <button type="submit" className="btn btn-primary">
                <Send size={17} aria-hidden />
                Envoyer par email
              </button>
              <button type="button" className="btn btn-outline c-wa" onClick={onWhatsApp}>
                <MessageCircle size={17} aria-hidden />
                Envoyer sur WhatsApp
                <span className="sr-only"> (nouvel onglet)</span>
              </button>
            </div>
            <p className="c-note">Les boutons ouvrent votre messagerie ou WhatsApp, rien n&apos;est envoyé depuis ce site.</p>
          </form>

          <div className="c-direct">
            <h3 className="c-direct-title" data-reveal="">
              Contact direct
            </h3>

            <a href={waHref} target="_blank" rel="noreferrer" className="c-wa-card" data-reveal="">
              <span className="c-wa-icon" aria-hidden>
                <MessageCircle size={24} />
              </span>
              <span>
                <strong>Écrivez-moi sur WhatsApp</strong>
                <span>{site.phone.display}</span>
              </span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>

            <ul className="c-cards">
              {cards.map(({ label, value, href, Icon }) => (
                <li key={label} data-reveal="">
                  <a href={href} className="glass contact-channel">
                    <span className="contact-icon">
                      <Icon size={18} aria-hidden />
                    </span>
                    <span>
                      <strong>{label}</strong>
                      <span>{value}</span>
                    </span>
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
                    <span>
                      {site.location}, il est <AbidjanTime />
                    </span>
                  </span>
                </div>
              </li>
            </ul>

            <div className="glass c-socials" data-reveal="">
              <h4>Réseaux</h4>
              <ul>
                {socials.map(({ label, href, Icon, wa }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noreferrer" className="c-social" data-wa={wa || undefined}>
                      <Icon size={18} aria-hidden />
                      <span className="sr-only">{label} (nouvel onglet)</span>
                    </a>
                  </li>
                ))}
              </ul>
              <a href={cv.href} download={cv.downloadName} className="btn btn-primary c-cv">
                <Download size={17} aria-hidden />
                Mon CV
                <span className="sr-only">, PDF {cv.size}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
