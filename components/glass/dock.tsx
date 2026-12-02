"use client";

import { useEffect, useState } from "react";
import { FolderGit2, GraduationCap, House, Layers, Mail, Target, UserRound } from "lucide-react";
import { sections, type SectionId } from "@/lib/site";

const icons: Record<SectionId, typeof House> = {
  ouverture: House,
  profil: UserRound,
  domaines: Layers,
  projets: FolderGit2,
  parcours: GraduationCap,
  objectif: Target,
  contact: Mail,
};

/**
 * The bottom dock: one icon per section, the current one lit. Plain anchor
 * links, so it works before hydration and without JavaScript.
 */
export function Dock() {
  const [active, setActive] = useState<SectionId>("ouverture");

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label="Sections" className="dock-wrap">
      <ul className="glass dock">
        {sections.filter((s) => s.id !== "objectif").map((s) => {
          const Icon = icons[s.id];
          return (
            <li key={s.id}>
              <a href={`#${s.id}`} className="dock-link" aria-current={active === s.id ? "true" : undefined}>
                <Icon size={19} aria-hidden />
                <span className="dock-tip">{s.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
