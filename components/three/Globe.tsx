"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { airport, type Airport } from "@/lib/places";
import { makePlane } from "./plane";
import { skyLight } from "./skylight";
import { stage } from "./stage";
import { base } from "@/lib/base";

const at = (p: { lat: number; lon: number }, r = 1) => { const a = (p.lat * Math.PI) / 180, o = (p.lon * Math.PI) / 180; return new THREE.Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r); };
class Arc extends THREE.Curve<THREE.Vector3> {
  private w: number; private top: number;
  constructor(private a: THREE.Vector3, private b: THREE.Vector3) { super(); this.w = a.angleTo(b); this.top = 0.035 + this.w * 0.17; }
  getPoint(t: number, out = new THREE.Vector3()) {
    const s = Math.sin(this.w) || 1; out.copy(this.a).multiplyScalar(Math.sin((1 - t) * this.w) / s).addScaledVector(this.b, Math.sin(t * this.w) / s);
    return out.multiplyScalar(1.004 + this.top * Math.sin(Math.PI * t));
  }
}

/** Daylight Earth. Turns to show the active route from Dhaka, draws its line and flies the plane along it. */
export default function Globe({ codes, active }: { codes: string[]; active: number }) {
  const ref = useRef<HTMLDivElement>(null), names = useRef<HTMLDivElement>(null), now = useRef(active); now.current = active;
  useEffect(() => {
    const home = airport("DAC"), ends = codes.map(airport), from = at(home), earth = new THREE.Group(), q = new THREE.Quaternion(), start = new THREE.Quaternion();
    let far = 4.5, wide = 1, shown = -1, go = 0, spin = 0, drag = 0, tilt = 0, held = false, px = 0, py = 0;
    const st = stage(ref.current!, 30, (dt, t) => step(dt, t), (w, h) => { wide = innerWidth >= 1024 ? Math.max(1, 1.15 / (w / h)) : w / h < 0.9 ? 1.08 / Math.max(0.72, w / h) : 1; });
    if (!st) return;
    const { scene, camera, calm } = st; camera.position.set(0, 0, 4.5);
    scene.environment = skyLight([[0, "#ffffff"], [0.5, "#dfeaf6"], [1, "#9db4cc"]]); scene.environmentIntensity = 0.7;
    const sun = new THREE.DirectionalLight("#fff6e8", 2.7); sun.position.set(-3, 3.2, 4); scene.add(sun); scene.add(earth);
    const tex = (n: string, color = false) => { const x = st.texture(`${base}/tex/${n}.webp`, color).map; x.anisotropy = 8; return x; };
    const ball = new THREE.SphereGeometry(1, 96, 64); ball.rotateY(-Math.PI / 2);
    earth.add(new THREE.Mesh(ball, new THREE.MeshStandardMaterial({ map: tex("earth", true), roughnessMap: tex("earth-rough"), roughness: 0.95, bumpMap: tex("earth-bump"), bumpScale: 2.2, metalness: 0 })));
    const sky = new THREE.Mesh(ball, new THREE.MeshStandardMaterial({ color: "#fff", alphaMap: tex("earth-clouds"), transparent: true, depthWrite: false, opacity: 0.5, roughness: 1 })); sky.scale.setScalar(1.012); earth.add(sky);
    const rim = new THREE.Mesh(new THREE.SphereGeometry(1.0, 64, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: { c: { value: new THREE.Color("#8cc3f2") } },
      vertexShader: "varying vec3 n; varying vec3 e; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }",
      fragmentShader: "uniform vec3 c; varying vec3 n; varying vec3 e; void main(){ float k = clamp(-dot(n, e), 0., 1.); float a = smoothstep(0., .5, k); gl_FragColor = vec4(c, a * a * a * .36); }" })); rim.scale.setScalar(1.1); scene.add(rim);

    const blue = new THREE.MeshBasicMaterial({ color: "#ffb020", toneMapped: false }), faint = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.34, toneMapped: false });
    const SEG = 120, arcs = ends.map((e) => { const curve = new Arc(from, at(e)); return { curve, len: from.angleTo(at(e)), thin: new THREE.Mesh(new THREE.TubeGeometry(curve, 72, 0.0018, 5), faint), line: new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, 0.0052, 8), blue) }; });
    arcs.forEach((a) => { a.line.visible = false; earth.add(a.thin, a.line); });
    const dot = new THREE.SphereGeometry(0.011, 16, 12), dotM = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), homeM = new THREE.MeshBasicMaterial({ color: "#f4a41c", toneMapped: false });
    const put = (p: Airport, m: THREE.Material, k = 1) => { const x = new THREE.Mesh(dot, m); x.position.copy(at(p, 1.004)); x.scale.setScalar(k); earth.add(x); };
    put(home, homeM, 1.5); ends.forEach((e) => put(e, dotM));
    const jet = makePlane("Tepantor", 0.5), craft = new THREE.Group(); craft.add(jet.group);  earth.add(craft);

    const face = (i: number) => { const mid = arcs[i].curve.getPoint(0.5).normalize(), up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4().lookAt(mid, new THREE.Vector3(), up); return new THREE.Quaternion().setFromRotationMatrix(m).invert(); };
    const tags = [...names.current!.children] as HTMLElement[], spots = [home, ...ends].map((p) => at(p, 1.01)), p = new THREE.Vector3(), n = new THREE.Vector3(), up = new THREE.Vector3(), m = new THREE.Matrix4(), side = new THREE.Vector3();
    earth.quaternion.copy(face(0));
    const show = (i: number) => { if (shown >= 0) arcs[shown].line.visible = false; shown = i; go = calm ? 1 : 0; arcs[i].line.visible = true; start.copy(earth.quaternion); q.copy(face(i)); spin = 0; drag = 0; tilt = 0; };
    const user = new THREE.Quaternion(), eul = new THREE.Euler();
    const step = (dt: number, t: number) => {
      if (now.current !== shown) show(now.current);
      spin = Math.min(1, spin + dt / 1.5); const k = calm ? 1 : 1 - Math.pow(1 - spin, 4);
      if (!held) { drag *= 1 - dt * 1.4; tilt *= 1 - dt * 1.4; }
      earth.quaternion.slerpQuaternions(start, q, k).premultiply(user.setFromEuler(eul.set(tilt, drag + (calm ? 0 : Math.sin(t * 0.22) * 0.05), 0)));
      go = Math.min(1, go + dt / 2.6); const e = go < 0.5 ? 2 * go * go : 1 - Math.pow(-2 * go + 2, 2) / 2, { curve, line } = arcs[shown];
      line.geometry.setDrawRange(0, Math.floor(e * SEG) * 8 * 6);
      const long = Math.min(1, arcs[shown].len / 1.1); far += ((4 + long * 0.55) * wide - far) * Math.min(1, dt * 1.8); camera.position.z = far; craft.scale.setScalar(0.0032 + long * 0.0026);
      curve.getPoint(Math.min(0.985, e * 0.985), p); curve.getPoint(Math.min(1, e * 0.985 + 0.015), n); up.copy(p).normalize();
      craft.position.copy(p).addScaledVector(up, 0.012); n.sub(p).normalize(); side.crossVectors(up, n).normalize(); up.crossVectors(n, side); craft.quaternion.setFromRotationMatrix(m.makeBasis(side, up, n)); jet.spin(dt); sky.rotation.y += dt * 0.004;
      tags.forEach((el, i) => {
        p.copy(spots[i]).applyQuaternion(earth.quaternion); const seen = p.z > 0.28 && (i === 0 || i - 1 === shown); p.project(camera);
        el.style.opacity = seen ? "1" : "0"; el.style.transform = `translate(${((p.x + 1) / 2) * st.size.w}px, ${((1 - p.y) / 2) * st.size.h}px)`;
      });
    };
    const el = ref.current!, down = (e: PointerEvent) => { held = true; px = e.clientX; py = e.clientY; el.setPointerCapture(e.pointerId); }, move = (e: PointerEvent) => { if (!held) return; drag += (e.clientX - px) * 0.005; tilt = Math.max(-0.6, Math.min(0.6, tilt + (e.clientY - py) * 0.004)); px = e.clientX; py = e.clientY; }, off = () => { held = false; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", off); el.addEventListener("pointercancel", off);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", off); el.removeEventListener("pointercancel", off); jet.dispose(); earth.traverse((o) => { const x = o as THREE.Mesh; x.geometry?.dispose(); }); st.stop(); };
  }, [codes]);
  return (
    <>
      <div ref={ref} aria-hidden="true" className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing" />
      <div ref={names} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {["DAC", ...codes].map((c, i) => <span key={c} className="absolute left-0 top-0 transition-opacity duration-300"><span className={"absolute left-3 whitespace-nowrap rounded-full bg-white px-3 py-1 text-[14px] font-medium text-ink shadow-md " + (i ? "-top-10" : "top-2")}>{airport(c).city}</span></span>)}
      </div>
    </>
  );
}
