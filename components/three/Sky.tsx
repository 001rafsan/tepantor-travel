"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { makePlane } from "./plane";
import { skyLight } from "./skylight";
import { stage } from "./stage";
import { base } from "@/lib/base";

/**
 * The hero flight. The airliner climbs out from behind the ridge, holds beside the headline,
 * and passes the camera when the page is scrolled. `progress` runs 0 to 1 over the hero.
 */
export default function Sky({ progress, onClear }: { progress: React.RefObject<number>; onClear: (front: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null), clear = useRef(onClear); clear.current = onClear;
  useEffect(() => {
    let rest = 0, mx = 0, my = 0, sx = 0, sy = 0, s = 0, front = false, dead = false, wide = true;
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    let path = new THREE.CatmullRomCurve3([v(0, 0, 0), v(0, 0, 1)]);
    const layout = (w: number, h: number) => {
      wide = w / h > 1.05;
      const hold = wide ? v(15.5 * Math.min(2, w / h), 3.2, -98) : v(7, 5.5, -118);
      path = new THREE.CatmullRomCurve3([v(wide ? 150 : 60, -16, -470), v(wide ? 122 : 46, 4, -350), v(wide ? 70 : 26, 8.5, -205), hold, v(wide ? -9 : -4, 4.2, -44), v(-19, 5.5, -14), v(-46, 13, 26)], false, "centripetal");
    };
    const st = stage(ref.current!, 34, (dt, t) => {
      rest = Math.min(1, rest + dt / 3.6);
      s += (progress.current - s) * Math.min(1, dt * 7); sx += (mx - sx) * dt * 2.2; sy += (my - sy) * dt * 2.2;
      place(st!.calm ? 1 : 1 - Math.pow(1 - rest, 3), s, st!.calm ? 0 : t, dt);
    }, layout);
    if (!st) return;
    const { scene, camera } = st, plane = makePlane();
    scene.environment = skyLight([[0, "#2b5f98"], [0.38, "#7fb0dc"], [0.49, "#e9f1f8"], [0.52, "#b9aa98"], [0.7, "#7d6350"], [1, "#4d3b2f"]]); scene.environmentIntensity = 0.95;
    const sun = new THREE.DirectionalLight("#fff3df", 3.4); sun.position.set(60, 55, 45); scene.add(sun);
    const holder = new THREE.Group(); holder.add(plane.group); scene.add(holder);

    // Near clouds only: they rise over the camera as you scroll, until the page is white. Far ones are plain images behind the canvas.
    const puffs: { m: THREE.Sprite; z: number; x: number; y: number }[] = [];
    const { map: tex, done } = st.texture(`${base}/tex/puffs.webp`, true); st.wait(done.then(() => {
      if (dead) return;
      for (let i = 0; i < 9; i++) {
        const map = tex.clone(); map.repeat.set(0.5, 0.5); map.offset.set((i % 2) * 0.5, i % 4 < 2 ? 0.5 : 0); map.needsUpdate = true;
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })); m.scale.set(34, 15, 1); scene.add(m);
        puffs.push({ m, z: -34 - i * 7, x: ((i * 37) % 60) - 30, y: -20 - ((i * 13) % 9) });
      }
    }));
    const a = new THREE.Vector3(), b = new THREE.Vector3(), HOLD = 0.5;
    const place = (r: number, sc: number, t: number, dt: number) => {
      const u = r * HOLD + sc * (1 - HOLD) * 1.02, e = Math.min(0.999, u);
      path.getPoint(e, a); path.getPoint(Math.min(1, e + 0.02), b);
      holder.position.copy(a); holder.position.y += Math.sin(t * 0.85) * 0.42 * r; holder.position.x += Math.sin(t * 0.5) * 0.35 * r;
      b.y -= (b.y - a.y) * 0.35; b.add(holder.position).sub(a); holder.up.set(0, 1, 0); holder.lookAt(b);
      plane.group.rotation.set(-0.045 + Math.sin(t * 0.7) * 0.008, 0, (1 - r) * -0.34 + 0.1 + Math.sin(t * 0.6) * 0.03 + sc * 0.42);
      if (!st.calm) plane.spin(dt);
      camera.position.set(sx * 1.6, -sy * 0.9, 0); camera.lookAt(sx * 0.6, 0, -84); if (sc > 0.5) camera.position.x += Math.sin(t * 40) * 0.05 * Math.max(0, 1 - Math.abs(sc - 0.72) * 6);
      const f = r > 0.72 && holder.position.y > -2; if (f !== front) { front = f; clear.current(f); }
      for (const p of puffs) {
        const span = 90, x = ((((p.x + t * 0.9 + span / 2) % span) + span) % span) - span / 2;
        p.m.position.set(x, p.y + sc * 27, p.z); p.m.material.opacity = Math.min(1, Math.max(0, sc * 2.6 - 0.25)) * Math.min(1, (span / 2 - Math.abs(x)) / 14);
      }
    };
    const move = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", move, { passive: true });
    if (process.env.NODE_ENV !== "production") (window as unknown as Record<string, unknown>).__sky = { st, plane, holder, set: (r: number) => { rest = r; } };
    document.fonts?.ready.then(() => { if (!dead) st.draw(); });
    return () => { dead = true; removeEventListener("pointermove", move); plane.dispose(); puffs.forEach((p) => { p.m.material.map?.dispose(); p.m.material.dispose(); }); tex.dispose(); st.stop(); };
  }, [progress]);
  return <div ref={ref} aria-hidden="true" className="absolute inset-0" />;
}
