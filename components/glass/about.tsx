"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { certifications, issuerCount, languages, qualities } from "@/lib/parcours";
import { projects, publicRepoCount } from "@/lib/projects";
import { site } from "@/lib/site";

const facts = [
  { value: projects.length, label: "projets documentés" },
  { value: publicRepoCount, label: "dépôts publics" },
  { value: certifications.length, label: "certifications" },
  { value: issuerCount, label: "organismes certificateurs" },
];

/** Abidjan's time, ticking: the visitor sees when a reply is likely. */
function AbidjanClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Abidjan", hour: "2-digit", minute: "2-digit" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="about-clock">
      Heure à {site.city} : <time suppressHydrationWarning>{now ?? "…"}</time>
    </p>
  );
}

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
          <h2 id="profil-title" className="h-section" data-reveal="">
            Sécuriser les systèmes, faire parler les données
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

          <div className="about-meta" data-reveal="">
            <div>
              <h3>Langues</h3>
              <ul>
                {languages.map((l) => (
                  <li key={l.name}>
                    {l.name}, {l.level.toLowerCase()}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Qualités</h3>
              <ul className="about-tags">
                {qualities.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          </div>
          <AbidjanClock />
        </div>
      </div>
    </section>
  );
}
