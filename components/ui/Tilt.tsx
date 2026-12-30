"use client";
import { useRef, type ReactNode } from "react";
import { cx } from "@/lib/format";
/** Leans towards the pointer. Mouse only, so touch scrolling is never disturbed. */
export function Tilt({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const set = (x: number, y: number) => { if (ref.current) ref.current.style.transform = `rotateX(${-y * max}deg) rotateY(${x * max}deg)`; };
  return <div className="[perspective:1100px]" onPointerMove={(e) => { if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const r = e.currentTarget.getBoundingClientRect(); set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); }} onPointerLeave={() => set(0, 0)}><div ref={ref} className={cx("transition-transform duration-300 ease-out will-change-transform", className)}>{children}</div></div>;
}
