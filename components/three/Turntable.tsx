"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { makeGood } from "./goods";
import { stage } from "./stage";

/** One item on a turntable: drag to look around it. `still` holds the pose used for the shop pictures. */
export default function Turntable({ slug, still }: { slug: string; still?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let yaw = -0.55, pitch = 0.16, vy = 0, held = false, px = 0, py = 0, idle = 0, a = 0;
    const st = stage(ref.current!, 26, (dt) => { if (!held) { idle += dt; yaw += vy * dt; vy *= 1 - dt * 2.6; if (idle > 1.2 && !st!.calm && !still) yaw += dt * 0.35; pitch += (0.16 - pitch) * dt * 1.4; } a = Math.min(1, a + dt * 1.8); pose(); }, (w, h) => { if (st) { st.camera.position.set(0, 0.35, w / h < 1 ? 6.6 / (w / h) : 6.4); st.camera.lookAt(0, 0, 0); } });
    if (!st) return; const { scene, renderer, camera } = st, pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(); scene.environment = pm.fromScene(room, 0.04).texture; scene.environmentIntensity = 0.62; pm.dispose(); camera.position.set(0, 0.35, 6.4); camera.lookAt(0, 0, 0);
    const key = new THREE.DirectionalLight("#fff", 2.3); key.position.set(3, 5, 4); scene.add(key); const { group, floor, width } = makeGood(slug), hold = new THREE.Group(); hold.add(group); scene.add(hold);
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, q = x.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, "rgba(12,18,34,.5)"); q.addColorStop(1, "rgba(12,18,34,0)"); x.fillStyle = q; x.fillRect(0, 0, 128, 128);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(width * 1.5, width * 1.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); shade.rotation.x = -Math.PI / 2; shade.position.y = floor - 0.02; scene.add(shade);
    st.wait(document.fonts.load("600 40px 'Host Grotesk Variable'"));
    if (still) (window as unknown as { shot: () => string }).shot = () => { pose(); st.draw(); return renderer.domElement.toDataURL("image/png"); };
    const pose = () => { const k = still ? 1 : 1 - Math.pow(1 - a, 3); hold.rotation.set(pitch, yaw - (1 - k) * 1.6, 0); hold.scale.setScalar(0.86 + 0.14 * k); };
    const el = ref.current!, down = (e: PointerEvent) => { held = true; idle = 0; px = e.clientX; py = e.clientY; el.setPointerCapture(e.pointerId); }, move = (e: PointerEvent) => { if (!held) return; const d = (e.clientX - px) * 0.011; yaw += d; vy = d * 40; pitch = Math.max(-0.5, Math.min(0.8, pitch + (e.clientY - py) * 0.007)); px = e.clientX; py = e.clientY; }, up = () => { held = false; idle = 0; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); for (const t of [m.material].flat() as THREE.MeshStandardMaterial[]) { t.map?.dispose(); t.dispose(); } } }); st.stop(); };
  }, [slug, still]);
  return <div ref={ref} className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing" />;
}
