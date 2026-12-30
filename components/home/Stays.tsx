"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Photo } from "@/components/ui/Photo";
import { taka } from "@/lib/format";
import { fromPrice, hotel } from "@/lib/hotels";

const picks = [["jhinuk-shore", "lg:h-[520px]", 0], ["ubud-paddy-villas", "lg:h-[400px]", 90], ["galata-terrace", "lg:h-[460px]", 36]] as const;
export function Stays() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger); const mm = gsap.matchMedia(ref);
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => { gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => gsap.fromTo(el, { y: +el.dataset.drift! }, { y: -+el.dataset.drift! * 0.4, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } })); });
    return () => mm.revert();
  }, []);
  return (
    <section ref={ref} className="wrap mt-28 grid gap-10 lg:mt-40 lg:grid-cols-[minmax(0,.9fr)_minmax(0,2fr)]" aria-label="Hotels">
      <div className="lg:flex lg:flex-col lg:justify-between lg:pb-16"><div><h2 className="title-lg">Rooms we would book for our own parents</h2><p className="mt-5 max-w-[38ch] text-[18px] text-muted">Every hotel shows how far the walk is, whether the food is halal, and the last day you can cancel for free.</p></div><Link href="/hotels" className="btn btn-ink mt-8 self-start">Look at hotels</Link></div>
      <div className="grid items-start gap-5 sm:grid-cols-3">
        {picks.map(([slug, h, drift]) => { const x = hotel(slug)!; return (
          <Link key={slug} href={"/hotels/" + slug} data-drift={drift} className="group block"><Photo name={x.photo} sizes="(min-width: 640px) 300px, 92vw" className={"h-[300px] rounded-[20px] " + h} imgClass="transition-transform duration-1000 ease-[var(--ease-out-soft)] group-hover:scale-[1.06]" />
            <h3 className="mt-4 text-[20px] group-hover:text-blue">{x.name}</h3><p className="text-muted">{x.place}, {x.country}</p><p className="num mt-1 font-medium">From {taka(fromPrice(x))} a night</p></Link>); })}
      </div>
    </section>
  );
}
