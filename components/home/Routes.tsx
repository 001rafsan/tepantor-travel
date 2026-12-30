"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cx, dayShort, dur, taka } from "@/lib/format";
import { airport, flyMins, km } from "@/lib/places";
import { defaultQuery, lowestSoon, toQuery } from "@/lib/flights";
const Globe = dynamic(() => import("@/components/three/Globe"), { ssr: false });

const codes = ["CXB", "KTM", "BKK", "DXB", "IST", "LHR"];
/** Scrolling moves through six routes. The globe turns, the line is drawn, the fare is real to the search. */
export function Routes() {
  const track = useRef<HTMLDivElement>(null), [on, setOn] = useState(0), [near, setNear] = useState(false), [fares, setFares] = useState<{ price: number; day: string }[]>([]);
  useEffect(() => {
    setFares(codes.map((c) => lowestSoon("DAC", c)));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "900px" }); io.observe(track.current!);
    const f = () => { if (innerWidth < 1024 || !track.current) return; const r = track.current.getBoundingClientRect(), p = -r.top / (r.height - innerHeight); if (p > -0.2 && p < 1.2) setOn(Math.max(0, Math.min(codes.length - 1, Math.floor(p * codes.length)))); };
    addEventListener("scroll", f, { passive: true }); return () => { io.disconnect(); removeEventListener("scroll", f); };
  }, []);
  const jump = (i: number) => {
    if (innerWidth < 1024) return setOn(i);
    const r = track.current!.getBoundingClientRect(), y = scrollY + r.top + (r.height - innerHeight) * ((i + 0.5) / codes.length), l = (window as unknown as { lenis?: { scrollTo: (y: number) => void } }).lenis;
    if (l) l.scrollTo(y); else scrollTo(0, y);
  };
  const rows = useMemo(() => codes.map((c) => { const a = airport(c); return { a, mins: flyMins(km(airport("DAC"), a)) }; }), []);
  return (
    <section ref={track} className="relative mt-24 lg:mt-6 lg:h-[330vh]" aria-label="Routes from Dhaka">
      <div className="grid overflow-clip lg:sticky lg:top-0 lg:h-svh lg:min-h-[660px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="z-10 flex flex-col justify-center max-lg:contents lg:wrap lg:max-w-none lg:pr-0 lg:pl-[max(48px,calc((100vw-1360px)/2+48px))]">
          <h2 className="title-lg max-lg:order-1 max-lg:px-[clamp(16px,3.4vw,48px)]">Where can you go from <i className="place">Dhaka?</i></h2>
          <ul className="mt-8 border-t border-line max-lg:order-3 max-lg:mx-[clamp(16px,3.4vw,48px)]">
            {rows.map(({ a, mins }, i) => (
              <li key={a.code} className="border-b border-line">
                <button type="button" onClick={() => jump(i)} aria-expanded={on === i} className="flex min-h-14 w-full items-center justify-between gap-4 text-left">
                  <span className={cx("text-[21px] font-medium tracking-[-.025em] transition-colors", on !== i && "text-muted")}>{a.city}</span>
                  <span className={cx("num text-[17px] transition-colors", on === i ? "font-medium" : "text-muted")}>{fares[i] ? `from ${taka(fares[i].price)}` : "\u00a0"}</span>
                </button>
                <div className="fold" data-open={on === i}><div><div className="flex flex-wrap items-center justify-between gap-4 pb-5">
                  <p className="text-muted">{a.name}. About {dur(mins)} in the air{fares[i]?.day && `, cheapest around ${dayShort(fares[i].day)}`}.</p>
                  <Link tabIndex={on === i ? 0 : -1} href={"/flights?" + toQuery({ ...defaultQuery(), trip: "oneway", hops: [{ from: "DAC", to: a.code, date: fares[i]?.day || defaultQuery().hops[0].date }] })} className="btn btn-ink btn-sm">See flights<ArrowRight size={16} /></Link>
                </div></div></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative max-lg:order-2 max-lg:mt-4 max-lg:aspect-square max-lg:max-h-[560px] max-lg:w-full lg:-ml-[6vw] lg:-mr-[11vw] lg:top-8">{near && <Globe codes={codes} active={on} />}</div>
      </div>
    </section>
  );
}
