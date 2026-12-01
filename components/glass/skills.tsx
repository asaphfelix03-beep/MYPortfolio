import { Brain, Code2, Database, Server, ShieldCheck } from "lucide-react";
import { levels, skillDomains, type SkillLevel } from "@/lib/skills";
import { SecPill } from "./section-head";

const icons: Record<string, typeof Brain> = {
  cyber: ShieldCheck,
  data: Database,
  ia: Brain,
  dev: Code2,
  infra: Server,
};

/** Ring fill per level: three steps, so the ring says how far each skill went. */
const fill: Record<SkillLevel, number> = { projet: 1, formation: 0.66, notions: 0.33 };

function Ring({ level }: { level: SkillLevel }) {
  const c = 2 * Math.PI * 15;
  return (
    <svg className="lvl-ring" viewBox="0 0 36 36" aria-hidden focusable="false">
      <circle cx="18" cy="18" r="15" className="ring-track" />
      <circle
        cx="18"
        cy="18"
        r="15"
        className="ring-fill"
        data-level={level}
        strokeDasharray={`${(c * fill[level]).toFixed(2)} ${c.toFixed(2)}`}
      />
    </svg>
  );
}

export function Skills() {
  return (
    <section id="domaines" className="g-section" aria-labelledby="domaines-title">
      <div className="g-container">
        <div className="g-head">
          <SecPill n="02">Domaines</SecPill>
          <h2 id="domaines-title" className="h-section" data-reveal="">
            Cinq domaines, <span className="grad-text">chaque compétence avec sa preuve</span>
          </h2>
          <ul className="ring-legend" data-reveal="">
            {(Object.keys(levels) as SkillLevel[]).map((l) => (
              <li key={l}>
                <Ring level={l} />
                <span>
                  <strong>{levels[l].label}</strong>
                  <span>{levels[l].description}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="skill-grid">
          {skillDomains.map((d) => {
            const Icon = icons[d.id] ?? Code2;
            return (
              <article key={d.id} className="glass skill-card" data-reveal="">
                <header>
                  <span className="skill-icon">
                    <Icon size={20} aria-hidden />
                  </span>
                  <h3>{d.title}</h3>
                </header>
                <p className="skill-desc">{d.description}</p>
                <ul className="skill-list">
                  {d.skills.map((s) => {
                    const proof = s.proofs[0];
                    return (
                      <li key={s.name}>
                        <Ring level={s.level} />
                        <span className="skill-name">
                          {s.name}
                          <span className="sr-only">, {levels[s.level].label}</span>
                        </span>
                        {proof?.href ? (
                          <a href={proof.href} className="skill-proof">
                            {proof.label}
                          </a>
                        ) : proof ? (
                          <span className="skill-proof">{proof.label}</span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
