import Image from "next/image";
import { MapPin } from "lucide-react";
import { certifications, issuerCount, languages, qualities } from "@/lib/parcours";
import { projects, publicRepoCount } from "@/lib/projects";
import { site } from "@/lib/site";
import { AbidjanTime } from "./abidjan-clock";
import { SecPill } from "./section-head";

const facts = [
  { value: projects.length, label: "projets documentés" },
  { value: publicRepoCount, label: "dépôts publics" },
  { value: certifications.length, label: "certifications" },
  { value: issuerCount, label: "organismes certificateurs" },
];

export function About() {
  return (
    <section id="profil" className="g-section" aria-labelledby="profil-title">
      <div className="g-container about-grid">
        <div className="about-photo glass" data-reveal="">
          <Image
            src="/images/asaph-photo.webp"
            alt={`Portrait de ${site.name}`}
            fill
            sizes="(min-width: 1024px) 360px, 80vw"
            className="object-cover object-top"
          />
        </div>

        <div className="about-body">
          <SecPill n="01">À propos</SecPill>
          <h2 id="profil-title" className="h-section" data-reveal="">
            Sécuriser les systèmes, <span className="grad-text">faire parler les données</span>
          </h2>
          <p className="lead about-lead" data-reveal="">
            Étudiant en {site.level} de cybersécurité et d&apos;intelligence artificielle à l&apos;{site.school.short}, je
            conjugue deux exigences : sécuriser les systèmes et faire parler les données. De la supervision d&apos;un SOC à
            la détection de fraude par graphe, chacun de mes projets expose sa méthode et ses résultats.
          </p>

          <dl className="about-facts" data-reveal="">
            {facts.map((f) => (
              <div key={f.label} className="glass about-fact">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="about-bento" data-reveal="">
            <div className="glass about-where">
              <span className="about-pin" aria-hidden>
                <MapPin size={20} />
              </span>
              <span>
                <strong>Basé à {site.city}</strong>
                <span>{site.country}</span>
                <span className="about-clock">
                  <span className="live-dot" aria-hidden />
                  Il est <AbidjanTime /> à {site.city}
                </span>
              </span>
            </div>
            <div className="glass about-box">
              <h3>Langues</h3>
              <ul className="about-tags">
                {languages.map((l) => (
                  <li key={l.name}>
                    {l.name}, {l.level.toLowerCase()}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass about-box">
              <h3>Qualités</h3>
              <ul className="about-tags">
                {qualities.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
