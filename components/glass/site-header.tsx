"use client";

import Image from "next/image";
import { BookOpen, Download, Gamepad2 } from "lucide-react";
import { ThemeToggle } from "@/components/motion/theme-toggle";
import { site, type CvInfo } from "@/lib/site";
import { useModes, type Mode } from "./modes";

/**
 * The floating glass pill: who, availability, the two display modes, the CV
 * and the theme. Fixed at the top on every screen size.
 */
export function SiteHeader({ cv }: { cv: CvInfo }) {
  const { mode, setMode } = useModes();
  const toggle = (m: Mode) => setMode(mode === m ? "glass" : m);

  return (
    <header className="site-header">
      <div className="glass site-pill">
        <a href="#ouverture" className="pill-id">
          <span className="pill-avatar">
            <Image src="/images/asaph-photo.webp" alt="" fill sizes="36px" className="object-cover object-top" priority />
          </span>
          <span className="pill-name">
            <span className="pill-title">{site.shortName}</span>
            <span className="pill-status">
              <span className="live-dot" aria-hidden />
              Disponible pour un stage
            </span>
          </span>
          <span className="sr-only">, retour à l&apos;accueil</span>
        </a>

        <div className="pill-actions">
          <button
            type="button"
            className="mode-btn"
            data-mode="manga"
            aria-pressed={mode === "manga"}
            onClick={() => toggle("manga")}
          >
            <BookOpen size={16} aria-hidden />
            <span className="mode-label">Manga</span>
          </button>
          <button
            type="button"
            className="mode-btn"
            data-mode="gaming"
            aria-pressed={mode === "gaming"}
            onClick={() => toggle("gaming")}
          >
            <Gamepad2 size={16} aria-hidden />
            <span className="mode-label">Gaming</span>
          </button>
          <a href={cv.href} download={cv.downloadName} className="pill-cv">
            <Download size={15} aria-hidden />
            <span className="mode-label">CV</span>
            <span className="sr-only">, PDF {cv.size}</span>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
