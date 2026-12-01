"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Bug, Volume2, VolumeX } from "lucide-react";
import { sections } from "@/lib/site";
import { XP_MAX, XP_PER_LEVEL, useModes } from "./modes";
import { isMuted, setMuted, sfx } from "./sound";

const BugHunter = dynamic(() => import("./bug-hunter").then((m) => m.BugHunter), { ssr: false });

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

/**
 * Gaming mode's layer: the XP bar and level, an achievement each time a
 * section comes into view, the sound switch and the Bug Hunter launcher.
 * Toasts and the Konami code work in every mode.
 */
export function GamingHud() {
  const { mode, xp, award, toasts, hunting, setHunting } = useModes();
  const [muted, setMute] = useState(false);
  const gaming = mode === "gaming";

  useEffect(() => setMute(isMuted()), []);

  // One achievement per section reached, gaming mode only.
  useEffect(() => {
    if (!gaming) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && award(e.target.id)),
      { rootMargin: "-40% 0px -40% 0px" },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [gaming, award]);

  useEffect(() => {
    let i = 0;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === KONAMI[i] ? i + 1 : k === KONAMI[0] ? 1 : 0;
      if (i === KONAMI.length) {
        i = 0;
        award("konami");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [award]);

  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const inLevel = xp % XP_PER_LEVEL;

  return (
    <>
      {gaming ? (
        <aside className="hud" aria-label="Progression du mode jeu">
          <div className="hud-level">
            <span className="hud-lv">Niv. {level}</span>
            <div
              className="hud-bar"
              role="progressbar"
              aria-label="Expérience vers le niveau suivant"
              aria-valuemin={0}
              aria-valuemax={XP_PER_LEVEL}
              aria-valuenow={inLevel}
            >
              <span style={{ transform: `scaleX(${inLevel / XP_PER_LEVEL})` }} />
            </div>
            <span className="hud-xp">
              {xp} / {XP_MAX} XP
            </span>
          </div>
          <div className="hud-actions">
            <button
              type="button"
              className="hud-btn"
              aria-pressed={muted}
              onClick={() => {
                setMuted(!muted);
                setMute(!muted);
                if (muted) sfx.click();
              }}
            >
              {muted ? <VolumeX size={16} aria-hidden /> : <Volume2 size={16} aria-hidden />}
              <span className="sr-only">Couper le son</span>
            </button>
            <button
              type="button"
              className="hud-btn hud-hunt"
              onClick={() => {
                sfx.click();
                setHunting(true);
              }}
            >
              <Bug size={16} aria-hidden />
              Bug Hunter
            </button>
          </div>
        </aside>
      ) : null}

      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.key} className="toast glass">
            <strong>{t.title}</strong>
            <span>{t.detail}</span>
          </div>
        ))}
      </div>

      {hunting ? <BugHunter onClose={() => setHunting(false)} /> : null}
    </>
  );
}
