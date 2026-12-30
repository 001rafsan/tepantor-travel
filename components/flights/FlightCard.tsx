"use client";
import { useState } from "react";
import { Briefcase, ChevronDown, Luggage, Utensils } from "lucide-react";
import { cx, dayLong, dur, taka } from "@/lib/format";
import { airport } from "@/lib/places";
import { airline, clock, type Leg, type Offer } from "@/lib/flights";

export const Tile = ({ code, size = 44 }: { code: string; size?: number }) => <span aria-hidden="true" className="num grid shrink-0 place-items-center rounded-[12px] font-semibold text-white" style={{ background: airline(code).tone, width: size, height: size, fontSize: size * 0.36 }}>{code}</span>;

function LegRow({ leg }: { leg: Leg }) {
  const a = leg.segs[0], b = leg.segs[leg.segs.length - 1], x = clock(a.dep, a.from), y = clock(b.arr, b.to), plus = Math.round((Date.parse(y.day) - Date.parse(x.day)) / 864e5);
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
      <div><p className="num text-[24px] font-medium leading-tight tracking-[-.03em]">{x.time}</p><p className="text-[15px] text-muted">{a.from}</p></div>
      <div className="text-center"><p className="num text-[14px] text-muted">{dur(leg.mins)}</p>
        <div className="relative my-1.5 h-[9px]"><span className="absolute inset-x-0 top-1/2 h-px bg-[#8b95a5]" /><span className="absolute left-0 top-0 size-[9px] rounded-full border-2 border-ink bg-white" /><span className="absolute right-0 top-0 size-[9px] rounded-full bg-ink" />{leg.segs.slice(1).map((s, i) => <span key={i} className="absolute top-0 size-[9px] -translate-x-1/2 rounded-full border-2 border-white bg-sun outline outline-1 outline-sun" style={{ left: `${((s.dep - a.dep) / (b.arr - a.dep)) * 100}%` }} />)}</div>
        <p className="truncate text-[14px]">{leg.stops ? <>{leg.stops === 1 ? "1 stop" : `${leg.stops} stops`}, <span className="text-muted">{leg.segs.slice(1).map((s) => airport(s.from).city).join(", ")}</span></> : <span className="text-ok">Direct</span>}</p></div>
      <div className="text-right"><p className="num text-[24px] font-medium leading-tight tracking-[-.03em]">{y.time}{plus > 0 && <sup className="ml-0.5 text-[13px] font-medium text-bad" title={`Arrives ${plus} day later`}>+{plus}</sup>}</p><p className="text-[15px] text-muted">{b.to}</p></div>
    </div>
  );
}

export function Itinerary({ legs }: { legs: Leg[] }) {
  return (
    <div className="grid gap-8">{legs.map((leg, k) => (
      <div key={k}><p className="mb-3 font-medium">{airport(leg.segs[0].from).city} to {airport(leg.segs[leg.segs.length - 1].to).city}, {dayLong(clock(leg.segs[0].dep, leg.segs[0].from).day)}</p>
        <ol>{leg.segs.map((s, i) => { const a = clock(s.dep, s.from), b = clock(s.arr, s.to), prev = leg.segs[i - 1]; return (
          <li key={i}>
            {prev && <p className="my-3 ml-[72px] rounded-lg bg-[#fdf3e0] px-3 py-2 text-[15px]">Change planes in {airport(s.from).city}. You have {dur(Math.round((s.dep - prev.arr) / 6e4))}.</p>}
            <div className="grid grid-cols-[56px_16px_minmax(0,1fr)] gap-x-0">
              <span className="num font-medium">{a.time}</span><span className="relative flex justify-center"><span className="mt-2 size-2.5 rounded-full border-2 border-ink bg-white" /><span className="absolute bottom-[-8px] top-[18px] w-px bg-[#8b95a5]" /></span><span className="pl-3">{airport(s.from).city} <span className="text-muted">{airport(s.from).name} ({s.from})</span></span>
              <span /><span className="relative flex justify-center"><span className="absolute inset-y-[-8px] w-px bg-[#8b95a5]" /></span><span className="py-3 pl-3 text-[15px] text-muted">{airline(s.air).name} {s.no}, {s.craft}, {dur(s.mins)}</span>
              <span className="num font-medium">{b.time}</span><span className="flex justify-center"><span className="mt-2 size-2.5 rounded-full bg-ink" /></span><span className="pl-3">{airport(s.to).city} <span className="text-muted">{airport(s.to).name} ({s.to})</span></span>
            </div>
          </li>); })}</ol></div>))}</div>
  );
}

export function FlightCard({ o, open, onOpen, onChoose }: { o: Offer; open: boolean; onOpen: () => void; onChoose: () => void }) {
  const [tab, setTab] = useState(0), l = airline(o.air);
  return (
    <article className={cx("card overflow-hidden transition-[border-color,box-shadow] duration-300", open ? "border-ink shadow-[0_18px_40px_-24px_rgba(12,18,34,.4)]" : "hover:border-[#9aa4b2]")}>
      <div className="grid gap-x-8 gap-y-4 p-5 md:grid-cols-[170px_minmax(0,1fr)_170px] md:items-center">
        <div className="flex items-center gap-3"><Tile code={o.air} /><div className="min-w-0"><h3 className="text-[16px] leading-tight!">{l.name}</h3><p className="num text-[14px] text-muted">{o.legs[0].segs[0].no}</p></div></div>
        <div className="grid gap-4">{o.legs.map((g, i) => <LegRow key={i} leg={g} />)}</div>
        <div className="flex items-center justify-between gap-3 border-line max-md:border-t max-md:pt-4 md:flex-col md:items-stretch md:border-l md:pl-6"><div><p className="num text-[23px] font-medium leading-tight tracking-[-.03em]">{taka(o.total)}</p>{o.seats < 5 && <p className="text-[14px] font-medium text-bad">{o.seats === 1 ? "Last seat" : `${o.seats} seats left`}</p>}</div><button type="button" onClick={onChoose} className="btn btn-ink btn-sm">Choose</button></div>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line px-5 text-[15px]">
        <span className="flex items-center gap-1.5 text-muted"><Luggage size={16} />{o.bag} kg</span><span className="flex items-center gap-1.5 text-muted"><Briefcase size={16} />7 kg cabin</span>{o.meal && <span className="flex items-center gap-1.5 text-muted max-sm:hidden"><Utensils size={16} />Meal</span>}<span className={o.refundable ? "text-ok" : "text-muted"}>{o.refundable ? "Refund for a fee" : "No refund"}</span>
        <button type="button" aria-expanded={open} onClick={onOpen} className="ml-auto flex h-12 items-center gap-1.5 font-medium">Details<ChevronDown size={18} className={cx("transition-transform duration-300", open && "rotate-180")} /></button>
      </div>
      <div className="fold" data-open={open}><div><div className="border-t border-line p-5">
        <div role="tablist" className="mb-5 flex gap-2">{["Your flights", "Bags", "Changes and refund"].map((t, i) => <button key={t} role="tab" type="button" aria-selected={tab === i} onClick={() => setTab(i)} className="chip px-4! max-sm:px-3!">{t}</button>)}</div>
        {tab === 0 && <Itinerary legs={o.legs} />}
        {tab === 1 && <dl className="grid max-w-[460px] gap-3"><Row k="Checked in, each adult and child" v={`${o.bag} kg`} /><Row k="Cabin bag" v="1 piece, 7 kg" /><Row k="Small bag under the seat" v="1 piece" /><Row k="Baby" v="10 kg and a folding stroller" /><Row k="Need more?" v="Add it at checkout" /></dl>}
        {tab === 2 && <dl className="grid max-w-[460px] gap-3"><Row k="Change the date" v={`${taka(o.changeFee)} and any fare difference`} /><Row k="Cancel, up to 24 hours before" v={o.refundable ? `${taka(o.cancelFee)} is kept` : "Taxes only come back"} /><Row k="Cancel later, or miss the flight" v="Nothing comes back" /><Row k="Our own charge" v={taka(300)} /><p className="text-[15px] text-muted">Per person, set by {l.name}. We show the exact amount again before you confirm a change.</p></dl>}
      </div></div></div>
    </article>
  );
}
const Row = ({ k, v }: { k: string; v: string }) => <div className="flex justify-between gap-6 border-b border-line pb-3"><dt className="text-muted">{k}</dt><dd className="num text-right font-medium">{v}</dd></div>;
