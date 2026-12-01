import { ArrowRight, CalendarRange, GraduationCap, Target } from "lucide-react";
import { site } from "@/lib/site";
import { SecPill } from "./section-head";

/** What the visitor can offer: the internship sought, in one statement. */
export function Objective() {
  const points = [
    { Icon: CalendarRange, label: "Période", value: site.availability.short },
    { Icon: Target, label: "Domaines visés", value: "Analyse de données, cybersécurité" },
    { Icon: GraduationCap, label: "Formation", value: `${site.level}, ${site.school.short} ${site.school.city}` },
  ];
  return (
    <section id="objectif" className="g-section" aria-labelledby="objectif-title">
      <div className="g-container">
        <div className="glass obj-card" data-reveal="">
          <span className="obj-icon" aria-hidden>
            <Target size={26} />
          </span>
          <SecPill n="05">Objectif</SecPill>
          <h2 id="objectif-title" className="h-section">
            Un stage de trois mois, <span className="grad-text">dès fin février 2027</span>
          </h2>
          <p className="lead obj-lead">{site.availability.sentence}</p>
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
