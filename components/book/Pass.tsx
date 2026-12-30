"use client";
import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { Bird } from "@/components/site/Logo";
import { Photo } from "@/components/ui/Photo";
import { airport } from "@/lib/places";
import { airline, clock } from "@/lib/flights";
import { code39 } from "@/lib/code39";
import { dayLong, plural } from "@/lib/format";
import { site } from "@/lib/site";
import type { Booking } from "@/lib/store";

const Bars = ({ code, h = 54 }: { code: string; h?: number }) => { const { bars, width } = code39(code); return <svg role="img" aria-label={`Barcode ${code}`} viewBox={`0 0 ${width} 20`} preserveAspectRatio="none" style={{ height: h }} className="w-full">{bars.map(([x, w], i) => <rect key={i} x={x} width={w} height="20" fill="#0c1222" />)}</svg>; };

/** The ticket you can hold: drag it to turn it, let go and it settles. */
export function Pass({ b }: { b: Booking }) {
  const card = useRef<HTMLDivElement>(null), s = useRef({ x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, held: false, px: 0, py: 0, side: 0, raf: 0 }), [back, setBack] = useState(false);
  const run = () => {
    const k = s.current; if (k.raf) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const f = () => {
      k.vx = (k.vx + (k.tx - k.x) * 0.055) * 0.83; k.vy = (k.vy + (k.ty - k.y) * 0.055) * 0.83; if (calm) { k.x = k.tx; k.y = k.ty; k.vx = k.vy = 0; } k.x += k.vx; k.y += k.vy;
      if (card.current) { card.current.style.transform = `rotateX(${k.x}deg) rotateY(${k.y}deg)`; card.current.style.setProperty("--shine", `${50 + (((k.y % 180) + 180) % 180 - 90) * -0.9}%`); }
      k.raf = Math.abs(k.tx - k.x) + Math.abs(k.ty - k.y) + Math.abs(k.vy) > 0.03 ? requestAnimationFrame(f) : 0;
    }; k.raf = requestAnimationFrame(f);
  };
  useEffect(() => { const k = s.current; k.x = 38; k.y = -150; k.tx = 0; k.ty = 0; run(); return () => { cancelAnimationFrame(k.raf); k.raf = 0; }; }, []);
  const turn = () => { const k = s.current; k.side += 1; k.ty = k.side * 180; k.tx = 0; setBack(k.side % 2 === 1); run(); };
  const g = b.offer?.legs[0], a = g?.segs[0], z = g?.segs[g.segs.length - 1], t = b.travellers[0], name = b.kind === "gift" ? b.facts?.find(([k]) => k === "For")?.[1] : t ? `${t.first} ${t.last}` : b.contact.email;
  const facts: [string, string][] = a ? [["Flight", a.no], ["Boarding", (() => { const [h, m] = clock(a.dep, a.from).time.split(":").map(Number), v = (h * 60 + m - 40 + 1440) % 1440; return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`; })()], ["Seat", b.seats[0] || "At check-in"], ["Class", b.offer!.cabin]] : (b.facts ?? []).slice(0, 4);
  return (
    <div>
      <div className="relative mx-auto max-w-[760px] cursor-grab touch-pan-y select-none [perspective:1500px] active:cursor-grabbing"
        onPointerDown={(e) => { const k = s.current; k.held = true; k.px = e.clientX; k.py = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const k = s.current, r = e.currentTarget.getBoundingClientRect(); if (k.held) { k.ty = k.side * 180 + (e.clientX - k.px) * 0.45; k.tx = Math.max(-35, Math.min(35, (e.clientY - k.py) * -0.25)); } else if (e.pointerType === "mouse") { k.ty = k.side * 180 + ((e.clientX - r.left) / r.width - 0.5) * 16; k.tx = ((e.clientY - r.top) / r.height - 0.5) * -12; } run(); }}
        onPointerUp={() => { const k = s.current; if (!k.held) return; k.held = false; k.side = Math.round(k.ty / 180); k.ty = k.side * 180; k.tx = 0; setBack(Math.abs(k.side) % 2 === 1); run(); }} onPointerLeave={() => { const k = s.current; if (!k.held) { k.ty = k.side * 180; k.tx = 0; run(); } }}>
        <div ref={card} className="pass relative [transform-style:preserve-3d]">
          <div className="pass-face grid overflow-hidden bg-white text-ink sm:grid-cols-[minmax(0,1fr)_210px]">
            <div className="p-5 sm:p-7"><div className="flex items-center justify-between"><span className="flex items-center gap-1.5 text-[18px] font-semibold tracking-[-.04em]"><Bird size={20} />{site.name}</span><span className="text-[15px] text-muted">{a ? airline(a.air).name : b.paid}</span></div>
              {a && z ? <div className="mt-5 flex items-end justify-between gap-4"><div><p className="num text-[clamp(2.6rem,9vw,4.2rem)] font-medium leading-none tracking-[-.05em]">{a.from}</p><p className="mt-1 text-[15px] text-muted">{airport(a.from).city}, {clock(a.dep, a.from).time}</p></div><svg viewBox="0 0 120 30" className="mb-7 w-full max-w-[130px] text-blue" aria-hidden="true"><path d="M4 26C34 2 86 2 116 26" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5" /><path transform="translate(50 -4) scale(.2)" fill="currentColor" d="M4 30C30 28 44 40 50 58C56 34 74 18 98 14C84 40 74 66 50 86C44 62 28 42 4 30Z" /></svg><div className="text-right"><p className="num text-[clamp(2.6rem,9vw,4.2rem)] font-medium leading-none tracking-[-.05em]">{z.to}</p><p className="mt-1 text-[15px] text-muted">{airport(z.to).city}, {clock(z.arr, z.to).time}</p></div></div>
                : <div className="mt-6"><p className="text-[clamp(1.7rem,5vw,2.6rem)] font-medium leading-[1.02] tracking-[-.04em]">{b.title}</p><p className="mt-2 text-muted">{b.sub}</p></div>}
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-4">{facts.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[14px] text-muted">{k}</dt><dd className="num font-medium">{v}</dd></div>)}</dl></div>
            <div className="relative flex flex-col justify-between gap-4 border-line bg-wash p-5 max-sm:border-t-2 max-sm:border-dashed sm:border-l-2 sm:border-dashed sm:p-6"><div><p className="text-[14px] text-muted">{b.kind === "flight" ? "Passenger" : "Booked for"}</p><p className="break-words text-[19px] font-medium leading-tight">{name}</p>{b.people > 1 && <p className="text-[14px] text-muted">and {plural(b.people - 1, "more", "more")}</p>}{b.date && <p className="mt-2 text-[15px] font-medium">{dayLong(b.date)}</p>}</div><div><Bars code={b.ref} /><p className="num mt-1.5 text-center text-[17px] font-semibold tracking-[.16em]">{b.ref}</p></div></div>
          </div>
          <div className="pass-face absolute inset-0 overflow-hidden bg-ink text-white [transform:rotateY(180deg)]"><Photo name={b.photo && b.kind !== "shop" ? b.photo : "clouds"} sizes="760px" className="absolute! inset-0" /><div className="absolute inset-0 bg-ink/60" /><div className="relative flex h-full flex-col justify-between p-6 sm:p-8"><p className="max-w-[24ch] text-[clamp(1.4rem,4vw,2.3rem)] font-medium leading-[1.05] tracking-[-.035em]">{b.kind === "flight" ? "Be at the airport 3 hours before an international flight, 90 minutes before one at home." : b.kind === "shop" ? "Keep this number until the parcel is at your door." : b.kind === "gift" ? "They type this code at checkout. It can be spent in parts." : b.kind === "visa" ? "Say this number when we call about your papers." : "Show the code at the desk. A photo of it is enough."}</p><p className="text-[17px]">Any trouble on the way: <span className="num font-semibold">{site.phone}</span></p></div></div>
        </div>
      </div>
      <p className="mt-5 text-center"><button type="button" onClick={turn} className="inline-flex h-11 items-center gap-2 font-medium"><RotateCw size={17} />{back ? "Show the front" : "Turn it over"}</button></p>
    </div>
  );
}
