"use client";

import { useEffect, useState } from "react";

/** Abidjan's time, ticking: the visitor sees when a reply is likely. */
export function AbidjanTime() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Abidjan", hour: "2-digit", minute: "2-digit" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return <time suppressHydrationWarning>{now ?? "…"}</time>;
}
