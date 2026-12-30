"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SearchBox } from "@/components/search/SearchBox";
import { airport } from "@/lib/places";
import { photos } from "@/lib/photos";
import { base } from "@/lib/base";
const Sky = dynamic(() => import("@/components/three/Sky"), { ssr: false });

const places = ["Kathmandu", "Bangkok", "Cox's Bazar", "Istanbul", "Makkah", "Bali", "Singapore", "London"];

/** The place name rolls over letter by letter, and follows the search once someone picks a route. */
function Place({ name }: { name: string }) {
  return (
    <span className="roll" key={name}><span className="sr-only">{name}</span>
      <i aria-hidden="true" className="place">{[...name].map((c, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{c === " " ? "\u00a0" : c}</span>)}</i>
    </span>
  );
}

export function Hero() {
  const track = useRef<HTMLElement>(null), copy = useRef<HTMLDivElement>(null), peak = useRef<HTMLDivElement>(null), veil = useRef<HTMLDivElement>(null), progress = useRef(0);
  const [n, setN] = useState(0), [route, setRoute] = useState<[string, string] | null>(null), [front, setFront] = useState(false), [fly, setFly] = useState(false);
  useEffect(() => {
    // The photo and the search come first; the 3D starts once the browser is idle.
    const go = () => setFly(true), id = "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 400);
    return () => { if ("cancelIdleCallback" in window) cancelIdleCallback(id as number); else clearTimeout(id); };
  }, []);
  useEffect(() => { if (route || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t = setInterval(() => { if (!document.hidden && scrollY < innerHeight) setN((x) => (x + 1) % places.length); }, 3400); return () => clearInterval(t); }, [route]);
  useEffect(() => {
    let raf = 0;
    const f = () => {
      raf = 0; if (!track.current) return; // the page may be leaving
      const room = innerWidth < 1024 ? track.current.offsetHeight * 0.8 : Math.max(1, track.current.offsetHeight - innerHeight), p = Math.min(1, Math.max(0, scrollY / room)); progress.current = p;
      if (scrollY > innerHeight * 2.2) return;
      copy.current!.style.transform = `translate3d(0, ${p * -90}px, 0)`; copy.current!.style.opacity = String(1 - Math.max(0, p - 0.15) * 1.9);
      peak.current!.style.transform = `translate3d(0, ${p * 5}%, 0) scale(${1 + p * 0.09})`; veil.current!.style.transform = `translate3d(0, ${(1 - p) * 62}%, 0)`; veil.current!.style.opacity = String(Math.min(1, p * 1.8));
    };
    const on = () => { raf ||= requestAnimationFrame(f); };
    f(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on); return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  const from = route ? airport(route[0]).city : "Dhaka", to = route ? airport(route[1]).city : places[n], p = photos.hero;
  return (
    <section ref={track} className="relative lg:h-[168svh]" aria-label="Search">
      <div className="hero-sky relative flex min-h-svh flex-col lg:sticky lg:top-0 lg:h-svh lg:min-h-[640px] lg:overflow-clip">
        <div className="absolute inset-0 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} aria-hidden="true" className="far-cloud" style={{ "--c": i } as React.CSSProperties} />)}
          <div className="absolute inset-0" style={{ zIndex: front ? 3 : 1 }}>{fly && <Sky progress={progress} onClear={setFront} />}</div>
          <div ref={peak} className="hero-peak absolute z-2 will-change-transform">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${base}/photos/hero-front-1600.webp`} srcSet={`${base}/photos/hero-front-1600.webp 1600w, ${base}/photos/hero-front-2560.webp 2560w`} sizes="(max-width: 900px) 1200px, 100vw" width={p?.w ?? 3} height={p?.h ?? 2} alt={p?.alt ?? ""} fetchPriority="high" className="h-auto w-full max-w-none" />
          </div>
          <div ref={veil} aria-hidden="true" className="absolute inset-0 z-4 bg-[linear-gradient(to_top,#fff_18%,rgba(255,255,255,.88)_44%,rgba(255,255,255,0)_100%)] opacity-0" />
        </div>
        <div ref={copy} className="wrap relative z-10 pt-[calc(72px+clamp(20px,5.2svh,64px))] text-center text-white will-change-transform">
          <h1 className="text-[clamp(2.9rem,6.5vw,6.75rem)] max-sm:leading-[.98]"><span className="max-sm:block">{from} to </span><Place name={to} /></h1>
          <p className="mx-auto mt-4 max-w-[46ch] text-[clamp(1rem,1.3vw,1.2rem)] font-medium text-white">Flights, hotels, visas and whole holidays. Booked in one place, looked after by people you can call.</p>
        </div>
        <div className="wrap relative z-20 mt-auto pt-[34svh] pb-6 lg:pt-8"><SearchBox onRoute={(a, b) => setRoute([a, b])} /></div>
      </div>
    </section>
  );
}
