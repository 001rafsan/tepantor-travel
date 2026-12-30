"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { photos } from "@/lib/photos";
import { taka } from "@/lib/format";
import { useSwing } from "./useSwing";

const spots = [
  { photo: "sajek", name: "Sajek", line: "Stand above the clouds before breakfast.", how: "Night bus to Khagrachhari, then an open jeep", price: 9800, href: "/holidays?kind=Inside+Bangladesh" },
  { photo: "coxs", name: "Cox's Bazar", line: "Moon boats, red crabs and 120 km of sand.", how: "1 hour by air", price: 16900, href: "/holidays/coxs-bazar-weekend" },
  { photo: "sylhet", name: "Sreemangal", line: "Walk through tea until you want a cup.", how: "4 hours by train", price: 12800, href: "/holidays/tea-country" },
  { photo: "sundar2", name: "Sundarbans", line: "Two nights on a boat, very quiet.", how: "Train or air to Khulna, then by river", price: 14500, href: "/holidays/sundarbans-boat" },
  { photo: "ratargul", name: "Ratargul", line: "A forest you cross in a small boat.", how: "45 min by air to Sylhet, then by car", price: 11200, href: "/holidays?kind=Inside+Bangladesh" },
  { photo: "bandarban", name: "Bandarban", line: "Hill roads, waterfalls and a night under stars.", how: "Night bus, about 8 hours", price: 10900, href: "/holidays?kind=Inside+Bangladesh" },
].filter((s) => photos[s.photo]);

/** Places wait in line, the next one a little further back and softer, and step up when you swipe. */
export function Runway() {
  const { host, front, next, show, bind } = useSwing(spots.length, (el, d) => {
    const w = el.offsetWidth, back = Math.max(0, d), off = Math.min(0, d), k = Math.pow(0.8, back) * (1 - off * 0.12);
    el.style.transform = `translate3d(${-w * 0.78 * (1 - Math.pow(0.8, back)) * 2.35 - off * w * 1.25}px, 0, 0) scale(${k})`;
    el.style.zIndex = String(50 - Math.round(d * 4)); el.style.opacity = String(d < -0.02 ? Math.max(0, 1 + d * 1.35) : 1); el.style.visibility = d < -0.95 ? "hidden" : "visible";
    (el.querySelector("[data-soft]") as HTMLElement).style.opacity = String(Math.min(1, back * 0.55)); (el.querySelector("[data-veil]") as HTMLElement).style.opacity = String(Math.min(0.86, back * 0.2));
  }, { step: 300 });
  const s = spots[front];
  return (
    <section className="mt-24 overflow-clip lg:mt-32" aria-label="Inside Bangladesh">
      <div className="wrap text-center"><h2 className="title-lg">The long weekend</h2><p className="mt-3 text-[18px] text-muted">Closer than you think. Swipe through the line.</p></div>
      <div className="wrap mt-10 grid items-end gap-x-16 gap-y-8 lg:mt-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div {...bind} tabIndex={0} role="group" aria-roledescription="carousel" aria-label="Places inside Bangladesh, use the arrow keys" className="relative h-[min(118vw,560px)] cursor-grab touch-pan-y select-none rounded-xl active:cursor-grabbing">
          <div ref={host} className="absolute inset-0">
            {spots.map((p, i) => (
              <div key={p.photo} onClick={() => i !== front && show(i)} className="absolute bottom-9 right-[4%] h-[calc(100%-56px)] w-[min(62vw,380px)] origin-bottom will-change-transform lg:right-[6%]">
                <Photo name={p.photo} sizes="400px" className="size-full rounded-[20px]" />
                <div data-soft className="absolute inset-0 overflow-hidden rounded-[20px] opacity-0"><div className="size-full scale-110 bg-cover bg-center" style={{ backgroundImage: `url(${photos[p.photo].tiny})` }} /></div>
                <div data-veil className="absolute inset-0 rounded-[20px] bg-white opacity-0" />
                <div aria-hidden="true" className="absolute -bottom-6 left-[4%] h-8 w-[92%] bg-[url(../public/fx/floor.webp)] bg-[length:100%_100%]" />
              </div>
            ))}
          </div>
        </div>
        <div className="pb-9" aria-live="polite">
          <div key={s.name} className="rise"><h3 className="text-[clamp(2.2rem,3.6vw,3.1rem)] leading-none!"><i className="place">{s.name}</i></h3><p className="mt-4 text-[19px]">{s.line}</p><p className="mt-1 text-muted">{s.how}</p><p className="num mt-5 text-[22px] font-medium">From {taka(s.price)}</p></div>
          <div className="mt-6 flex items-center gap-3"><Link href={s.href} className="btn btn-ink">See the trip</Link>
            <button type="button" onClick={() => next(-1)} disabled={front === 0} aria-label="Previous place" className="round-btn"><ArrowLeft size={19} /></button><button type="button" onClick={() => next(1)} disabled={front === spots.length - 1} aria-label="Next place" className="round-btn"><ArrowRight size={19} /></button></div>
        </div>
      </div>
    </section>
  );
}
