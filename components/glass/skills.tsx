import { Brain, Code2, Database, Server, ShieldCheck } from "lucide-react";
import { findBrand } from "@/lib/brand-match";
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

/** Every skill as one tile, in domain order: the tool's own mark when it has one, else the domain's icon. */
const tiles = skillDomains.flatMap((d) => d.skills.map((s) => ({ ...s, domain: d.id, brand: findBrand(s.name) })));

export function Skills() {
  return (
    <section id="domaines" className="g-section" aria-labelledby="domaines-title">
      <div className="g-container">
        <div className="g-head">
          <SecPill n="03" jp="技術">
            Compétences
          </SecPill>
          <h2 id="domaines-title" className="h-section" data-reveal="">
            Mes Compétences
          </h2>
          <p className="lead" data-reveal="">
            Chaque compétence avec sa preuve : le projet, le cours ou la certification qui la porte.
          </p>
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

        <ul className="sk-grid" data-reveal="">
          {tiles.map((s) => {
            const Icon = icons[s.domain] ?? Code2;
            const proof = s.proofs[0];
            return (
              <li key={`${s.domain}-${s.name}`} className="glass sk-tile">
                <span className="sk-icon" aria-hidden>
                  {s.brand ? (
                    <svg viewBox="0 0 24 24" focusable="false">
                      <path d={s.brand.path} />
                    </svg>
                  ) : (
                    <Icon size={22} />
                  )}
                </span>
                <span className="sk-name">{s.name}</span>
                <span className="sk-level">
                  <Ring level={s.level} />
                  {levels[s.level].label}
                </span>
                {proof?.href ? (
                  <a href={proof.href} className="sk-proof">
                    {proof.label}
                  </a>
                ) : proof ? (
                  <span className="sk-proof">{proof.label}</span>
                ) : null}
              </li>
            );
          })}
        </ul>

        <div className="sk-domains" data-reveal="">
          <h3>Autres domaines d&apos;expertise</h3>
          <ul>
            {skillDomains.map((d) => {
              const Icon = icons[d.id] ?? Code2;
              return (
                <li key={d.id} className="glass">
                  <Icon size={16} aria-hidden />
                  {d.title}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
