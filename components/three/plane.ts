import * as THREE from "three";

/**
 * The Tepantor airliner, built from measurements of a single-aisle jet (1 unit = 1 metre).
 * Nose points to +Z, up is +Y. No model file to download.
 */
const R = 1.98, NOSE = 21, TAIL = -22;

const bodyAt = (z: number) => {
  const n = NOSE - z, t = z - TAIL;
  if (n < 6.4) { const q = 1 - n / 6.4; return { r: Math.max(0.02, R * Math.pow(1 - Math.pow(q, 2.15), 0.62)), y: -0.62 * q * q }; }
  if (t < 13.5) { const q = 1 - t / 13.5, r = R * (1 - 0.88 * Math.pow(q, 1.55)); return { r, y: (R - r) * 0.86 }; }
  return { r: R, y: 0 };
};

const loft = (rings: THREE.Vector3[][], uv: (i: number, j: number) => [number, number], close = false) => {
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [], n = rings[0].length;
  rings.forEach((ring, i) => ring.forEach((p, j) => { pos.push(p.x, p.y, p.z); uvs.push(...uv(i, j)); }));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  if (close) for (const i of [0, rings.length - 1]) { const o = i * n; for (let j = 1; j < n - 2; j++) idx.push(...(i ? [o, o + j, o + j + 1] : [o, o + j + 1, o + j])); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};

/** Closed airfoil outline, trailing edge to trailing edge, chord 1. */
const foil = (() => {
  const top: [number, number][] = [], low: [number, number][] = [], N = 14;
  for (let i = 0; i <= N; i++) {
    const x = (1 - Math.cos((Math.PI * i) / N)) / 2;
    const t = 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4), c = 0.16 * x * (1 - x);
    top.push([x, t + c]); low.push([x, -t + c]);
  }
  return [...top.reverse(), ...low.slice(1)];
})();
type Sec = { at: [number, number, number]; chord: number; thick: number; up?: number };
/** Wing-like surface through sections. `up` turns the section's thickness direction (1 = fin). */
const surface = (secs: Sec[], side: 1 | -1) => {
  const g = loft(secs.map((s) => foil.map(([x, t]) => {
    const h = t * s.thick * s.chord, k = s.up ?? 0;
    return new THREE.Vector3(side * (s.at[0] - h * k), s.at[1] + h * (1 - k), s.at[2] - x * s.chord);
  })), (i, j) => [foil[j][0], i / (secs.length - 1)], true);
  if (side < 0) { const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } }
  g.computeVertexNormals();
  return g;
};

const canvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement("canvas"); el.width = w; el.height = h; draw(el.getContext("2d")!);
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const BLUE = "#0b5cc4", INK = "#0c1222";
const livery = (name: string) => canvas(4096, 1024, (c) => {
  const W = 4096, H = 1024, L = NOSE - TAIL, X = (z: number) => ((NOSE - z) / L) * W; // nose on the left
  c.fillStyle = "#f7f9fb"; c.fillRect(0, 0, W, H);
  // Rear third in the brand blue, cut on a slant that wraps the body.
  for (const flip of [0, 1]) {
    c.save(); if (flip) { c.translate(0, H); c.scale(1, -1); }
    c.fillStyle = BLUE; c.beginPath(); c.moveTo(X(-8.2), 0); c.lineTo(X(-12.6), H / 2); c.lineTo(W, H / 2); c.lineTo(W, 0); c.fill();
    c.fillStyle = "#f4a41c"; c.beginPath(); c.moveTo(X(-7.5), 0); c.lineTo(X(-11.9), H / 2); c.lineTo(X(-12.6), H / 2); c.lineTo(X(-8.2), 0); c.fill();
    // Belly
    c.fillStyle = "rgba(150,162,178,.55)"; c.fillRect(X(16), 0, X(-14) - X(16), 96);
    // Doors
    c.strokeStyle = "rgba(20,30,50,.42)"; c.lineWidth = 3;
    for (const z of [14.6, 5.4, -3.6, -15.6]) { c.beginPath(); c.roundRect(X(z), 214, 74, 150, 14); c.stroke(); }
    // Cabin windows
    for (let z = 13.2; z > -14.6; z -= 0.62) {
      if (Math.abs(z - 5) < 0.75 || Math.abs(z + 4) < 0.75) continue;
      c.fillStyle = "rgba(110,122,140,.5)"; c.beginPath(); c.roundRect(X(z) - 14, 292, 28, 46, 12); c.fill();
      c.fillStyle = "#1a2436"; c.beginPath(); c.roundRect(X(z) - 10, 297, 20, 36, 9); c.fill();
    }
    // Panel joints
    c.strokeStyle = "rgba(40,55,80,.13)"; c.lineWidth = 2;
    for (const z of [16.6, 10.2, 2.2, -5.8, -10.4, -17]) { c.beginPath(); c.moveTo(X(z), 0); c.lineTo(X(z), H / 2); c.stroke(); }
    c.restore();
  }
  // The name reads correctly from both sides.
  c.fillStyle = INK; c.font = "600 168px 'Host Grotesk Variable', Arial, sans-serif"; c.textBaseline = "middle";
  c.save(); c.translate(X(13), 636); c.textAlign = "left"; c.letterSpacing = "-4px"; c.fillText(name, 0, -8); c.restore();
  c.save(); c.translate(X(13), 388); c.rotate(Math.PI); c.textAlign = "right"; c.letterSpacing = "-4px"; c.fillText(name, 0, -8); c.restore();
  // Cockpit glass
  c.fillStyle = "#111a2a";
  for (const m of [-1, 1]) for (const [a, b, d, e] of [[2, 30, 0, 14], [34, 74, 1, 20], [78, 116, 6, 30]]) {
    const y = H / 2, x0 = X(18.75), w = 74;
    c.beginPath(); c.moveTo(x0 + d, y + m * a); c.lineTo(x0 + e, y + m * b); c.lineTo(x0 + w + e * 1.5, y + m * (b * 0.93)); c.lineTo(x0 + w + d, y + m * a * 0.93); c.closePath(); c.fill();
  }
});

const wingSkin = () => canvas(512, 1024, (c) => {
  c.fillStyle = "#d9dfe6"; c.fillRect(0, 0, 512, 1024);
  c.fillStyle = "#eef1f4"; c.fillRect(0, 0, 46, 1024);
  c.strokeStyle = "rgba(40,52,72,.5)"; c.lineWidth = 3;
  const line = (...p: number[]) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  line(48, 0, 48, 1024); line(376, 20, 376, 900); for (const y of [20, 330, 620, 900]) line(376, y, 512, y);
  c.strokeStyle = "rgba(40,52,72,.22)"; for (const y of [150, 330, 480, 620, 760]) line(48, y, 376, y); for (const x of [150, 280]) line(x, 0, x, 1024);
});
const finSkin = () => canvas(512, 1024, (c) => {
  c.fillStyle = BLUE; c.fillRect(0, 0, 512, 1024);
  c.fillStyle = "#fff"; mark(c, 262, 560, 330);
  c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 4; c.beginPath(); c.moveTo(395, 0); c.lineTo(395, 1024); c.stroke();
});
/** The bird from the logo, two strokes of a wing. Drawn upside down because v runs up the fin. */
const mark = (c: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  c.save(); c.translate(x, y); c.scale(s / 100, -s / 100); c.translate(-50, -50);
  c.beginPath(); c.moveTo(4, 30); c.bezierCurveTo(30, 28, 44, 40, 50, 58); c.bezierCurveTo(56, 34, 74, 18, 98, 14); c.bezierCurveTo(84, 40, 74, 66, 50, 86); c.bezierCurveTo(44, 62, 28, 42, 4, 30); c.fill(); c.restore();
};

const lathe = (pts: [number, number][], seg = 40) => { const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg); g.rotateX(Math.PI / 2); return g; };

export type Plane = { group: THREE.Group; spin: (dt: number) => void; dispose: () => void };

export function makePlane(name = "Tepantor", detail = 1): Plane {
  const group = new THREE.Group(), fans: THREE.Object3D[] = [];
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => { const x = new THREE.Mesh(g, m); parent.add(x); return x; };
  const paint = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial({ roughness: 0.34, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.18, ...o });
  const white = paint({ color: "#f5f7f9" }), skin = paint({ map: wingSkin(), roughness: 0.42, clearcoat: 0.35 });
  const chrome = new THREE.MeshStandardMaterial({ color: "#d8dde3", metalness: 0.95, roughness: 0.2 }), dark = new THREE.MeshStandardMaterial({ color: "#1b212b", metalness: 0.5, roughness: 0.55, side: THREE.DoubleSide });

  // Body
  const rings: THREE.Vector3[][] = [], zs: number[] = [], M = Math.round(48 * detail), S = Math.round(56 * detail);
  for (let i = 0; i <= S; i++) { const k = i / S; zs.push(k < 0.4 ? NOSE - 7 * Math.pow(k / 0.4, 2) : NOSE - 7 - (NOSE - 7 - TAIL) * ((k - 0.4) / 0.6)); }
  zs.forEach((z) => { const { r, y } = bodyAt(z), ring: THREE.Vector3[] = []; for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI * 2; ring.push(new THREE.Vector3(Math.sin(a) * r, y - Math.cos(a) * r * 1.03, z)); } rings.push(ring); });
  add(loft(rings, (i, j) => [(NOSE - zs[i]) / (NOSE - TAIL), 1 - j / M], true), paint({ map: livery(name), side: THREE.DoubleSide }));
  const belly = add(new THREE.SphereGeometry(1, 28, 18), paint({ color: "#c3cbd5" })); belly.scale.set(1.9, 1.0, 6.4); belly.position.set(0, -1.45, 1.4);

  for (const s of [1, -1] as const) {
    add(surface([
      { at: [1.0, -0.95, 5.9], chord: 7.5, thick: 0.13 }, { at: [6.4, -0.42, 3.05], chord: 4.55, thick: 0.115 }, { at: [11.8, 0.16, 0.35], chord: 3.0, thick: 0.105 }, { at: [16.6, 0.72, -2.1], chord: 1.75, thick: 0.1 },
    ], s), skin);
    add(surface([
      { at: [16.6, 0.72, -2.1], chord: 1.75, thick: 0.1 }, { at: [17.25, 0.98, -2.45], chord: 1.45, thick: 0.1, up: 0.35 }, { at: [17.6, 1.6, -2.85], chord: 1.15, thick: 0.1, up: 0.8 }, { at: [17.85, 3.1, -3.75], chord: 0.55, thick: 0.1, up: 1 },
    ], s), paint({ color: BLUE }));
    add(surface([{ at: [0.3, 1.05, -16.2], chord: 3.7, thick: 0.1 }, { at: [6.2, 1.62, -19.6], chord: 1.5, thick: 0.09 }], s), white);

    // Engine
    const pod = new THREE.Group(); pod.position.set(s * 5.75, -1.95, 5.2); group.add(pod);
    add(lathe([[1.02, 1.9], [1.16, 2.02], [1.24, 1.86], [1.33, 1.1], [1.33, 0.1], [1.22, -1.1], [1.02, -2.1], [0.97, -2.1], [1.0, -1.2]]), white, pod);
    add(lathe([[1.0, 1.78], [1.04, 1.98], [1.13, 2.05], [1.22, 1.94], [1.27, 1.68]]), chrome, pod);
    add(lathe([[1.0, 1.8], [0.98, 1.2], [0.98, 0.7]]), dark, pod);
    add(lathe([[0.78, -1.4], [0.7, -2.4], [0.5, -2.95], [0.46, -2.9], [0.3, -2.7], [0.02, -3.6]]), chrome, pod);
    const fan = new THREE.Group(); fan.position.z = 1.15; pod.add(fan); fans.push(fan);
    const blade = new THREE.BoxGeometry(0.2, 0.74, 0.03); blade.translate(0, 0.6, 0); blade.rotateY(0.6);
    const blades = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: "#69727f", metalness: 0.8, roughness: 0.35 }), 20), m4 = new THREE.Matrix4();
    for (let i = 0; i < 20; i++) blades.setMatrixAt(i, m4.makeRotationZ((i / 20) * Math.PI * 2)); fan.add(blades);
    add(lathe([[0, 0.55], [0.12, 0.4], [0.27, 0.05], [0.3, -0.1]], 24), new THREE.MeshStandardMaterial({ color: "#2b323d", metalness: 0.6, roughness: 0.4 }), fan);
    const wall = add(new THREE.CircleGeometry(0.99, 32), new THREE.MeshBasicMaterial({ color: "#0a0d13" }), pod); wall.position.z = 0.72;
    const pylon = add(new THREE.BoxGeometry(0.28, 1.0, 3.6), white); pylon.position.set(s * 5.75, -0.72, 3.3); pylon.rotation.x = -0.1;
    // Flap track fairings
    for (const [x, y, z] of [[4.6, -0.9, -1.4], [8.4, -0.42, -1.5], [11.6, -0.02, -2.3]]) { const f = add(new THREE.SphereGeometry(1, 12, 8), skin); f.scale.set(0.14, 0.2, 1.25); f.position.set(s * x, y, z); }
  }
  const fin = surface([{ at: [0, 1.55, -13.6], chord: 6.4, thick: 0.1, up: 1 }, { at: [0, 2.6, -15.2], chord: 5.0, thick: 0.1, up: 1 }, { at: [0, 8.1, -19.9], chord: 2.2, thick: 0.09, up: 1 }], 1);
  add(fin, paint({ map: finSkin(), side: THREE.DoubleSide }));

  return {
    group,
    spin: (dt) => fans.forEach((f) => { f.rotation.z += dt * 14; }),
    dispose: () => group.traverse((o) => { const x = o as THREE.Mesh; if (!x.isMesh) return; x.geometry.dispose(); for (const m of [x.material].flat() as THREE.MeshPhysicalMaterial[]) { m.map?.dispose(); m.dispose(); } }),
  };
}
