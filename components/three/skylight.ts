import * as THREE from "three";

/**
 * Soft light from a sky that only changes from top to bottom, for scene.environment.
 * three.js can make this from an image, but compiling the shaders for that holds up the page for about a
 * second on a small laptop. A sky with no left or right is simple enough to work out here in a few milliseconds.
 * The texture has the layout PMREMGenerator uses in three r188: a cube whose smaller levels are rougher.
 */
export function skyLight(stops: [number, string][]) {
  const rgb = stops.map(([p, c]) => { const o = new THREE.Color(c).getRGB({ r: 0, g: 0, b: 0 } as THREE.RGB, THREE.SRGBColorSpace); return [p, o.r, o.g, o.b]; });
  const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)), N = 256, sky = new Float32Array(N * 3);
  // Colour by height: index 0 looks straight down, the last straight up.
  for (let i = 0; i < N; i++) { const p = Math.acos((i / (N - 1)) * 2 - 1) / Math.PI; let k = 0; while (k < rgb.length - 2 && p > rgb[k + 1][0]) k++; const a = rgb[k], b = rgb[k + 1], t = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0] || 1))); for (let c = 0; c < 3; c++) sky[i * 3 + c] = lin(a[c + 1] + (b[c + 1] - a[c + 1]) * t); }
  const sizes = [64, 32, 16, 8, 4], last = 3, half = THREE.DataUtils.toHalfFloat;
  const level = (lod: number) => {
    const rough = lod >= last ? 1 : 1 - Math.sqrt(1 - lod / last), a2 = Math.pow(rough, 4); if (!rough) return sky;
    // Average the sky over the spread of a surface this rough (GGX, seen head on).
    const out = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const y = (i / (N - 1)) * 2 - 1, s = Math.sqrt(1 - y * y); let r = 0, g = 0, b = 0, sum = 0; for (let u = 0; u < 40; u++) { const th = ((u + 0.5) / 40) * (Math.PI / 2), ct = Math.cos(th), st = Math.sin(th), h2 = (1 + ct) / 2, d = h2 * (a2 - 1) + 1, w = (ct * st) / (d * d); for (let v = 0; v < 12; v++) { const j = Math.round(((y * ct + s * st * Math.cos(((v + 0.5) / 12) * Math.PI) + 1) / 2) * (N - 1)) * 3; r += sky[j] * w; g += sky[j + 1] * w; b += sky[j + 2] * w; sum += w; } } out[i * 3] = r / sum; out[i * 3 + 1] = g / sum; out[i * 3 + 2] = b / sum; } return out;
  };
  const faces = sizes.map((n, lod) => {
    const table = level(lod); return [0, 1, 2, 3, 4, 5].map((f) => { const data = new Uint16Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = ((x + 0.5) / n) * 2 - 1, v = ((y + 0.5) / n) * 2 - 1, up = f === 2 ? 1 : f === 3 ? -1 : -v, q = ((up / Math.sqrt(1 + u * u + v * v) + 1) / 2) * (N - 1), i = Math.floor(q), t = q - i, j = Math.min(N - 1, i + 1), o = (y * n + x) * 4; for (let c = 0; c < 3; c++) data[o + c] = half(table[i * 3 + c] * (1 - t) + table[j * 3 + c] * t); data[o + 3] = half(1); } return new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.HalfFloatType); });
  });
  const t = new THREE.CubeTexture(faces[0] as unknown as HTMLImageElement[]); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = false;
  t.mipmaps = faces.slice(1).map((image, i) => ({ image, width: sizes[i], height: sizes[i] })) as unknown as typeof t.mipmaps;
  (t as unknown as { isPMREMTexture: boolean }).isPMREMTexture = true; t.needsUpdate = true; return t;
}
