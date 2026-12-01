"use client";

import { useEffect, useRef } from "react";
import { useModes } from "./modes";

/**
 * Manga mode's backdrop: speed lines radiating from a point that drifts
 * slowly, over a halftone screen drawn in CSS. Drawn on one fixed canvas
 * behind the page; one still frame under reduced motion.
 */
export function MangaBackdrop() {
  const { mode } = useModes();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (mode !== "manga") return;
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ink = getComputedStyle(document.documentElement).getPropertyValue("--manga-ink").trim() || "currentColor";
    const lines = Array.from({ length: 90 }, (_, i) => ({
      a: (i / 90) * Math.PI * 2 + Math.random() * 0.05,
      w: 0.004 + Math.random() * 0.014,
      r: 0.28 + Math.random() * 0.22,
      s: 0.4 + Math.random() * 1.2,
    }));
    let raf = 0;
    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * (0.5 + Math.sin(t / 9000) * 0.08);
      const cy = h * (0.45 + Math.cos(t / 11000) * 0.06);
      const far = Math.hypot(w, h);
      ctx.fillStyle = ink;
      for (const l of lines) {
        const inner = far * (l.r + Math.sin(t / 700 * l.s + l.a * 7) * 0.03);
        const a = l.a + Math.sin(t / 5000) * 0.01;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a - l.w) * far, cy + Math.sin(a - l.w) * far);
        ctx.lineTo(cx + Math.cos(a + l.w) * far, cy + Math.sin(a + l.w) * far);
        ctx.closePath();
        ctx.fill();
      }
    };
    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    size();
    if (still) draw(0);
    else raf = requestAnimationFrame(loop);
    const onResize = () => {
      size();
      if (still) draw(0);
    };
    window.addEventListener("resize", onResize);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [mode]);

  if (mode !== "manga") return null;
  return (
    <div className="manga-backdrop" aria-hidden>
      <canvas ref={ref} />
    </div>
  );
}
