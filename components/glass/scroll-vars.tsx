"use client";

import { useEffect } from "react";

/**
 * Writes each [data-progress] element's scroll progress (0 when its top
 * reaches 85% of the viewport, 1 when its bottom passes 45%) into `--p`.
 * The CSS reads it only under html.motion, so without script or with reduced
 * motion everything shows fully.
 */
export function ScrollVars() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
    if (!els.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const p = (vh * 0.85 - r.top) / (vh * 0.4 + r.height);
        el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(3));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return null;
}
