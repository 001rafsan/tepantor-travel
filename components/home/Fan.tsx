"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { cx, taka } from "@/lib/format";
import { holidays, kinds, type Holiday } from "@/lib/holidays";
import { useSwing } from "./useSwing";

const abroad = holidays.filter((h) => h.country !== "Bangladesh");
export function Fan() {
  const [kind, setKind] = useState("All"), list = kind === "All" ? abroad : holidays.filter((h) => h.kinds.includes(kind as never));
  return (
    <section className="mt-28 overflow-clip lg:mt-36" aria-label="Holidays">
      <div className="wrap text-center"><h2 className="title-lg">Holidays, already worked out</h2><p className="mx-auto mt-3 max-w-[52ch] text-[18px] text-muted">Flights, hotel, transfers and the visa in one price. Change any part of it before you pay.</p>
        <div className="noscroll -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 md:justify-center">{["All", ...kinds].map((k) => <button key={k} type="button" className="chip shrink-0" aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>)}</div></div>
      <Cards key={kind} list={list} />
    </section>
  );
}
function Cards({ list }: { list: Holiday[] }) {
  const n = list.length, { host, front, next, show, bind } = useSwing(n, (el, d) => {
    const w = el.offsetWidth, a = Math.abs(d), x = Math.sign(d) * (a < 1 ? a * 0.86 : 0.86 + (a - 1) * 0.72) * w;
    el.style.transform = `translate3d(calc(-50% + ${x}px), ${Math.min(a, 3) * 26}px, ${-a * 150}px) rotateY(${Math.max(-2, Math.min(2, d)) * -13}deg)`;
    el.style.zIndex = String(40 - Math.round(a * 4)); el.style.opacity = String(a > 2.9 ? Math.max(0, 3.4 - a) * 2 : 1); el.style.visibility = a > 3.4 ? "hidden" : "visible";
    (el.querySelector("[data-more]") as HTMLElement).style.opacity = String(Math.max(0, 1 - a * 1.7)); (el.querySelector("[data-dim]") as HTMLElement).style.opacity = String(Math.min(0.42, a * 0.2));
  }, { loop: n > 5, step: 280 });
  return (
    <div className="rise">
      <div {...bind} tabIndex={0} role="group" aria-roledescription="carousel" aria-label="Holidays, use the arrow keys" className="relative mt-10 h-[min(128vw,560px)] cursor-grab touch-pan-y select-none overflow-clip [perspective:1500px] active:cursor-grabbing">
        <div ref={host} className="absolute inset-0 [transform-style:preserve-3d]">
          {list.map((h, i) => (
            <article key={h.slug} onClick={() => i !== front && show(i)} className="absolute left-1/2 top-1 h-[calc(100%-70px)] w-[min(76vw,360px)] overflow-hidden rounded-[22px] bg-ink text-white shadow-[0_30px_50px_-24px_rgba(12,18,34,.55)] will-change-transform">
              <Photo name={h.photo} sizes="400px" className="absolute! inset-0" />
              <div className="absolute inset-0 bg-[url(../public/fx/foot.webp)] bg-[length:100%_100%]" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex items-end justify-between gap-3"><h3 className="text-[25px] leading-[1.08]!">{h.name}</h3></div>
                <p className="num mt-2 font-medium">{h.days} days, {taka(h.price)}</p>
                <div data-more><p className="mt-2 text-[15px] text-white/85">{h.line}</p><Link href={"/holidays/" + h.slug} tabIndex={i === front ? 0 : -1} className="btn btn-white mt-4 w-full">See the plan</Link></div>
              </div>
              <div data-dim className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
            </article>
          ))}
        </div>
      </div>
      <div className={cx("wrap flex items-center justify-center gap-4", n < 2 && "invisible")}><button type="button" onClick={() => next(-1)} disabled={n <= 5 && front === 0} aria-label="Previous holiday" className="round-btn"><ArrowLeft size={19} /></button><Link href="/holidays" className="link px-3 font-medium">All {holidays.length} holidays</Link><button type="button" onClick={() => next(1)} disabled={n <= 5 && front === n - 1} aria-label="Next holiday" className="round-btn"><ArrowRight size={19} /></button></div>
    </div>
  );
}
