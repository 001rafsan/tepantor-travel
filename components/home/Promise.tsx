"use client";
import { useEffect, useRef } from "react";
const text = "We hold your fare while you ask at home. We read your papers before the embassy does. And when a flight is cancelled at two in the morning, a person picks up the phone.";
/** The sentence darkens word by word as it is read. */
export function Promise_() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = [...ref.current!.querySelectorAll("span")]; let raf = 0;
    const f = () => { raf = 0; if (!ref.current) return; const r = ref.current!.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const p = (innerHeight * 0.84 - r.top) / (innerHeight * 0.5 + r.height * 0.5); w.forEach((el, i) => { el.style.opacity = String(Math.min(1, Math.max(0.24, 0.24 + (p * (w.length + 6) - i) * 0.2))); }); };
    const on = () => { raf ||= requestAnimationFrame(f); }; f(); addEventListener("scroll", on, { passive: true }); return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); };
  }, []);
  return <section className="wrap mt-28 lg:mt-44"><p ref={ref} className="mx-auto max-w-[24ch] text-center text-[clamp(1.9rem,4.4vw,4rem)] font-medium leading-[1.08] tracking-[-.04em]">{text.split(" ").map((t, i) => <span key={i}>{t} </span>)}</p></section>;
}
