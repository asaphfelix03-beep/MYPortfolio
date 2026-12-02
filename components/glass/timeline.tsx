import { Award, BriefcaseBusiness, ExternalLink, GraduationCap } from "lucide-react";
import { certifications, education, experience, participations } from "@/lib/parcours";
import { SecPill } from "./section-head";

/** The last year named in a period, shown large on its card. */
const yearOf = (period: string) => period.match(/\d{4}/g)?.at(-1) ?? "";

/**
 * Parcours: one vertical line, experience then education, newest first,
 * then the certifications as a grid. The anchors #formation and
 * #certifications are where the skill proofs point.
 */
export function Timeline() {
  return (
    <section id="parcours" className="g-section" aria-labelledby="parcours-title">
      <div className="g-container">
        <div className="g-head">
          <SecPill n="04" jp="経歴">Parcours</SecPill>
          <h2 id="parcours-title" className="h-section" data-reveal="">
            Formation <span className="grad-text">&amp; expérience</span>
          </h2>
        </div>

        <ol className="tl" id="formation" data-progress="">
          <li className="tl-group" data-reveal="">
            <h3>Expérience</h3>
          </li>
          {experience.map((x) => (
            <li key={x.title} className="tl-item" data-reveal="">
              <span className="tl-node" aria-hidden>
                <BriefcaseBusiness size={16} />
              </span>
              <div className="glass tl-card">
                <span className="tl-year" aria-hidden>{yearOf(x.period)}</span>
                <p className="tl-period">{x.period}</p>
                <h3>{x.title}</h3>
                <p className="tl-org">{x.org.replace(" · ", ", ")}</p>
                <p className="tl-text">{x.summary}</p>
                <ul className="cf-tech">
                  {x.tools.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <a href={x.href} className="tl-link" target="_blank" rel="noreferrer">
                  Voir le dépôt
                  <ExternalLink size={14} aria-hidden />
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </div>
            </li>
          ))}
          <li className="tl-group" data-reveal="">
            <h3>Formations</h3>
          </li>
          {education.map((e) => (
            <li key={e.title} className="tl-item" data-current={e.current || undefined} data-reveal="">
              <span className="tl-node" aria-hidden>
                <GraduationCap size={16} />
              </span>
              <div className="glass tl-card">
                <span className="tl-year" aria-hidden>{yearOf(e.period)}</span>
                <p className="tl-period">
                  {e.period}
                  {e.current ? <span className="cf-status">En cours</span> : null}
                </p>
                <h3>{e.title.replace(" · ", ", ")}</h3>
                <p className="tl-org">{e.school}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="tl-extra">
          <h3 id="certifications" className="tl-sub" data-reveal="">
            Certifications
          </h3>
          <ul className="cert-grid">
            {certifications.map((c) => (
              <li key={c.title} className="glass cert" data-reveal="">
                <Award size={18} aria-hidden className="cert-icon" />
                <p className="cert-title">{c.title}</p>
                <p className="cert-meta">
                  {c.issuer.replace(" · ", ", ")}, {c.date}
                </p>
                <div className="cert-links">
                  <a href={c.file} target="_blank" rel="noreferrer">
                    Certificat
                    <span className="sr-only"> {c.title} (PDF, nouvel onglet)</span>
                  </a>
                  {c.verify ? (
                    <a href={c.verify} target="_blank" rel="noreferrer">
                      Vérifier
                      <span className="sr-only"> {c.title} (nouvel onglet)</span>
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          <h3 className="tl-sub" data-reveal="">
            Participations
          </h3>
          <ul className="part-list">
            {participations.map((x) => (
              <li key={x.title} className="glass" data-reveal="">
                <strong>{x.title}</strong>
                <span>{x.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
