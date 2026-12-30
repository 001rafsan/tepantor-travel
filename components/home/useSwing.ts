"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Drag, arrows and keys for a row of cards that move on a spring.
 * `paint` gets each card and its distance from the front, every frame, until everything rests.
 */
export function useSwing(count: number, paint: (el: HTMLElement, d: number, i: number) => void, { loop = false, step = 260 } = {}) {
  const host = useRef<HTMLDivElement>(null), s = useRef({ at: 0, v: 0, to: 0, raf: 0, last: 0, x: 0, from: 0, held: false, moved: 0 }), draw = useRef(paint); draw.current = paint;
  const [front, setFront] = useState(0);
  const wrap = (n: number) => ((n % count) + count) % count;
  const render = useCallback(() => {
    const { at } = s.current; [...(host.current?.children ?? [])].forEach((el, i) => { let d = i - at; if (loop) { d = ((d % count) + count) % count; if (d > count / 2) d -= count; } draw.current(el as HTMLElement, d, i); });
    setFront(loop ? wrap(Math.round(at)) : Math.max(0, Math.min(count - 1, Math.round(at))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, loop]);
  const kick = useCallback(() => {
    const k = s.current; if (k.raf) return; k.last = performance.now();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.032, (now - k.last) / 1000)); k.last = now;
      if (calm) { k.at = k.to; k.v = 0; } else for (let i = 0; i < 2; i++) { k.v += ((k.to - k.at) * 120 - k.v * 20) * (dt / 2); k.at += k.v * (dt / 2); }
      const done = !k.held && Math.abs(k.to - k.at) < 0.0008 && Math.abs(k.v) < 0.002; if (done) k.at = k.to;
      render(); k.raf = done ? 0 : requestAnimationFrame(tick);
    };
    k.raf = requestAnimationFrame(tick);
  }, [render]);
  const go = useCallback((n: number) => { s.current.to = loop ? n : Math.max(0, Math.min(count - 1, n)); kick(); }, [count, kick, loop]);
  const next = useCallback((d: number) => go(Math.round(s.current.to) + d), [go]);
  /** Bring card i to the front by the shorter way round. */
  const show = useCallback((i: number) => { let d = i - wrap(Math.round(s.current.to)); if (loop) { if (d > count / 2) d -= count; if (d < -count / 2) d += count; } go(Math.round(s.current.to) + d);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, go, loop]);
  useEffect(() => { const k = s.current; k.at = k.to = 0; k.v = 0; render(); const f = () => render(); addEventListener("resize", f); return () => { removeEventListener("resize", f); cancelAnimationFrame(k.raf); k.raf = 0; }; }, [render]);
  const bind = {
    onPointerDown: (e: React.PointerEvent) => { if (e.button) return; const k = s.current; k.held = true; k.x = e.clientX; k.from = k.to; k.moved = 0; },
    onPointerMove: (e: React.PointerEvent) => { const k = s.current; if (!k.held) return; const dx = e.clientX - k.x; k.moved = Math.max(k.moved, Math.abs(dx)); if (k.moved > 6 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId); let t = k.from - dx / step; if (!loop) t = Math.max(-0.35, Math.min(count - 0.65, t)); k.to = t; kick(); },
    onPointerUp: () => { const k = s.current; if (!k.held) return; k.held = false; go(Math.round(k.to + Math.sign(k.to - k.from) * (Math.abs(k.to - k.from) > 0.12 ? 0.35 : 0))); },
    onPointerCancel: () => { s.current.held = false; go(Math.round(s.current.to)); },
    onClickCapture: (e: React.MouseEvent) => { if (s.current.moved > 6) { e.preventDefault(); e.stopPropagation(); s.current.moved = 0; } },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "ArrowRight") { e.preventDefault(); next(1); } if (e.key === "ArrowLeft") { e.preventDefault(); next(-1); } },
  };
  return { host, front, next, show, bind };
}
