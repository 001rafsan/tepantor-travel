"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { SearchBox } from "@/components/search/SearchBox";
import { addDays, cx, dayShort, dur, plural, taka, today, weekday } from "@/lib/format";
import { airport } from "@/lib/places";
import { airline, clock, fromQuery, lowest, paxCount, searchFlights, toQuery, type Offer } from "@/lib/flights";
import { site } from "@/lib/site";
import { set } from "@/lib/store";
import { FlightCard } from "./FlightCard";
import { PlaneTrack } from "./PlaneTrack";

type F = { max: number; stops: number[]; air: string[]; part: number[]; refund: boolean; bag: boolean; via: string[] };
const none: F = { max: 0, stops: [], air: [], part: [], refund: false, bag: false, via: [] };
const parts = ["Night, before 6 am", "Morning, 6 to 12", "Afternoon, 12 to 6 pm", "Evening, after 6 pm"];
const mins = (o: Offer) => o.legs.reduce((s, l) => s + l.mins, 0);
const stopsOf = (o: Offer) => Math.max(...o.legs.map((l) => l.stops));
const startHour = (o: Offer) => { const s = o.legs[0].segs[0]; return clock(s.dep, s.from).hour; };
const viaOf = (o: Offer) => o.legs.flatMap((l) => l.segs.slice(1).map((s) => s.from));
type Sort = "cheap" | "fast" | "early";
const flip = <T,>(l: T[], v: T) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

export function Results() {
  const params = useSearchParams(), router = useRouter(), q = useMemo(() => fromQuery(new URLSearchParams(params.toString())), [params]);
  const [ready, setReady] = useState(false), [f, setF] = useState<F>(none), [sort, setSort] = useState<Sort>("cheap"), [side, setSide] = useState(false), [open, setOpen] = useState<string | null>(null), [n, setN] = useState(8), [edit, setEdit] = useState(false), [, start] = useTransition();
  const offers = useMemo(() => (ready ? searchFlights(q.hops, q.pax, q.cabin, q.fare) : []), [q, ready]);
  useEffect(() => { setReady(false); setF(none); setOpen(null); setN(8); setEdit(false); const t = setTimeout(() => setReady(true), 650); return () => clearTimeout(t); }, [q]);
  const lo = offers[0]?.total ?? 0, hi = Math.max(lo, ...offers.map((o) => o.total));
  const pass = (o: Offer, skip?: keyof F) =>
    (skip === "max" || !f.max || o.total <= f.max) && (skip === "stops" || !f.stops.length || f.stops.includes(Math.min(2, stopsOf(o)))) && (skip === "air" || !f.air.length || f.air.includes(o.air)) &&
    (skip === "part" || !f.part.length || f.part.includes(Math.floor(startHour(o) / 6))) && (!f.refund || o.refundable) && (!f.bag || o.bag >= 30) && (skip === "via" || !f.via.length || viaOf(o).some((v) => f.via.includes(v)));
  const by: Record<Sort, (a: Offer, b: Offer) => number> = { cheap: (a, b) => a.total - b.total, fast: (a, b) => mins(a) - mins(b), early: (a, b) => a.legs[0].segs[0].dep - b.legs[0].segs[0].dep };
  const shown = offers.filter((o) => pass(o)).sort(by[sort]), best = (s: Sort) => offers.filter((o) => pass(o)).sort(by[s])[0];
  const on = f.stops.length + f.air.length + f.part.length + f.via.length + +f.refund + +f.bag + +(f.max > 0);
  const first = q.hops[0], title = q.trip === "multi" ? q.hops.map((h) => airport(h.from).city).concat(airport(q.hops[q.hops.length - 1].to).city).join(", ") : "";
  const count = (skip: keyof F, test: (o: Offer) => boolean) => offers.filter((o) => pass(o, skip) && test(o)).length;

  const choose = (o: Offer) => {
    const a = airport(o.legs[0].segs[0].from), last = o.legs[0].segs[o.legs[0].segs.length - 1], b = airport(last.to), inside = o.legs.every((l) => l.segs.every((s) => airport(s.from).country === "Bangladesh" && airport(s.to).country === "Bangladesh"));
    set({ draft: {
      kind: "flight", title: `${a.city} to ${b.city}${q.trip === "round" ? " and back" : q.trip === "multi" ? ` and ${plural(q.hops.length - 1, "more flight")}` : ""}`, sub: `${airline(o.air).name}, ${q.cabin}, ${plural(paxCount(q.pax), "traveller")}`, date: q.hops[0].date, back: "/flights?" + toQuery(q), people: paxCount(q.pax), pax: q.pax, offer: o, needPassport: !inside, heldAt: Date.now(),
      lines: [{ label: `Fare, ${plural(paxCount(q.pax), "traveller")}`, amount: o.total - o.tax * (q.pax.adt + q.pax.chd) }, { label: "Taxes and airport fees", amount: o.tax * (q.pax.adt + q.pax.chd) }],
    } });
    router.push("/book");
  };

  const filters = (
    <div className="grid gap-7">
      <fieldset><legend className="mb-1 flex w-full items-baseline justify-between font-medium">Highest price<output className="num">{taka(f.max || hi)}</output></legend>
        <input type="range" aria-label="Highest price" min={lo} max={hi} step={50} value={f.max || hi} style={{ "--v": `${hi > lo ? (((f.max || hi) - lo) / (hi - lo)) * 100 : 100}%` } as React.CSSProperties} onChange={(e) => setF({ ...f, max: +e.target.value >= hi ? 0 : +e.target.value })} /></fieldset>
      <fieldset><legend className="font-medium">Stops</legend>{["Direct", "1 stop", "2 or more"].map((t, i) => { const c = count("stops", (o) => Math.min(2, stopsOf(o)) === i); return c || f.stops.includes(i) ? <label key={t} className="check"><input type="checkbox" checked={f.stops.includes(i)} onChange={() => setF({ ...f, stops: flip(f.stops, i) })} /><span className="flex-1">{t}</span><span className="num text-[14px] text-muted">{c}</span></label> : null; })}</fieldset>
      <fieldset><legend className="font-medium">Airline</legend>{[...new Set(offers.map((o) => o.air))].map((a) => { const l = offers.filter((o) => o.air === a && pass(o, "air")); return <label key={a} className="check"><input type="checkbox" checked={f.air.includes(a)} onChange={() => setF({ ...f, air: flip(f.air, a) })} /><span className="flex-1">{airline(a).name}</span><span className="num text-[14px] text-muted">{l[0] ? taka(Math.min(...l.map((o) => o.total))) : "0"}</span></label>; })}</fieldset>
      <fieldset><legend className="font-medium">Leaves in the</legend>{parts.map((t, i) => <label key={t} className="check"><input type="checkbox" checked={f.part.includes(i)} onChange={() => setF({ ...f, part: flip(f.part, i) })} /><span className="flex-1">{t}</span><span className="num text-[14px] text-muted">{count("part", (o) => Math.floor(startHour(o) / 6) === i)}</span></label>)}</fieldset>
      <fieldset><legend className="font-medium">Good to have</legend><label className="check"><input type="checkbox" checked={f.refund} onChange={() => setF({ ...f, refund: !f.refund })} />Refund if I cancel</label><label className="check"><input type="checkbox" checked={f.bag} onChange={() => setF({ ...f, bag: !f.bag })} />30 kg or more to check in</label></fieldset>
      {offers.some((o) => viaOf(o).length) && <fieldset><legend className="font-medium">Change planes in</legend>{[...new Set(offers.flatMap(viaOf))].map((v) => <label key={v} className="check"><input type="checkbox" checked={f.via.includes(v)} onChange={() => setF({ ...f, via: flip(f.via, v) })} />{airport(v).city}</label>)}</fieldset>}
      {on > 0 && <button type="button" className="link justify-self-start font-medium" onClick={() => setF(none)}>Clear all filters</button>}
    </div>
  );

  return (
    <>
      <div className="bg-ink pt-[72px] text-white">
        <div className="wrap py-6">
          {edit ? <div className="rise text-ink"><SearchBox only flight={q} /></div> : (
            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
              <div className="min-w-0"><h1 className="title-md">{title || <>{airport(first.from).city} to <i className="place">{airport(first.to).city}</i></>}</h1>
                <p className="mt-1 text-white/75">{q.hops.map((h) => dayShort(h.date)).join(q.trip === "round" ? " to " : ", ")}, {plural(paxCount(q.pax), "traveller")}, {q.cabin}{q.fare !== "Regular" && `, ${q.fare} fare`}</p></div>
              <button type="button" className="btn btn-white btn-sm" onClick={() => setEdit(true)}>Change search</button>
            </div>)}
        </div>
      </div>
      {q.trip !== "multi" && <Days q={q} pick={(d) => { const hops = q.hops.map((h) => ({ ...h })); const gap = hops[1] ? Math.max(1, (Date.parse(hops[1].date) - Date.parse(hops[0].date)) / 864e5) : 0; hops[0].date = d; if (hops[1]) hops[1].date = addDays(d, gap); start(() => router.replace("/flights?" + toQuery({ ...q, hops }), { scroll: false })); }} />}
      <div className="wrap mt-8 grid min-h-[70vh] items-start gap-10 pb-28 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">{ready ? filters : <Bones />}</aside>
        <div className="min-w-0">
          {!ready ? <PlaneTrack from={airport(first.from).city} to={airport(first.to).city} /> : !offers.length ? <Empty title="No flights on this route yet" text="Try a bigger airport close by, or another day. We can also look by hand: call us and we check with the airlines." /> : (<>
            <div className="mb-4 flex items-stretch gap-2">
              <div role="tablist" aria-label="Sort" className="grid flex-1 grid-cols-3 overflow-hidden rounded-[16px] border border-line">
                {([["cheap", "Cheapest"], ["fast", "Fastest"], ["early", "Earliest"]] as [Sort, string][]).map(([k, t], i) => { const b = best(k); return <button key={k} role="tab" aria-selected={sort === k} onClick={() => setSort(k)} className={cx("px-4 py-3 text-left transition-colors", i > 0 && "border-l border-line", sort === k ? "bg-ink text-white" : "hover:bg-mist")}><span className="block font-medium">{t}</span><span className={cx("num block truncate text-[14px]", sort === k ? "text-white/75" : "text-muted")}>{b ? <>{taka(b.total)}<span className="max-sm:hidden">, {dur(mins(b))}</span></> : "None"}</span></button>; })}
              </div>
              <button type="button" onClick={() => setSide(true)} className="flex items-center gap-2 rounded-[16px] border border-line px-4 font-medium lg:hidden"><SlidersHorizontal size={18} />{on || <span className="max-sm:sr-only">Filter</span>}</button>
            </div>
            <p className="mb-4 text-[15px] text-muted" aria-live="polite">{plural(shown.length, "flight")}{on > 0 && ` of ${offers.length}`}. Prices are the total for {paxCount(q.pax) === 1 ? "one person" : `all ${paxCount(q.pax)} of you`}, taxes in.{site.demo && " Sample fares."}</p>
            {shown.length ? <ul className="grid gap-3">{shown.slice(0, n).map((o, i) => <li key={o.id} className="rise" style={{ "--i": Math.min(i, 7) } as React.CSSProperties}><FlightCard o={o} open={open === o.id} onOpen={() => setOpen(open === o.id ? null : o.id)} onChoose={() => choose(o)} /></li>)}</ul>
              : <Empty title="Your filters leave nothing" text="Loosen one of them and the flights come back." action={<button className="btn btn-ink mt-6" onClick={() => setF(none)}>Clear all filters</button>} />}
            {shown.length > n && <button type="button" onClick={() => setN(n + 8)} className="btn btn-line mt-6 w-full">Show {Math.min(8, shown.length - n)} more</button>}
          </>)}
        </div>
      </div>
      {side && <div className="fixed inset-0 z-[65] flex flex-col bg-white lg:hidden" role="dialog" aria-label="Filters" data-lenis-prevent><div className="flex items-center justify-between px-5 py-4"><p className="title-md font-medium">Filters</p><button type="button" className="round-btn border-transparent" aria-label="Close filters" onClick={() => setSide(false)}><X size={20} /></button></div><div className="flex-1 overflow-y-auto px-5 pb-6">{filters}</div><div className="border-t border-line p-4"><button type="button" className="btn btn-ink w-full" onClick={() => setSide(false)}>Show {plural(shown.length, "flight")}</button></div></div>}
    </>
  );
}
export const Empty = ({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) => <div className="rounded-[22px] bg-mist px-6 py-16 text-center"><h2 className="title-md">{title}</h2><p className="mx-auto mt-3 max-w-[46ch] text-muted">{text}</p>{action}</div>;
const Bones = () => <div aria-hidden="true" className="grid gap-4">{[90, 60, 75, 50, 80, 65, 70].map((w, i) => <span key={i} className="h-5 animate-pulse rounded-md bg-mist" style={{ width: w + "%" }} />)}</div>;

/** Nine days around the chosen one, each with its lowest fare. */
function Days({ q, pick }: { q: ReturnType<typeof fromQuery>; pick: (d: string) => void }) {
  const h = q.hops[0], [mid, setMid] = useState(h.date), rail = useRef<HTMLDivElement>(null);
  useEffect(() => setMid(h.date), [h.date]);
  useEffect(() => { rail.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "center" }); }, [mid]);
  const days = useMemo(() => Array.from({ length: 9 }, (_, i) => addDays(mid, i - 4)).map((d) => ({ d, p: d >= today() ? lowest(h.from, h.to, d, q.cabin) : 0 })), [mid, h.from, h.to, q.cabin]);
  const ps = days.map((x) => x.p).filter(Boolean), lo = Math.min(...ps), hi = Math.max(...ps);
  return (
    <div className="border-b border-line"><div className="wrap flex items-center gap-2 py-3">
      <button type="button" aria-label="Earlier days" disabled={mid <= today()} onClick={() => setMid(addDays(mid, -7))} className="round-btn size-11! shrink-0 border-transparent max-md:hidden"><ChevronLeft size={20} /></button>
      <div ref={rail} className="noscroll flex flex-1 gap-1 overflow-x-auto">{days.map(({ d, p }) => { const on = d === h.date; return (
        <button key={d} type="button" disabled={!p} aria-pressed={on} onClick={() => pick(d)} className={cx("num relative flex min-w-[104px] whitespace-nowrap flex-1 flex-col items-center gap-0.5 rounded-xl px-2 pb-2.5 pt-2 transition-colors disabled:opacity-40", on ? "bg-ink text-white" : "hover:bg-mist")}>
          <span className={cx("text-[14px]", on ? "text-white/75" : "text-muted")}>{weekday(d)} {dayShort(d)}</span><span className={cx("font-medium", !on && p === lo && "text-ok")}>{p ? taka(p) : "Gone"}</span>
          <span aria-hidden="true" className={cx("mt-1 h-1 rounded-full", on ? "bg-white" : p === lo ? "bg-ok" : "bg-[#c4cbd5]")} style={{ width: p ? 16 + ((p - lo) / Math.max(1, hi - lo)) * 44 : 0 }} /></button>); })}</div>
      <button type="button" aria-label="Later days" onClick={() => setMid(addDays(mid, 7))} className="round-btn size-11! shrink-0 border-transparent max-md:hidden"><ChevronRight size={20} /></button>
    </div></div>
  );
}
