// Client-only: loaded through next/dynamic (ssr: false) from GamingHud.
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { skillDomains } from "@/lib/skills";
import { useModes } from "./modes";
import { sfx } from "./sound";

type Weapon = "shuriken" | "katana";
type BugT = { x: number; y: number; vx: number; vy: number; r: number; label: string; hp: number; wob: number };
type Star = { x: number; y: number; vx: number; vy: number; rot: number; life: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number };

const LABELS = ["XSS", "SQLi", "CSRF", "RCE", "SSRF", "IDOR", "XXE", "LFI", "0-day", "DoS"];
/** Skills the projects actually prove: one is "unlocked" every five kills. */
const REWARDS = skillDomains.flatMap((d) => d.skills.filter((s) => s.level === "projet").map((s) => s.name));

const css = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/**
 * Bug Hunter: bugs crawl toward the core at the centre; the shuriken (click
 * or tap to throw) and the katana (drag to slash) stop them. Waves get
 * faster; the core has five integrity points. Esc closes, 1 and 2 switch
 * weapons. Every five kills names one proven skill; ten earn the badge.
 */
export function BugHunter({ onClose }: { onClose: () => void }) {
  const { award, pushToast } = useModes();
  const canvas = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const [weapon, setWeapon] = useState<Weapon>("shuriken");
  const [hud, setHud] = useState({ kills: 0, wave: 1, core: 5, over: false });
  const weaponRef = useRef<Weapon>("shuriken");
  const restart = useRef<() => void>(() => {});

  useEffect(() => {
    weaponRef.current = weapon;
  }, [weapon]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "1") setWeapon("shuriken");
      if (e.key === "2") setWeapon("katana");
      if (e.key === "Tab" && dialog.current) {
        const f = dialog.current.querySelectorAll<HTMLElement>("button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      prev?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const col = {
      bg: css("--game-bg", "#050b16"),
      bug: css("--game-bug", "#ff4d6d"),
      star: css("--game-star", "#5ce1ff"),
      core: css("--game-core", "#7cff9b"),
      text: css("--game-text", "#e6f0ff"),
      blade: css("--game-blade", "#ffffff"),
    };
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let bugs: BugT[] = [];
    let stars: Star[] = [];
    let sparks: Spark[] = [];
    let trail: { x: number; y: number; t: number }[] = [];
    let kills = 0;
    let wave = 1;
    let core = 5;
    let over = false;
    let spawnIn = 0;
    let toSpawn = 6;
    let dragging = false;
    let rewardIx = 0;

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const sync = () => setHud({ kills, wave, core, over });

    const spawn = () => {
      const a = Math.random() * Math.PI * 2;
      const d = Math.hypot(w, h) / 2 + 30;
      const x = w / 2 + Math.cos(a) * d;
      const y = h / 2 + Math.sin(a) * d;
      const sp = 38 + wave * 9 + Math.random() * 20;
      const dx = w / 2 - x;
      const dy = h / 2 - y;
      const l = Math.hypot(dx, dy);
      bugs.push({
        x, y, vx: (dx / l) * sp, vy: (dy / l) * sp, r: 15 + Math.random() * 6,
        label: LABELS[Math.floor(Math.random() * LABELS.length)], hp: wave > 3 && Math.random() < 0.3 ? 2 : 1,
        wob: Math.random() * 10,
      });
    };

    const kill = (b: BugT) => {
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 60 + Math.random() * 160;
        sparks.push({ x: b.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 });
      }
      kills++;
      sfx.hit();
      if (kills % 5 === 0 && REWARDS.length) {
        pushToast("Compétence débloquée", REWARDS[rewardIx++ % REWARDS.length]);
        sfx.unlock();
      }
      if (kills === 10) award("bug-hunter");
      sync();
    };

    const hitBug = (b: BugT, dmg = 1) => {
      b.hp -= dmg;
      if (b.hp <= 0) {
        bugs = bugs.filter((x) => x !== b);
        kill(b);
      }
    };

    const reset = () => {
      bugs = [];
      stars = [];
      sparks = [];
      kills = 0;
      wave = 1;
      core = 5;
      over = false;
      toSpawn = 6;
      spawnIn = 0.5;
      sync();
    };
    restart.current = reset;

    const point = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      if (over) return;
      const p = point(e);
      if (weaponRef.current === "shuriken") {
        const dx = p.x - w / 2;
        const dy = p.y - h / 2;
        const l = Math.hypot(dx, dy) || 1;
        stars.push({ x: w / 2, y: h / 2, vx: (dx / l) * 620, vy: (dy / l) * 620, rot: 0, life: 1.4 });
        sfx.throw();
      } else {
        dragging = true;
        trail = [{ ...p, t: performance.now() }];
        cv.setPointerCapture(e.pointerId);
      }
    };
    const move = (e: PointerEvent) => {
      if (!dragging || over) return;
      const p = point(e);
      const prev = trail[trail.length - 1];
      trail.push({ ...p, t: performance.now() });
      if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) > 18) sfx.slash();
      for (const b of [...bugs]) {
        // distance from bug to the last blade segment
        if (!prev) break;
        const sx = p.x - prev.x;
        const sy = p.y - prev.y;
        const t = Math.max(0, Math.min(1, ((b.x - prev.x) * sx + (b.y - prev.y) * sy) / (sx * sx + sy * sy || 1)));
        if (Math.hypot(prev.x + sx * t - b.x, prev.y + sy * t - b.y) < b.r + 6) hitBug(b, 2);
      }
    };
    const up = () => {
      dragging = false;
    };

    const drawStar = (s: Star) => {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = col.star;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 3 : 10;
        const a = (i / 8) * Math.PI * 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawBug = (b: BugT, t: number) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
      ctx.strokeStyle = col.bug;
      ctx.lineWidth = 2;
      const leg = Math.sin(t * 12 + b.wob) * 4;
      for (const s of [-1, 1]) {
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(s * b.r * 0.5, i * 6);
          ctx.lineTo(s * (b.r + 6), i * 7 + (i === 0 ? leg : -leg));
          ctx.stroke();
        }
      }
      ctx.fillStyle = col.bug;
      ctx.globalAlpha = b.hp > 1 ? 1 : 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.r * 0.7, b.r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = col.text;
      ctx.font = "600 11px var(--font-body), system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(b.label, b.x, b.y - b.r - 8);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const t = now / 1000;

      if (!over) {
        spawnIn -= dt;
        if (toSpawn > 0 && spawnIn <= 0) {
          spawn();
          toSpawn--;
          spawnIn = Math.max(0.35, 1.3 - wave * 0.12);
        }
        if (toSpawn === 0 && bugs.length === 0) {
          wave++;
          toSpawn = 5 + wave * 2;
          spawnIn = 1.2;
          sync();
        }
        for (const b of bugs) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        }
        for (const b of [...bugs]) {
          if (Math.hypot(b.x - w / 2, b.y - h / 2) < 30) {
            bugs = bugs.filter((x) => x !== b);
            core--;
            sfx.hurt();
            if (core <= 0) {
              over = true;
              sfx.over();
            }
            sync();
          }
        }
        for (const s of stars) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.rot += dt * 18;
          s.life -= dt;
          for (const b of [...bugs]) {
            if (s.life > 0 && Math.hypot(s.x - b.x, s.y - b.y) < b.r + 8) {
              s.life = 0;
              hitBug(b);
            }
          }
        }
        stars = stars.filter((s) => s.life > 0);
      }
      for (const p of sparks) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      }
      sparks = sparks.filter((p) => p.life > 0);
      trail = trail.filter((p) => now - p.t < 160);

      ctx.fillStyle = col.bg;
      ctx.fillRect(0, 0, w, h);
      // core
      ctx.strokeStyle = col.core;
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        ctx.globalAlpha = i < core ? 1 : 0.18;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 22, (i / 5) * Math.PI * 2 + 0.08, ((i + 1) / 5) * Math.PI * 2 - 0.08);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = col.core;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 8 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2);
      ctx.fill();

      bugs.forEach((b) => drawBug(b, t));
      stars.forEach(drawStar);
      ctx.fillStyle = col.star;
      for (const p of sparks) {
        ctx.globalAlpha = p.life * 2;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      }
      ctx.globalAlpha = 1;
      if (trail.length > 1) {
        ctx.strokeStyle = col.blade;
        ctx.lineCap = "round";
        for (let i = 1; i < trail.length; i++) {
          ctx.lineWidth = (i / trail.length) * 6;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(frame);
    };

    size();
    reset();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", size);
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
    };
  }, [award, pushToast]);

  return (
    <div
      ref={dialog}
      className="bh"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bh-title"
      aria-describedby="bh-help"
      tabIndex={-1}
    >
      <div className="bh-bar">
        <h2 id="bh-title">Bug Hunter</h2>
        <p className="bh-stats" aria-live="polite">
          Vague {hud.wave}, {hud.kills} bugs éliminés, intégrité {hud.core}/5
        </p>
        <div className="bh-weapons" role="group" aria-label="Arme">
          <button type="button" aria-pressed={weapon === "shuriken"} onClick={() => setWeapon("shuriken")}>
            Shuriken <kbd>1</kbd>
          </button>
          <button type="button" aria-pressed={weapon === "katana"} onClick={() => setWeapon("katana")}>
            Katana <kbd>2</kbd>
          </button>
        </div>
        <button type="button" className="bh-close" onClick={onClose}>
          <X size={18} aria-hidden />
          <span className="sr-only">Fermer le jeu</span>
        </button>
      </div>
      <p id="bh-help" className="bh-help">
        Protégez le noyau. Shuriken : cliquez pour lancer. Katana : glissez pour trancher. Échap pour quitter.
      </p>
      <canvas ref={canvas} className="bh-canvas" data-weapon={weapon} />
      {hud.over ? (
        <div className="bh-over">
          <p>Noyau compromis. {hud.kills} bugs éliminés.</p>
          <button type="button" className="btn btn-primary" onClick={() => restart.current()}>
            Rejouer
          </button>
        </div>
      ) : null}
    </div>
  );
}
