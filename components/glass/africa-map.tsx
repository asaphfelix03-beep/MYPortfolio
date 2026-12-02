"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { ABIDJAN, AFRICA, CI_CENTER, COTE_IVOIRE, MADAGASCAR, project, svgPath, type LonLat } from "./africa-geo";

/**
 * The hero's 3D map: the continent extruded in glass, Côte d'Ivoire raised
 * and lit, a pulse on Abidjan. The camera starts on the whole continent and
 * dives onto the country as `progress` (0 to 1, the hero's scroll) grows.
 *
 * Three.js loads only in the browser, only with WebGL and without reduced
 * motion. Everywhere else the same outlines render as a flat SVG, which is
 * also what the server sends, so the map is never missing.
 */

const ab = project(ABIDJAN);
const ci = project(CI_CENTER);

/** Reads the map's colours from CSS tokens so the theme owns them. */
function palette() {
  const s = getComputedStyle(document.documentElement);
  const v = (name: string) => s.getPropertyValue(name).trim() || "#7aa7e8";
  return {
    land: v("--map-land"),
    edge: v("--map-edge"),
    ci: v("--map-ci"),
    dot: v("--map-dot"),
    ring: v("--map-ring"),
    light: v("--map-light"),
  };
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function AfricaMap({ progress }: { progress: React.RefObject<number> }) {
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el || prefersReducedMotion()) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;

    let stop = false;
    let teardown = () => {};

    import("three").then((THREE) => {
      if (stop) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const canvas = renderer.domElement;
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "africa-canvas";
      el.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 600);

      const shapeOf = (pts: LonLat[]) => {
        const s = new THREE.Shape();
        pts.forEach((p, i) => {
          const [x, y] = project(p);
          if (i) s.lineTo(x, y);
          else s.moveTo(x, y);
        });
        s.closePath();
        return s;
      };

      const c = palette();

      const landGeo = new THREE.ExtrudeGeometry([shapeOf(AFRICA), shapeOf(MADAGASCAR)], {
        depth: 1.2,
        bevelEnabled: true,
        bevelThickness: 0.25,
        bevelSize: 0.25,
        bevelSegments: 2,
        curveSegments: 1,
      });
      const landMat = new THREE.MeshPhysicalMaterial({
        color: c.land,
        roughness: 0.32,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.18,
        transparent: true,
        opacity: 0.94,
      });
      const land = new THREE.Mesh(landGeo, landMat);
      const edgeMat = new THREE.LineBasicMaterial({ color: c.edge, transparent: true, opacity: 0.7 });
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(landGeo, 30), edgeMat);

      const ciGeo = new THREE.ExtrudeGeometry(shapeOf(COTE_IVOIRE), {
        depth: 2.6,
        bevelEnabled: true,
        bevelThickness: 0.15,
        bevelSize: 0.12,
        bevelSegments: 2,
        curveSegments: 1,
      });
      const ciMat = new THREE.MeshStandardMaterial({
        color: c.ci,
        emissive: c.ci,
        emissiveIntensity: 0.35,
        roughness: 0.28,
        metalness: 0.2,
      });
      const country = new THREE.Mesh(ciGeo, ciMat);
      country.position.z = 0.05;
      const ciEdgeMat = new THREE.LineBasicMaterial({ color: c.light, transparent: true, opacity: 0.9 });
      const ciEdges = new THREE.LineSegments(new THREE.EdgesGeometry(ciGeo, 30), ciEdgeMat);
      ciEdges.position.z = 0.05;

      const ringMat = new THREE.MeshBasicMaterial({ color: c.ring, transparent: true, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.7, 48), ringMat);
      ring.position.set(ab[0], ab[1], 3.05);
      const pinMat = new THREE.MeshBasicMaterial({ color: c.ring });
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 20), pinMat);
      pin.position.set(ab[0], ab[1], 3.1);

      const dots: number[] = [];
      for (let x = -60; x <= 60; x += 2.5) for (let y = -50; y <= 50; y += 2.5) dots.push(x, y, -0.6);
      const dotGeo = new THREE.BufferGeometry();
      dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(dots, 3));
      const dotMat = new THREE.PointsMaterial({ color: c.dot, size: 0.22, transparent: true, opacity: 0.55, depthWrite: false });
      const grid = new THREE.Points(dotGeo, dotMat);

      const group = new THREE.Group();
      group.add(grid, land, edges, country, ciEdges, ring, pin);
      scene.add(group);

      const hemi = new THREE.HemisphereLight(c.light, c.land, 1.1);
      const sun = new THREE.DirectionalLight(c.light, 1.8);
      sun.position.set(-30, 40, 80);
      const glow = new THREE.PointLight(c.ring, 60, 60, 1.6);
      glow.position.set(ci[0], ci[1], 10);
      scene.add(hemi, sun, glow);

      const recolor = () => {
        const n = palette();
        landMat.color.set(n.land);
        edgeMat.color.set(n.edge);
        ciMat.color.set(n.ci);
        ciMat.emissive.set(n.ci);
        ciEdgeMat.color.set(n.light);
        ringMat.color.set(n.ring);
        pinMat.color.set(n.ring);
        dotMat.color.set(n.dot);
        hemi.color.set(n.light);
        hemi.groundColor.set(n.land);
        sun.color.set(n.light);
        glow.color.set(n.ring);
      };
      const themeWatch = new MutationObserver(recolor);
      themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      const size = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      size();
      const resize = new ResizeObserver(size);
      resize.observe(el);

      let visible = true;
      const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      seen.observe(el);

      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onMove = (e: PointerEvent) => {
        pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      let eased = 0;
      let raf = 0;
      const start = performance.now();
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const t = (now - start) / 1000;
        eased += ((progress.current ?? 0) - eased) * 0.08;
        const k = smooth(Math.min(1, Math.max(0, eased)));
        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;

        // Narrow screens need the camera further back to fit the continent.
        const narrow = camera.aspect < 0.75;
        const far = narrow ? 170 : 144;
        const tx = mix(0, ci[0], k);
        // On phones the arrival card sits low: aim a little below the country to lift it clear.
        const ty = mix(-1, ci[1] - (narrow ? 2.5 : 0), k);
        camera.position.set(
          mix(0, ci[0], k) + pointer.x * mix(5, 1.5, k),
          mix(-40, ci[1] - 12, k) - pointer.y * mix(4, 1.2, k),
          mix(far, 24, k),
        );
        camera.lookAt(tx, ty, mix(0, 1.5, k));

        group.rotation.z = Math.sin(t * 0.25) * 0.02 * (1 - k);
        landMat.opacity = mix(0.94, 0.3, k);
        edgeMat.opacity = mix(0.7, 0.25, k);
        ciMat.emissiveIntensity = 0.3 + 0.15 * Math.sin(t * 2);
        const pulse = (t * 0.7) % 1;
        ring.scale.setScalar(1 + pulse * 3.2);
        ringMat.opacity = 1 - pulse;
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(frame);
      setLive(true);

      teardown = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        themeWatch.disconnect();
        resize.disconnect();
        seen.disconnect();
        scene.traverse((o) => {
          const m = o as { geometry?: { dispose(): void }; material?: { dispose(): void } };
          m.geometry?.dispose();
          m.material?.dispose();
        });
        renderer.dispose();
        canvas.remove();
      };
    });

    return () => {
      stop = true;
      teardown();
    };
  }, [progress]);

  return (
    <div ref={host} className="africa-map" data-live={live || undefined}>
      <svg className="africa-fallback" viewBox="-360 -375 720 750" aria-hidden focusable="false">
        <path d={svgPath(AFRICA)} className="af-land" />
        <path d={svgPath(MADAGASCAR)} className="af-land" />
        <path d={svgPath(COTE_IVOIRE)} className="af-ci" />
        <circle cx={(ab[0] * 10).toFixed(1)} cy={(-ab[1] * 10).toFixed(1)} r="7" className="af-pin" />
      </svg>
    </div>
  );
}
