import { ArrowRight, Briefcase, GraduationCap, Target } from "lucide-react";
import { site } from "@/lib/site";
import { SecPill } from "./section-head";

/**
 * What the visitor can offer: the internship sought, as one large statement
 * whose words darken as it scrolls through the viewport (see ScrollVars).
 */
export function Objective() {
  const points = [
    { Icon: Target, label: "Domaines visés", value: "Analyse de données, cybersécurité" },
    { Icon: GraduationCap, label: "Formation", value: `${site.level}, ${site.school.short} ${site.school.city}` },
    { Icon: Briefcase, label: "Recherche actuelle", value: site.availability.short },
  ];
  const words = site.objective.split(" ");
  return (
    <section id="objectif" className="g-section" aria-labelledby="objectif-title">
      <div className="g-container">
        <div className="glass obj-card" data-reveal="">
          <span className="obj-kan" lang="ja" aria-hidden>
            目標
          </span>
          <span className="obj-icon" aria-hidden>
            <Target size={26} />
          </span>
          <SecPill n="05" jp="目標">Objectif professionnel</SecPill>
          <h2 id="objectif-title" className="obj-statement" data-progress="" style={{ "--n": words.length } as React.CSSProperties}>
            {words.map((w, i) => (
              <span key={i} style={{ "--i": i } as React.CSSProperties}>
                {w}{" "}
              </span>
            ))}
          </h2>
          <ul className="obj-points">
            {points.map(({ Icon, label, value }) => (
              <li key={label}>
                <Icon size={18} aria-hidden />
                <span>
                  <strong>{label}</strong>
                  <span>{value}</span>
                </span>
              </li>
            ))}
          </ul>
          <a href="#contact" className="btn btn-primary">
            Me contacter
            <ArrowRight size={17} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
