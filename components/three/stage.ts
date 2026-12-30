import * as THREE from "three";

export type Stage = { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; size: { w: number; h: number }; calm: boolean; draw: () => void; stop: () => void; /** Hold the first frame until this is done. */ wait: (job: Promise<unknown>) => void; /** Decoded and sent to the graphics card before the first frame. */ texture: (url: string, color?: boolean) => { map: THREE.Texture; done: Promise<void> } };

/**
 * One canvas with a render loop that only runs while it can be seen.
 * Nothing is drawn until textures and shaders are ready, so the page never stops to wait for them; then it fades in.
 * Returns null where 3D is not available; the page is complete without it.
 */
export function stage(host: HTMLElement, fov: number, frame: (dt: number, t: number) => void, onSize?: (w: number, h: number) => void): Stage | null {
  // A fresh canvas each time: a new renderer must never inherit the old one's GL state.
  const canvas = document.createElement("canvas"); canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .7s";
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  host.appendChild(canvas);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 2000), size = { w: 1, h: 1 }, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setClearColor(0, 0); renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  const jobs: Promise<unknown>[] = []; let ready = false, gone = false, queue: Promise<unknown> = Promise.resolve();
  let seen = false, raf = 0, last = 0, clock = 0, ratio = Math.min(devicePixelRatio, 1.6), slow = 0;
  const draw = () => { if (ready) renderer.render(scene, camera); };
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; clock += dt;
    // If a slow machine cannot keep up, lower the resolution once or twice instead of stuttering.
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 45 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.75); slow = 0; fit(); }
    frame(dt, clock); draw();
  };
  const run = () => { const on = ready && seen && !document.hidden; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  const fit = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; size.w = w; size.h = h; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); onSize?.(w, h); };
  const ro = new ResizeObserver(() => { fit(); draw(); }), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { rootMargin: "80px" });
  const wait = (job: Promise<unknown>) => { jobs.push(job.catch(() => {})); };
  const texture = (url: string, color = false) => {
    const map = new THREE.Texture(); map.flipY = false; if (color) map.colorSpace = THREE.SRGBColorSpace;
    const image = fetch(url).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" }));
    // One upload at a time, with room for a frame in between.
    const done = (queue = queue.then(async () => { const bmp = await image; if (gone) return; map.image = bmp; map.needsUpdate = true; renderer.initTexture(map); await new Promise((r) => setTimeout(r, 30)); })) as Promise<void>;
    wait(done); return { map, done };
  };
  const start = async () => { await Promise.all(jobs); if (gone) return; fit(); await renderer.compileAsync(scene, camera); if (gone) return; ready = true; frame(0, 0); draw(); canvas.style.opacity = "1"; run(); };
  queueMicrotask(() => { if (gone) return; ro.observe(canvas); io.observe(canvas); void start(); });
  document.addEventListener("visibilitychange", run);
  return { renderer, scene, camera, size, calm, draw, wait, texture, stop: () => { gone = true; cancelAnimationFrame(raf); raf = 0; ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", run); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); } };
}
