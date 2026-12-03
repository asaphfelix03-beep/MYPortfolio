import Image from "next/image";
import { Brain, Database, Languages, MapPin, ShieldCheck } from "lucide-react";
import { certifications, issuerCount, languages, qualities } from "@/lib/parcours";
import { projects, publicRepoCount } from "@/lib/projects";
import { site } from "@/lib/site";
import { skillDomains } from "@/lib/skills";
import { AbidjanTime } from "./abidjan-clock";
import { CountUp } from "./count-up";
import { SecPill } from "./section-head";

const focusIcons: Record<string, typeof ShieldCheck> = { cyber: ShieldCheck, data: Database, ia: Brain };

/** Real counts only, read from the site's own data. */
const facts = [
  { value: projects.length, label: "projets documentés" },
  { value: publicRepoCount, label: "dépôts publics" },
  { value: certifications.length, label: "certifications" },
  { value: issuerCount, label: "organismes certificateurs" },
];

/**
 * Profil: a full-width head, then a bento — the profile card beside the
 * portrait, location beside languages, one band of counters, and the three
 * main domains.
 */
export function About() {
  return (
    <section id="profil" className="g-section" aria-labelledby="profil-title">
      <div className="g-container">
        <div className="g-head about-head">
          <SecPill n="01" jp="自己紹介">
            À propos de moi
          </SecPill>
          <h2 id="profil-title" className="h-section" data-reveal="">
            Qui suis-je ?
          </h2>
          <span className="about-head-jp" lang="ja" aria-hidden>
            自己紹介
          </span>
        </div>

        <div className="about-row about-row-1">
          <article className="glass about-card" data-reveal="">
            <header className="about-id">
              <span className="about-avatar">
                <Image src="/images/asaph-photo.webp" alt="" fill sizes="48px" className="object-cover object-top" />
              </span>
              <span>
                <strong>{site.name}</strong>
                <small>
                  Étudiant en {site.level}, {site.school.short}
                </small>
              </span>
            </header>
            <p className="about-statement">Je sécurise les systèmes et je fais parler les données.</p>
            <p className="about-text">
              Étudiant en {site.level} de cybersécurité et d&apos;intelligence artificielle à l&apos;
              {site.school.name} ({site.school.short}), à {site.city}.
            </p>
            <p className="about-text">
              De la supervision d&apos;un SOC à la détection de fraude par graphe, chacun de mes projets expose sa
              méthode et ses résultats.
            </p>
            <ul className="about-chips" aria-label="Qualités">
              {qualities.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </article>

          <figure className="glass about-photo" data-reveal="">
            <Image
              src="/images/asaph-photo.webp"
              alt={`Portrait de ${site.name}`}
              fill
              sizes="(min-width: 900px) 420px, 90vw"
              className="object-cover object-top"
            />
            <span className="about-vbadge" aria-hidden>
              <span lang="ja">学生</span>
              {site.school.short}
            </span>
            <figcaption className="about-status">
              <span className="live-dot" aria-hidden />
              Disponible {site.availability.after}
            </figcaption>
          </figure>
        </div>

        <div className="about-row about-row-2">
          <div className="glass about-where" data-reveal="">
            <span className="about-pin" aria-hidden>
              <MapPin size={22} />
            </span>
            <span className="about-time">
              <AbidjanTime />
            </span>
            <p className="about-label">Localisation</p>
            <p className="about-where-city">Basé à {site.city}</p>
            <p className="about-where-sub">
              <span className="about-dot" aria-hidden />
              {site.country}, heure d&apos;{site.city}
            </p>
          </div>

          <div className="glass about-langs" data-reveal="">
            <p className="about-label">
              <Languages size={16} aria-hidden />
              Langues
            </p>
            <ul className="about-chips about-chips-lg">
              {languages.map((l, i) => (
                <li key={l.name} data-tone={i}>
                  <span className="about-dot" aria-hidden />
                  {l.name}
                  <small>{l.level}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <dl className="glass about-stats" data-reveal="">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>
                <CountUp value={f.value} />
              </dd>
            </div>
          ))}
        </dl>

        <ul className="about-focus" data-reveal="" aria-label="Domaines principaux">
          {skillDomains.slice(0, 3).map((d, i) => {
            const Icon = focusIcons[d.id] ?? ShieldCheck;
            return (
              <li key={d.id} className="glass about-focus-card">
                <span className="about-focus-icon" data-tone={i} aria-hidden>
                  <Icon size={22} />
                </span>
                <h3>{d.title}</h3>
                <p>{d.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
