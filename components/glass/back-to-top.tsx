"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/** A round button back to the top, shown once the visitor has scrolled a screen down. */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    // Hidden over the hero (its arrival card sits there) and over the footer (it has its own link up).
    const hero = document.getElementById("ouverture");
    const foot = document.querySelector("footer");
    const onScroll = () => {
      const past = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight;
      const atFoot = foot ? foot.getBoundingClientRect().top < window.innerHeight : false;
      setShown(past && !atFoot);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <a href="#ouverture" className="glass to-top" data-shown={shown || undefined} aria-label="Retour en haut" tabIndex={shown ? 0 : -1}>
      <ArrowUp size={19} aria-hidden />
    </a>
  );
}
