"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Bird } from "@/components/site/Logo";
import { cx, taka } from "@/lib/format";
import { visas } from "@/lib/visas";

const picks = ["thailand", "malaysia", "uae", "saudi-arabia", "united-kingdom", "switzerland"].map((s) => visas.find((v) => v.slug === s)!);
const inks = ["#1c4fa0", "#8a2432", "#0f6b48", "#6a3a86", "#1b3a63", "#9a4b12"];
/** A passport that opens as the page scrolls. Picking a country stamps it. */
export function Passport() {
  const ref = useRef<HTMLElement>(null), cover = useRef<HTMLDivElement>(null), book = useRef<HTMLDivElement>(null), [on, setOn] = useState(0), v = picks[on];
  useEffect(() => {
    let raf = 0, cur = 0, seen = false; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect(), t = calm ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.72 - r.top) / (innerHeight * 0.62))); cur += (t - cur) * (calm ? 1 : 0.12);
      cover.current!.style.transform = `rotateY(${-cur * 168}deg)`; book.current!.style.transform = `translateX(${cur * (innerWidth < 1024 ? 50 : 25)}%) rotateX(${18 - cur * 6}deg) rotateY(${-26 + cur * 16}deg) rotateZ(${4 - cur * 5}deg)`;
      raf = seen ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(tick); }); io.observe(ref.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section ref={ref} className="mx-2 mt-28 overflow-clip rounded-[28px] bg-ink text-white lg:mx-4 lg:mt-44" aria-label="Visa">
      <div className="wrap grid items-center gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:py-24">
        <div>
          <h2 className="title-lg">Which stamp do you need?</h2><p className="mt-5 max-w-[46ch] text-[18px] text-white/75">Pick a country. You see the papers for your kind of work, the time it takes and what it costs, before you hand us anything.</p>
          <ul className="mt-8 border-t border-white/15">{picks.map((x, i) => <li key={x.slug} className="border-b border-white/15"><button type="button" aria-pressed={i === on} onClick={() => setOn(i)} className="flex min-h-14 w-full items-center justify-between gap-4 text-left"><span className={cx("text-[20px] font-medium tracking-[-.02em] transition-[opacity,transform] duration-300", i === on ? "translate-x-1" : "opacity-60 hover:opacity-100")}>{x.country}</span><span className={cx("text-[15px]", i === on ? "text-white" : "text-white/60")}>{x.days}</span></button></li>)}</ul>
          <div className="mt-8 flex flex-wrap gap-3"><Link href={"/visa/" + v.slug} className="btn btn-white">Papers for {v.country.replace(" (Schengen)", "")}<ArrowRight size={17} /></Link><Link href="/visa" className="btn border-white/35 [--rise:#fff] hover:text-ink">All countries</Link></div>
        </div>
        <div aria-hidden="true" className="relative mx-auto grid h-[300px] w-full sm:h-[420px] max-w-[640px] place-items-center [perspective:1400px] lg:h-[500px]">
          <div ref={book} className="relative h-[min(54vw,372px)] w-[min(38vw,264px)] [transform-style:preserve-3d]">
            <div className="absolute -inset-x-6 -bottom-8 top-10 rounded-[40px] bg-black/50 blur-2xl [transform:translateZ(-30px)]" />
            <div className="absolute inset-0 rounded-l-[5px] rounded-r-[16px] bg-[#173d33] [transform:translateZ(-6px)]" />
            <div className="absolute inset-y-[5px] left-0 right-[5px] rounded-r-[13px] bg-[#e6ebe4] [transform:translateZ(-3px)]" />
            <div className="visa-page absolute inset-y-[5px] left-0 right-[6px] overflow-hidden rounded-r-[13px] p-3 text-ink sm:p-6">
              <p className="text-[14px] text-ink/60">Visas</p>
              <div key={v.slug} className="stamp absolute left-1/2 top-[43%] grid size-[min(30vw,196px)] place-items-center rounded-full border-[3px] text-center sm:border-[5px]" style={{ color: inks[on], borderColor: "currentColor" }}>
                <div className="grid size-[min(27vw,168px)] place-items-center rounded-full border-2 border-current"><div><p className="text-[clamp(11px,2.9vw,14px)] font-semibold">{v.type}</p><p className="my-1 max-w-[150px] text-[clamp(15px,4vw,21px)] font-semibold leading-[1.02] tracking-[-.03em]">{v.country.replace(" (Schengen)", "")}</p><p className="text-[clamp(11px,2.9vw,14px)] font-semibold">{v.stay}</p></div></div>
              </div>
              <p className="num absolute bottom-2.5 left-3 text-[12px] sm:bottom-5 sm:left-6 sm:text-[14px] text-ink/70">{v.fee ? `Embassy ${taka(v.fee)}` : "No embassy fee"}<br />We charge {taka(v.service)}</p>
            </div>
            <div ref={cover} className="absolute inset-0 origin-left [transform-style:preserve-3d]">
              <div className="absolute inset-0 grid place-items-center rounded-l-[5px] rounded-r-[16px] bg-[url(../public/fx/cover.webp)] bg-[length:100%_100%] text-[#d9bf7a] [backface-visibility:hidden]"><div className="flex h-full flex-col items-center justify-between py-5 sm:py-10"><p className="text-[16px] sm:text-[19px] font-medium tracking-[.02em]">Tepantor</p><Bird size={104} className="max-sm:size-16" /><p className="text-[18px] font-medium sm:text-[23px]">Passport</p></div></div>
              <div className="visa-page absolute inset-0 rounded-l-[16px] rounded-r-[5px] border-[5px] border-[#173d33] p-3 text-ink sm:p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]"><p className="text-[14px] text-ink/60">Bring this one</p><p className="mt-1 text-[clamp(14px,3.9vw,21px)] font-medium leading-tight sm:mt-2 tracking-[-.02em]">6 months left on it, 2 empty pages, your name spelled the way it is on the ticket.</p></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
