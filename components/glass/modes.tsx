"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { sfx } from "./sound";

/**
 * The visitor's display mode on top of light/dark: plain glass, manga
 * (black ink, halftone, speed lines) or gaming (neon arcade, XP and
 * achievements). The head script applies the stored class before first
 * paint; this provider keeps React in sync and owns the game state.
 */

export type Mode = "glass" | "manga" | "gaming";

export type Achievement = { id: string; title: string; detail: string; xp: number };

export const achievements: Achievement[] = [
  { id: "ouverture", title: "Premier pas", detail: "Arrivé à Abidjan", xp: 20 },
  { id: "profil", title: "Dossier ouvert", detail: "Profil consulté", xp: 20 },
  { id: "domaines", title: "Arbre de compétences", detail: "Domaines explorés", xp: 20 },
  { id: "projets", title: "Inspecteur", detail: "Réalisations parcourues", xp: 20 },
  { id: "parcours", title: "Chronologie", detail: "Parcours lu", xp: 20 },
  { id: "contact", title: "Canal ouvert", detail: "Section contact atteinte", xp: 20 },
  { id: "bug-hunter", title: "Chasseur de bugs", detail: "Dix bugs éliminés", xp: 40 },
  { id: "konami", title: "Code secret", detail: "Haut, haut, bas, bas…", xp: 40 },
];

export const XP_PER_LEVEL = 50;
export const XP_MAX = achievements.reduce((s, a) => s + a.xp, 0);

type Toast = { key: number; title: string; detail: string };

type Ctx = {
  mode: Mode;
  setMode: (m: Mode) => void;
  xp: number;
  unlocked: ReadonlySet<string>;
  award: (id: string) => void;
  toasts: Toast[];
  pushToast: (title: string, detail: string) => void;
  hunting: boolean;
  setHunting: (v: boolean) => void;
};

const ModesContext = createContext<Ctx | null>(null);

export function useModes() {
  const c = useContext(ModesContext);
  if (!c) throw new Error("useModes outside ModesProvider");
  return c;
}

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

export function ModesProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("glass");
  const [unlocked, setUnlocked] = useState<ReadonlySet<string>>(new Set());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hunting, setHunting] = useState(false);
  const seq = useRef(0);
  // Mirror of `unlocked` so award() can test and add without a stale closure.
  const got = useRef<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const root = document.documentElement;
    setModeState(root.classList.contains("manga") ? "manga" : root.classList.contains("gaming") ? "gaming" : "glass");
    try {
      const saved = JSON.parse(read("xp-unlocked") ?? "[]");
      if (Array.isArray(saved)) {
        got.current = new Set(saved.filter((s) => typeof s === "string"));
        setUnlocked(got.current);
      }
    } catch {}
  }, []);

  const setMode = useCallback((m: Mode) => {
    const root = document.documentElement;
    root.classList.remove("manga", "gaming");
    if (m !== "glass") root.classList.add(m);
    write("mode", m);
    setModeState(m);
    if (m === "gaming") sfx.on();
  }, []);

  const pushToast = useCallback((title: string, detail: string) => {
    const key = ++seq.current;
    setToasts((t) => [...t.slice(-2), { key, title, detail }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 3600);
  }, []);

  const award = useCallback(
    (id: string) => {
      const a = achievements.find((x) => x.id === id);
      if (!a || got.current.has(id)) return;
      const next = new Set(got.current).add(id);
      got.current = next;
      setUnlocked(next);
      write("xp-unlocked", JSON.stringify([...next]));
      pushToast(`Succès : ${a.title}`, `${a.detail} (+${a.xp} XP)`);
      sfx.achievement();
    },
    [pushToast],
  );

  const xp = useMemo(() => achievements.reduce((s, a) => s + (unlocked.has(a.id) ? a.xp : 0), 0), [unlocked]);

  const value = useMemo(
    () => ({ mode, setMode, xp, unlocked, award, toasts, pushToast, hunting, setHunting }),
    [mode, setMode, xp, unlocked, award, toasts, pushToast, hunting],
  );

  return <ModesContext.Provider value={value}>{children}</ModesContext.Provider>;
}
