"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * The visitor's display mode on top of light/dark: plain glass or manga
 * (black ink, halftone, speed lines). The head script applies the stored
 * class before first paint; this provider keeps React in sync.
 */

export type Mode = "glass" | "manga";

type Ctx = { mode: Mode; setMode: (m: Mode) => void };

const ModesContext = createContext<Ctx | null>(null);

export function useModes() {
  const c = useContext(ModesContext);
  if (!c) throw new Error("useModes outside ModesProvider");
  return c;
}

export function ModesProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("glass");

  useEffect(() => {
    const root = document.documentElement;
    // A visitor who left Gaming on (removed mode) falls back to glass.
    root.classList.remove("gaming");
    setModeState(root.classList.contains("manga") ? "manga" : "glass");
  }, []);

  const setMode = useCallback((m: Mode) => {
    document.documentElement.classList.toggle("manga", m === "manga");
    try {
      localStorage.setItem("mode", m);
    } catch {}
    setModeState(m);
  }, []);

  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);

  return <ModesContext.Provider value={value}>{children}</ModesContext.Provider>;
}
