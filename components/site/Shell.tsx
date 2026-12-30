"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { load, useStore } from "@/lib/store";
import { Header } from "./Header";
import { Login } from "./Login";

gsap.registerPlugin(ScrollTrigger);

/** Smooth scrolling, one clock for every scroll effect, and the small message at the bottom. */
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), note = useStore((s) => s.note);
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return;
    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -96 } });
    const tick = (t: number) => lenis.raf(t * 1000), stop = () => lenis.stop(), go = () => lenis.start();
    lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    addEventListener("scroll-lock", stop); addEventListener("scroll-free", go);
    (window as unknown as { lenis?: Lenis }).lenis = lenis;
    return () => { removeEventListener("scroll-lock", stop); removeEventListener("scroll-free", go); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  useEffect(() => { (window as unknown as { lenis?: Lenis }).lenis?.scrollTo(0, { immediate: true, force: true }); const t = setTimeout(() => ScrollTrigger.refresh(), 300); return () => clearTimeout(t); }, [path]);
  return (
    <>
      <a href="#main" className="btn btn-ink fixed left-4 top-3 z-[80] -translate-y-24 focus:translate-y-0">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Login />
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4">{note && <p key={note.id} className="pop rounded-full bg-ink px-6 py-3.5 text-white shadow-xl">{note.text}</p>}</div>
    </>
  );
}
