import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Shop items modelled in code (1 unit = 10 cm), used live on the shop page and for the still pictures. */
const std = (color: string, roughness = 0.5, metalness = 0, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...o });
const box = (w: number, h: number, d: number, r: number, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), m); o.position.set(x, y, z); return o; };
const tube = (r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), m); o.position.set(x, y, z); return o; };
// Points must run upwards, or the surface faces inwards.
const lathe = (p: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry((p[0][1] > p[p.length - 1][1] ? [...p].reverse() : p).map(([a, b]) => new THREE.Vector2(a, b)), 72), m);
/** A flat band that follows a box with rounded corners. */
const belt = (w: number, d: number, r: number, h: number, m: THREE.Material, y: number) => { const s = new THREE.Shape(), x = w / 2, z = d / 2; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.absarc(x - r, -z + r, r, -Math.PI / 2, 0); s.lineTo(x, z - r); s.absarc(x - r, z - r, r, 0, Math.PI / 2); s.lineTo(-x + r, z); s.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -z + r); s.absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5); const b = 0.02, o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 12 }), m); o.rotation.x = -Math.PI / 2; o.position.y = y - h / 2 + b; return o; };
const metal = () => std("#c9ced6", 0.24, 1), rubber = () => std("#171b23", 0.75);

const face = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const e = document.createElement("canvas"); e.width = w; e.height = h; draw(e.getContext("2d")!); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const bird = (c: CanvasRenderingContext2D, x: number, y: number, s: number) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.fill(new Path2D("M4 30C30 28 44 40 50 58C56 34 74 18 98 14C84 40 74 66 50 86C44 62 28 42 4 30Z")); c.restore(); };

const make: Record<string, () => THREE.Group> = {
  "cabin-case": () => {
    const g = new THREE.Group(), shell = std("#1f5fae", 0.36, 0, { clearcoat: 0.5, clearcoatRoughness: 0.3 }), dark = rubber(), m = metal();
    g.add(box(3.7, 5.1, 1.92, 0.42, shell)); for (let i = -4; i <= 4; i++) for (const z of [1, -1]) g.add(box(0.17, 4.25, 0.12, 0.05, shell, i * 0.37, 0, z * 0.955));
    g.add(box(3.76, 5.16, 0.1, 0.05, dark)); for (const x of [-1.35, 1.35]) for (const z of [-0.62, 0.62]) { g.add(box(0.32, 0.34, 0.34, 0.08, dark, x, -2.62, z)); const w = tube(0.25, 0.2, dark, x, -2.88, z); w.rotation.z = Math.PI / 2; g.add(w); const hub = tube(0.1, 0.22, m, x, -2.88, z); hub.rotation.z = Math.PI / 2; g.add(hub); }
    for (const x of [-0.72, 0.72]) g.add(tube(0.075, 2.0, m, x, 3.3, -0.6)); g.add(box(1.85, 0.3, 0.36, 0.13, dark, 0, 4.3, -0.6)); g.add(box(1.5, 0.16, 0.3, 0.07, dark, 0, 2.68, 0.25)); g.add(box(0.12, 1.3, 0.34, 0.05, dark, 1.9, 0.2, 0)); g.add(box(0.1, 0.5, 0.44, 0.04, m, 1.89, 1.35, 0));
    return g;
  },
  "packing-cubes": () => {
    const g = new THREE.Group(), dark = rubber(); [["#e6a02c", 3.9, 1.05, 2.9], ["#1f5fae", 3.35, 0.95, 2.5], ["#e8ecf1", 2.6, 0.85, 2.0]].reduce((y, [c, w, h, d], i) => { const b = new THREE.Group(), W = w as number, H = h as number, D = d as number; b.add(box(W, H, D, 0.32, std(c as string, 0.88, 0, { sheen: 0.6, sheenRoughness: 0.6 }))); b.add(box(W * 0.74, 0.05, D * 0.68, 0.02, std(i === 1 ? "#18406f" : "#2a3140", 0.95), 0, H / 2, 0)); b.add(belt(W, D, 0.32, 0.07, dark, H * 0.12)); b.add(box(0.34, 0.09, 0.12, 0.03, metal(), W * 0.22, H * 0.12, D / 2 + 0.05)); b.position.y = y + H / 2; b.rotation.y = [0.06, -0.14, 0.2][i]; g.add(b); return y + H * 0.985; }, -1.5); return g;
  },
  headphones: () => {
    const g = new THREE.Group(), body = std("#e9ecf0", 0.42, 0, { clearcoat: 0.3 }), pad = std("#2a2f39", 0.85), m = metal();
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.17, 20, 90, Math.PI), body); band.scale.set(1, 1.06, 1.9); band.position.y = 0.5; g.add(band); const soft = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.15, 16, 60, Math.PI * 0.62), pad); soft.rotation.z = Math.PI * 0.19; soft.scale.set(1, 1.05, 1.75); soft.position.y = 0.5; g.add(soft);
    for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * 1.92, -0.6, 0); c.rotation.z = s * 0.08; c.add(tube(0.07, 1.5, m, 0, 0.75, 0)); const cup = lathe([[0, 0.5], [0.72, 0.47], [0.98, 0.34], [1.06, 0.1], [1.04, -0.12], [0, -0.12]], body); cup.rotation.z = -s * Math.PI / 2; cup.scale.set(1, 1, 0.86); c.add(cup); const cap = lathe([[0, 0.525], [0.5, 0.52], [0.52, 0.5]], m); cap.rotation.z = -s * Math.PI / 2; c.add(cap); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.29, 22, 60), pad); ring.rotation.y = Math.PI / 2; ring.scale.set(0.86, 1, 1); ring.position.x = -s * 0.3; c.add(ring); const mesh = tube(0.8, 0.06, rubber(), -s * 0.14, 0, 0); mesh.rotation.z = Math.PI / 2; c.add(mesh); g.add(c); } return g;
  },
  "neck-pillow": () => {
    const g = new THREE.Group(), cloth = std("#55708f", 0.95, 0, { sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#a9bfd8") }), arc = Math.PI * 1.56, pts: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const a = -Math.PI / 2 + (Math.PI * 2 - arc) / 2 + (i / 60) * arc; pts.push(new THREE.Vector3(Math.cos(a) * 1.75, 0, -Math.sin(a) * 1.75)); }
    const curve = new THREE.CatmullRomCurve3(pts), t = new THREE.TubeGeometry(curve, 160, 0.86, 40), p = t.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3(); for (let i = 0; i <= 160; i++) { curve.getPointAt(i / 160, c); const k = 0.8 + 0.32 * Math.sin((i / 160) * Math.PI); for (let j = 0; j <= 40; j++) { const n = i * 41 + j; v.fromBufferAttribute(p, n).sub(c).multiplyScalar(k); v.y *= 0.92; p.setXYZ(n, c.x + v.x, c.y + v.y, c.z + v.z); } } t.computeVertexNormals(); g.add(new THREE.Mesh(t, cloth));
    for (const e of [0, 1]) { curve.getPointAt(e, c); const s = new THREE.Mesh(new THREE.SphereGeometry(0.69, 40, 28), cloth); s.scale.y = 0.92; s.position.copy(c); g.add(s); } const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q, i) => q.clone().multiplyScalar(1 + (0.865 * (0.8 + 0.32 * Math.sin((i / 60) * Math.PI))) / 1.75))), 160, 0.022, 8), std("#2b3d55", 0.9)); g.add(seam); g.rotation.x = 0.35; return g;
  },
  flask: () => {
    const g = new THREE.Group(), paint = std("#16634a", 0.5, 0, { clearcoat: 0.25, clearcoatRoughness: 0.6 }), m = metal(), cap = rubber(); g.add(lathe([[0, -2.75], [0.86, -2.75], [0.95, -2.66], [0.97, -2.4], [0.97, 1.15], [0.9, 1.52], [0.72, 1.82], [0.62, 1.94], [0.62, 2.02]], paint)); g.add(lathe([[0.62, 2.0], [0.64, 2.02], [0.64, 2.14], [0.6, 2.16]], m)); g.add(lathe([[0, 2.86], [0.6, 2.86], [0.7, 2.78], [0.72, 2.6], [0.72, 2.18], [0, 2.18]], cap)); g.add(lathe([[0.965, -2.42], [0.985, -2.4], [0.985, -2.3], [0.965, -2.28]], m));
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 14, 40, Math.PI), cap); loop.position.y = 2.8; g.add(loop); const tex = face(512, 512, (c) => { c.fillStyle = "#fff"; bird(c, 96, 96, 320); }), art = new THREE.Mesh(new THREE.CylinderGeometry(0.978, 0.978, 0.9, 40, 1, true, -0.47, 0.94), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5 })); art.position.y = -0.3; g.add(art); return g;
  },
  adapter: () => {
    const g = new THREE.Group(), w = std("#f0f2f5", 0.38, 0, { clearcoat: 0.4 }), k = rubber(), m = metal(); g.add(box(2.5, 2.9, 2.5, 0.42, w, 0, 0, 0)); g.add(belt(2.5, 2.5, 0.42, 0.42, k, -0.72)); const top = tube(0.94, 0.1, k, 0, 1.45, 0); g.add(top); for (const [x, z, r] of [[-0.42, 0.1, 0], [0.42, 0.1, 0], [0, -0.42, 1]]) { const h = box(r ? 0.34 : 0.14, 0.03, r ? 0.16 : 0.46, 0.01, std("#000", 1), x, 1.51, z); g.add(h); }
    for (const x of [-0.5, 0.5]) { const p = tube(0.15, 0.9, m, x, -1.85, 0); g.add(p); } g.add(box(1.7, 0.3, 0.6, 0.12, w, 0, -1.45, 0)); for (const [x, wide] of [[-0.72, 0.36], [0, 0.36], [0.74, 0.5]]) { g.add(box(wide, wide > 0.4 ? 0.24 : 0.14, 0.05, 0.02, std("#0b0e14", 0.6), x, 0.35, 1.25)); } const led = tube(0.05, 0.03, new THREE.MeshBasicMaterial({ color: "#4fb3ff" }), 0, 0.8, 1.25); led.rotation.x = Math.PI / 2; g.add(led); return g;
  },
};
const plan = (from: string, to: string, gb: string, name: string) => () => {
  const g = new THREE.Group(), s = new THREE.Shape(), w = 4.4, h = 2.8, r = 0.26, x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const art = face(1408, 896, (c) => { const q = c.createLinearGradient(0, 0, 1408, 896); q.addColorStop(0, from); q.addColorStop(1, to); c.fillStyle = q; c.fillRect(0, 0, 1408, 896); c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 3; for (let i = 1; i < 9; i++) { c.beginPath(); c.arc(1330, 900, i * 105, 0, 7); c.stroke(); } c.fillStyle = "#fff"; bird(c, 84, 70, 128); c.font = "600 236px 'Host Grotesk Variable', Arial"; c.letterSpacing = "-10px"; c.fillText(gb, 78, 640); c.letterSpacing = "-1px"; c.font = "500 66px 'Host Grotesk Variable', Arial"; c.fillText(name, 88, 780); c.fillStyle = "#e9cf8f"; c.beginPath(); c.roundRect(1120, 90, 200, 158, 30); c.fill(); c.strokeStyle = "rgba(80,60,10,.6)"; c.lineWidth = 5; for (const k of [1, 2]) { c.beginPath(); c.moveTo(1120, 90 + k * 53); c.lineTo(1320, 90 + k * 53); c.stroke(); } c.strokeRect(1184, 126, 72, 86); });
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 16 }), side = std(to, 0.4), front = std("#fff", 0.32, 0, { map: art, clearcoat: 0.8, clearcoatRoughness: 0.12 }); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (geo.attributes.position.getX(i) + w / 2) / w, (geo.attributes.position.getY(i) + h / 2) / h); g.add(new THREE.Mesh(geo, [front, side])); g.rotation.set(-0.1, 0, 0.1); return g;
};
make["esim-asia"] = plan("#0b5cc4", "#0c2a63", "10 GB", "Asia, 12 countries"); make["esim-gulf"] = plan("#12775a", "#0a3b33", "8 GB", "Gulf and Saudi Arabia"); make["esim-world"] = plan("#2a3350", "#0c1222", "10 GB", "World, 90 countries");
export const goods = Object.keys(make);

/** The item, centred and scaled to fit a 2-unit ball, on soft studio light. */
export function makeGood(slug: string) {
  const inner = make[slug](), g = new THREE.Group(), b = new THREE.Box3().setFromObject(inner), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); inner.position.sub(c); g.add(inner); const k = 2 / Math.max(s.x, s.y * 0.92, s.z); g.scale.setScalar(k); return { group: g, floor: (-s.y / 2) * k, width: Math.max(s.x, s.z) * k };
}
