"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProjectVisual } from "@/components/projects/project-visual";
import { projects } from "@/lib/projects";
import { SecPill } from "./section-head";

/**
 * The projects as a 3D coverflow: the current one faces the visitor, the
 * others turn away on either side. Arrows, dots, the arrow keys and a swipe
 * all move it; the detail card under it follows. The index below lists every
 * project as a plain link, so all of them stay reachable without JavaScript.
 */
export function ProjectsCoverflow() {
  const [active, setActive] = useState(0);
  const start = useRef<number | null>(null);
  const n = projects.length;
  const go = (i: number) => setActive((i + n) % n);
  const p = projects[active];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(active - 1);
    }
  };

  return (
    <section id="projets" className="g-section" aria-labelledby="projets-title">
      <div className="g-container">
        <div className="g-head g-head-row">
          <div>
            <SecPill n="03">Réalisations</SecPill>
            <h2 id="projets-title" className="h-section" data-reveal="">
              Ce que j&apos;ai <span className="grad-text">construit</span>
            </h2>
          </div>
          <div className="cf-nav">
            <button type="button" className="icon-btn glass" onClick={() => go(active - 1)} aria-label="Projet précédent">
              <ChevronLeft size={20} aria-hidden />
            </button>
            <button type="button" className="icon-btn glass" onClick={() => go(active + 1)} aria-label="Projet suivant">
              <ChevronRight size={20} aria-hidden />
            </button>
          </div>
        </div>

        <div
          className="cf"
          role="group"
          aria-roledescription="carrousel"
          aria-label={`Réalisations, ${active + 1} sur ${n}`}
          tabIndex={0}
          onKeyDown={onKey}
          onPointerDown={(e) => (start.current = e.clientX)}
          onPointerUp={(e) => {
            if (start.current === null) return;
            const dx = e.clientX - start.current;
            start.current = null;
            if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
          }}
        >
          <ul className="cf-track">
            {projects.map((proj, i) => {
              let o = i - active;
              if (o > n / 2) o -= n;
              if (o < -n / 2) o += n;
              const far = Math.abs(o) > 2;
              return (
                <li
                  key={proj.slug}
                  className="cf-item"
                  data-current={o === 0 || undefined}
                  data-far={far || undefined}
                  style={{ "--o": o, "--a": Math.abs(o) } as React.CSSProperties}
                  aria-hidden={o !== 0}
                >
                  <button
                    type="button"
                    className="cf-card glass"
                    tabIndex={-1}
                    onClick={() => go(i)}
                    aria-label={`Afficher ${proj.title}`}
                  >
                    <span className="cf-visual">
                      <ProjectVisual project={proj} priority={i === 0} />
                    </span>
                    <span className="cf-title">{proj.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="cf-dots" role="tablist" aria-label="Choisir un projet">
          {projects.map((proj, i) => (
            <button
              key={proj.slug}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={proj.title}
              className="cf-dot"
              onClick={() => go(i)}
            />
          ))}
        </div>

        <article className="glass cf-detail" aria-live="polite">
          <div className="cf-detail-head">
            <p className="cf-cat">
              {p.category}, {p.year}
              {p.status ? <span className="cf-status">{p.status}</span> : null}
            </p>
            <h3>{p.title}</h3>
            <p className="cf-tagline">{p.tagline}</p>
          </div>
          {p.results?.length ? (
            <dl className="cf-results">
              {p.results.slice(0, 3).map((r) => (
                <div key={r.label}>
                  <dd>{r.value}</dd>
                  <dt>{r.label}</dt>
                </div>
              ))}
            </dl>
          ) : (
            <p className="cf-summary">{p.summary}</p>
          )}
          <ul className="cf-tech" aria-label="Technologies">
            {p.technologies.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <Link href={`/projets/${p.slug}`} className="btn btn-primary cf-more">
            Lire l&apos;étude de cas
            <span className="sr-only"> : {p.title}</span>
            <ArrowRight size={17} aria-hidden />
          </Link>
        </article>

        <nav aria-label="Toutes les réalisations" className="cf-index">
          <ol>
            {projects.map((proj, i) => (
              <li key={proj.slug}>
                <Link href={`/projets/${proj.slug}`} onFocus={() => setActive(i)}>
                  <span>{proj.title}</span>
                  <span className="cf-index-year">{proj.year}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
