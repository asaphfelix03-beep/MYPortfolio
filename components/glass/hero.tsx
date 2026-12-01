"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowDown, Download, MapPin, Send } from "lucide-react";
import { brandIcons } from "@/lib/brand-icons";
import { site, type CvInfo } from "@/lib/site";
import { AfricaMap } from "./africa-map";

/** Tools that appear in at least one published project (lib/projects.ts). */
const chips = ["Python", "Neo4j", "Wazuh", "Docker", "scikit-learn", "Next.js"];

/** Floating logos around the map: tools used in the projects, in one ink colour. */
const floats = ["Python", "Docker", "pandas", "Jupyter", "PostgreSQL", "React"]
  .map((t) => brandIcons.find((b) => b.title === t))
  .filter((b) => b !== undefined);

/**
 * The opening: an intro card in glass beside the 3D map of Africa. The
 * section is taller than the screen and its stage is sticky, so scrolling
 * through it drives the camera from the whole continent down onto Côte
 * d'Ivoire. The scroll position is shared with the map through a ref and
 * with CSS through `--p` (0 to 1).
 */
export function Hero({ cv }: { cv: CvInfo }) {
  const track = useRef<HTMLElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      progress.current = p;
      el.style.setProperty("--p", p.toFixed(3));
      el.toggleAttribute("data-arrived", p > 0.55);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="ouverture" ref={track} className="hero-track" aria-labelledby="hero-title">
      <div className="hero-stage">
        <div className="hero-map">
          <AfricaMap progress={progress} />
        </div>

        <ul className="hero-float" aria-hidden>
          {floats.map((b, i) => (
            <li key={b.title} className="glass" style={{ "--i": i } as React.CSSProperties}>
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={b.path} />
              </svg>
              <span>{b.title}</span>
            </li>
          ))}
        </ul>

        <div className="hero-inner">
          <div className="glass hero-card" data-hero-card="">
            <p className="hero-hello">
              <span className="hero-hello-avatar">
                <Image src="/images/asaph-photo.webp" alt="" fill sizes="32px" className="object-cover object-top" />
              </span>
              Bonjour, je suis
            </p>
            <h1 id="hero-title" className="hero-title">
              <span className="hero-name">{site.shortName}</span>
              <span className="grad-text hero-role">Cybersécurité &amp; intelligence artificielle</span>
            </h1>
            <p className="hero-lead">
              Étudiant en {site.level} à l&apos;{site.school.short}, {site.school.city}. {site.availability.sentence}
            </p>
            <div className="hero-actions">
              <a href="#projets" className="btn btn-primary">
                Voir les réalisations
                <ArrowDown size={17} aria-hidden />
              </a>
              <a href={cv.href} download={cv.downloadName} className="btn btn-outline">
                <Download size={17} aria-hidden />
                Télécharger le CV
                <span className="sr-only">, PDF {cv.size}</span>
              </a>
              <a href="#contact" className="btn btn-outline">
                <Send size={17} aria-hidden />
                Me contacter
              </a>
            </div>
            <ul className="hero-chips" aria-label="Outils utilisés dans les projets">
              {chips.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="glass hero-arrival" aria-hidden>
          <MapPin size={18} />
          <span>
            <strong>{site.country}</strong>
            <span>{site.city}, 5,36° N 4,03° O</span>
          </span>
        </div>

        <p className="hero-scroll" aria-hidden>
          Faites défiler pour zoomer sur la Côte d&apos;Ivoire
        </p>
      </div>
    </section>
  );
}
