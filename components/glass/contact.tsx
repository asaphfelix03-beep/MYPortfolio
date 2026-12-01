"use client";

import { useState } from "react";
import { Mail, Phone, Send } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/brand";
import { site } from "@/lib/site";

const channels = [
  { label: "E-mail", value: site.email, href: `mailto:${site.email}`, Icon: Mail },
  { label: "Téléphone", value: site.phone.display, href: site.phone.href, Icon: Phone },
  { label: "GitHub", value: "Dépôts publics", href: site.links.github, Icon: GithubIcon, external: true },
  { label: "LinkedIn", value: "Profil", href: site.links.linkedin, Icon: LinkedinIcon, external: true },
];

/**
 * Contact: a short form that opens the visitor's mail app with the message
 * filled in (nothing is sent to a server, so no data is stored), beside the
 * direct channels.
 */
export function Contact() {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const message = String(f.get("message") ?? "").trim();
    const next: Record<string, string> = {};
    if (!name) next.name = "Indiquez votre nom.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Indiquez une adresse e-mail valide.";
    if (message.length < 10) next.message = "Écrivez au moins dix caractères.";
    setErrors(next);
    if (Object.keys(next).length) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }
    const subject = encodeURIComponent(`Contact depuis le portfolio : ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  };

  const field = (id: "name" | "email" | "message", label: string, type = "text") => (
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
          autoComplete={id === "email" ? "email" : "name"}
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
          <h2 id="contact-title" className="h-section" data-reveal="">
            Travaillons ensemble
          </h2>
          <p className="lead" data-reveal="">
            {site.availability.sentence}
          </p>
          <ul className="contact-channels">
            {channels.map(({ label, value, href, Icon, external }) => (
              <li key={label} data-reveal="">
                <a
                  href={href}
                  className="glass contact-channel"
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  <span className="contact-icon">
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
          </ul>
        </div>

        <form className="glass contact-form" noValidate onSubmit={onSubmit} data-reveal="">
          {field("name", "Nom")}
          {field("email", "E-mail", "email")}
          {field("message", "Message")}
          <button type="submit" className="btn btn-primary">
            <Send size={17} aria-hidden />
            Préparer l&apos;e-mail
          </button>
          <p className="c-note">Le bouton ouvre votre messagerie, rien n&apos;est envoyé depuis ce site.</p>
        </form>
      </div>
    </section>
  );
}
