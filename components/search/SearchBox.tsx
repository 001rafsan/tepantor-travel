"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowRightLeft, BedDouble, FileCheck, Palmtree, Plane, Plus, Search, X } from "lucide-react";
import { Popover } from "@/components/ui/Popover";
import { Places, type Option } from "./Places";
import { Calendar } from "./Calendar";
import { Count } from "./Count";
import { addDays, cx, dayShort, nights, plural, today, weekday } from "@/lib/format";
import { airport, airports } from "@/lib/places";
import { defaultQuery, lowest, paxCount, toQuery, type Cabin, type FareType, type FlightQuery, type Hop, type Trip } from "@/lib/flights";
import { hotelPlaces } from "@/lib/hotels";
import { kinds } from "@/lib/holidays";
import { jobs, visas } from "@/lib/visas";

export type Tab = "flight" | "hotel" | "holiday" | "visa";
const tabs: [Tab, string, typeof Plane][] = [["flight", "Flight", Plane], ["hotel", "Hotel", BedDouble], ["holiday", "Holiday", Palmtree], ["visa", "Visa", FileCheck]];
const airportOptions: Option[] = airports.map((a) => ({ value: a.code, code: a.code, title: a.city, sub: `${a.name}, ${a.country}`, top: !!a.top }));
const hotelOptions: Option[] = hotelPlaces.map(([p, c]) => ({ value: p, title: p, sub: c }));

function Cell({ label, value, sub, open, onOpen, children, className, empty }: { label: string; value: ReactNode; sub?: ReactNode; open: boolean; onOpen: () => void; children: ReactNode; className?: string; empty?: boolean }) {
  return (
    <div className={cx("relative", className)}>
      <button type="button" aria-expanded={open} aria-haspopup="dialog" onClick={onOpen} className={cx("flex h-full min-h-[84px] w-full flex-col justify-center rounded-[14px] px-4 py-2.5 text-left transition-colors", open ? "bg-wash" : "hover:bg-mist")}>
        <span className="text-[14px] text-muted">{label}</span>
        <span className={cx("num block truncate text-[19px] font-medium leading-snug tracking-[-.02em]", empty && "text-muted")}>{value}</span>
        <span className="block truncate text-[14px] text-muted">{sub || "\u00a0"}</span>
      </button>
      {children}
    </div>
  );
}

export type HotelQuery = { place: string; in: string; out: string; rooms: number; adults: number; kids: number };
export const defaultHotel = (): HotelQuery => ({ place: "Cox's Bazar", in: addDays(today(), 12), out: addDays(today(), 14), rooms: 1, adults: 2, kids: 0 });

export function SearchBox({ start = "flight", only, flight, hotel, onRoute }: { start?: Tab; only?: boolean; flight?: FlightQuery; hotel?: HotelQuery; onRoute?: (from: string, to: string) => void }) {
  const router = useRouter(), [tab, setTab] = useState<Tab>(start), [open, setOpen] = useState<string | null>(null), shut = () => setOpen(null);
  const [q, setQ] = useState<FlightQuery>(() => flight ?? defaultQuery()), [h, setH] = useState<HotelQuery>(() => hotel ?? defaultHotel());
  const [kind, setKind] = useState("Any"), [month, setMonth] = useState("Any time"), [land, setLand] = useState("thailand"), [job, setJob] = useState<string>(jobs[0]), [turn, setTurn] = useState(0);
  useEffect(() => { if (flight) setQ(flight); }, [flight]);
  useEffect(() => { if (hotel) setH(hotel); }, [hotel]);

  const first = q.hops[0], back = q.trip === "round" ? q.hops[1] : undefined;
  const put = (hops: Hop[], trip: Trip = q.trip) => setQ((s) => ({ ...s, trip, hops }));
  const setHop = (i: number, p: Partial<Hop>) => {
    let hops = q.hops.map((x, k) => (k === i ? { ...x, ...p } : { ...x }));
    if (hops[i].from === hops[i].to) hops[i] = p.from ? { ...hops[i], to: q.hops[i].from } : { ...hops[i], from: q.hops[i].to };
    if (q.trip === "round") hops = [hops[0], { from: hops[0].to, to: hops[0].from, date: hops[1].date < hops[0].date ? addDays(hops[0].date, 4) : hops[1].date }];
    else for (let k = i + 1; k < hops.length; k++) if (hops[k].date < hops[k - 1].date) hops[k].date = hops[k - 1].date;
    put(hops); if (i === 0 && (p.from || p.to)) onRoute?.(hops[0].from, hops[0].to);
  };
  const setTrip = (t: Trip) => put(t === "oneway" ? [first] : t === "round" ? [first, { from: first.to, to: first.from, date: addDays(first.date, 5) }] : [first, { from: first.to, to: first.to === "BKK" ? "SIN" : "BKK", date: addDays(first.date, 4) }], t);
  const price = useCallback((d: string) => lowest(first.from, first.to, d, q.cabin), [first.from, first.to, q.cabin]);
  const months = useMemo(() => { const f = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }), d = new Date(); return ["Any time", ...Array.from({ length: 6 }, (_, i) => f.format(new Date(d.getFullYear(), d.getMonth() + i, 1)))]; }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); shut();
    if (tab === "flight") return router.push("/flights?" + toQuery(q));
    if (tab === "hotel") return router.push("/hotels?" + new URLSearchParams({ place: h.place, in: h.in, out: h.out, g: `${h.rooms}.${h.adults}.${h.kids}` }));
    if (tab === "holiday") return router.push("/holidays" + (kind === "Any" ? "" : "?" + new URLSearchParams({ kind })));
    router.push(`/visa/${land}?` + new URLSearchParams({ job }));
  };
  const go = (text: string) => <button className="btn btn-ink min-h-[84px]! w-full rounded-[14px]! px-7! text-[17px] max-lg:min-h-14!"><Search size={19} />{text}</button>;
  const airportCell = (i: number, side: "from" | "to") => {
    const a = airport(q.hops[i][side]), k = side + i;
    return (
      <Cell label={side === "from" ? "From" : "To"} value={a.city} sub={`${a.code}, ${a.name}`} open={open === k} onOpen={() => setOpen(open === k ? null : k)} className="min-w-0 flex-1">
        <Popover open={open === k} onClose={shut} label={side === "from" ? "Where from?" : "Where to?"}><Places options={airportOptions} value={a.code} placeholder="City or airport" onPick={(v) => { setHop(i, { [side]: v }); shut(); }} /></Popover>
      </Cell>
    );
  };
  const who = (
    <Cell label="Travellers" value={plural(paxCount(q.pax), "person", "people")} sub={q.cabin} open={open === "pax"} onOpen={() => setOpen(open === "pax" ? null : "pax")}>
      <Popover open={open === "pax"} onClose={shut} label="Who is flying?" align="right">
        <Count label="Adults" hint="12 and over" value={q.pax.adt} min={1} onChange={(n) => setQ({ ...q, pax: { ...q.pax, adt: n, inf: Math.min(q.pax.inf, n) } })} />
        <Count label="Children" hint="2 to 11" value={q.pax.chd} onChange={(n) => setQ({ ...q, pax: { ...q.pax, chd: n } })} />
        <Count label="Babies" hint="Under 2, on your lap" value={q.pax.inf} max={q.pax.adt} onChange={(n) => setQ({ ...q, pax: { ...q.pax, inf: n } })} />
        <div className="mt-2 flex flex-wrap gap-2 border-t border-line pt-4">{(["Economy", "Premium", "Business"] as Cabin[]).map((c) => <button key={c} type="button" className="chip" aria-pressed={q.cabin === c} onClick={() => setQ({ ...q, cabin: c })}>{c}</button>)}</div>
        <button type="button" onClick={shut} className="btn btn-ink mt-4 w-full">Done</button>
      </Popover>
    </Cell>
  );
  const pickList = (id: string, label: string, value: string, sub: string, items: string[], set: (v: string) => void, show = (v: string) => v) => (
    <Cell label={label} value={show(value)} sub={sub} open={open === id} onOpen={() => setOpen(open === id ? null : id)}>
      <Popover open={open === id} onClose={shut} label={label} width={320}><ul className="overflow-y-auto md:max-h-[320px]">{items.map((v) => <li key={v}><button type="button" onClick={() => { set(v); shut(); }} className={cx("w-full rounded-xl px-3 py-2.5 text-left font-medium hover:bg-mist", v === value && "bg-wash text-blue")}>{show(v)}</button></li>)}</ul></Popover>
    </Cell>
  );

  return (
    <form onSubmit={submit} className="rounded-[22px] bg-white p-2.5 text-ink shadow-[0_24px_60px_-20px_rgba(12,18,34,.45)]">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1.5 pb-2 pt-1">
        {!only && <div role="tablist" aria-label="What to book" className="noscroll flex gap-1 overflow-x-auto max-sm:w-full">{tabs.map(([k, t, Icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); shut(); }} className={cx("flex h-11 items-center gap-2 rounded-full px-4 font-medium transition-colors max-sm:flex-1 max-sm:justify-center max-sm:px-2.5", tab === k ? "bg-ink text-white" : "hover:bg-mist")}><Icon size={18} className="max-sm:hidden" />{t}</button>))}</div>}
        {tab === "flight" && <div className="flex flex-wrap items-center gap-x-5">
          {([["round", "Round trip"], ["oneway", "One way"], ["multi", "Several cities"]] as [Trip, string][]).map(([k, t]) => <label key={k} className="check text-[15px]"><input type="radio" name="trip" checked={q.trip === k} onChange={() => setTrip(k)} />{t}</label>)}
          <label className="flex items-center gap-2 text-[15px] text-muted">Fare <select value={q.fare} onChange={(e) => setQ({ ...q, fare: e.target.value as FareType })} className="h-10 rounded-lg bg-transparent pr-1 font-medium text-ink">{["Regular", "Student", "Umrah"].map((f) => <option key={f}>{f}</option>)}</select></label>
        </div>}
      </div>

      {tab === "flight" && q.trip !== "multi" && (
        <div className="grid gap-1 lg:grid-cols-[2.3fr_1.75fr_1fr_auto]">
          <div className="relative flex gap-1 max-sm:flex-col">
            {airportCell(0, "from")}
            <button type="button" aria-label="Swap from and to" onClick={() => { setTurn(turn + 1); const hops = q.trip === "round" ? [{ ...first, from: first.to, to: first.from }, { ...q.hops[1], from: first.from, to: first.to }] : [{ ...first, from: first.to, to: first.from }]; put(hops); onRoute?.(hops[0].from, hops[0].to); }}
              className="round-btn absolute left-1/2 top-1/2 z-10 size-11! -translate-x-1/2 -translate-y-1/2 max-sm:left-auto max-sm:right-3 max-sm:translate-x-0 max-sm:rotate-90"><ArrowRightLeft size={17} className="transition-transform duration-500" style={{ transform: `rotate(${turn * 180}deg)` }} /></button>
            <div className="flex min-w-0 flex-1 sm:pl-4 [&>div]:w-full">{airportCell(0, "to")}</div>
          </div>
          <div className="relative grid grid-cols-2 gap-1">
            <Cell label="Leave" value={dayShort(first.date)} sub={weekday(first.date)} open={open === "days"} onOpen={() => setOpen(open === "days" ? null : "days")}>{null}</Cell>
            {back ? <Cell label="Return" value={dayShort(back.date)} sub={weekday(back.date)} open={open === "days"} onOpen={() => setOpen(open === "days" ? null : "days")}>{null}</Cell>
              : <Cell label="Return" empty value="Add a return" sub="Often costs less" open={false} onOpen={() => { setTrip("round"); setOpen("days"); }}>{null}</Cell>}
            <Popover open={open === "days"} onClose={shut} label={back ? "When do you fly?" : "Which day?"} width={680} align="right">
              <Calendar range={!!back} from={first.date} to={back?.date} price={price} onPick={(a, b) => { put(back ? [{ ...first, date: a }, { ...q.hops[1], date: b! }] : [{ ...first, date: a }]); shut(); }} />
            </Popover>
          </div>
          {who}{go("Search")}
        </div>
      )}
      {tab === "flight" && q.trip === "multi" && (
        <div className="grid gap-1">
          {q.hops.map((x, i) => (
            <div key={i} className="grid items-center gap-1 sm:grid-cols-[1fr_1fr_1fr_44px]">
              {airportCell(i, "from")}{airportCell(i, "to")}
              <Cell label={`Flight ${i + 1}`} value={dayShort(x.date)} sub={weekday(x.date)} open={open === "d" + i} onOpen={() => setOpen(open === "d" + i ? null : "d" + i)}><Popover open={open === "d" + i} onClose={shut} label="Which day?" width={680} align="right"><Calendar from={x.date} min={i ? q.hops[i - 1].date : today()} onPick={(d) => { setHop(i, { date: d }); shut(); }} /></Popover></Cell>
              {q.hops.length > 2 ? <button type="button" aria-label={`Remove flight ${i + 1}`} onClick={() => put(q.hops.filter((_, k) => k !== i))} className="round-btn size-11! border-transparent"><X size={18} /></button> : <span />}
            </div>
          ))}
          <div className="grid gap-1 lg:grid-cols-[1fr_1fr_auto]">
            <button type="button" disabled={q.hops.length > 3} onClick={() => { const l = q.hops[q.hops.length - 1]; put([...q.hops, { from: l.to, to: first.from === l.to ? "SIN" : first.from, date: addDays(l.date, 4) }]); }} className="flex min-h-[60px] items-center gap-2 rounded-[14px] px-4 font-medium text-blue hover:bg-mist disabled:opacity-40"><Plus size={18} />{q.hops.length > 3 ? "Four flights is the most" : "Add a flight"}</button>
            {who}{go("Search")}
          </div>
        </div>
      )}
      {tab === "hotel" && (
        <div className="grid gap-1 lg:grid-cols-[1.6fr_1.6fr_1.2fr_auto]">
          <Cell label="Where" value={h.place} sub={hotelPlaces.find(([p]) => p === h.place)?.[1]} open={open === "hp"} onOpen={() => setOpen(open === "hp" ? null : "hp")}><Popover open={open === "hp"} onClose={shut} label="Where to stay?"><Places options={hotelOptions} value={h.place} placeholder="City or area" onPick={(v) => { setH({ ...h, place: v }); shut(); }} /></Popover></Cell>
          <Cell label="Check in and out" value={`${dayShort(h.in)} to ${dayShort(h.out)}`} sub={plural(nights(h.in, h.out), "night")} open={open === "hd"} onOpen={() => setOpen(open === "hd" ? null : "hd")}><Popover open={open === "hd"} onClose={shut} label="Which nights?" width={680}><Calendar range from={h.in} to={h.out} onPick={(a, b) => { setH({ ...h, in: a, out: b === a ? addDays(a, 1) : b! }); shut(); }} /></Popover></Cell>
          <Cell label="Guests" value={plural(h.adults + h.kids, "guest")} sub={plural(h.rooms, "room")} open={open === "hg"} onOpen={() => setOpen(open === "hg" ? null : "hg")}><Popover open={open === "hg"} onClose={shut} label="Who is staying?" align="right">
            <Count label="Rooms" value={h.rooms} min={1} max={6} onChange={(n) => setH({ ...h, rooms: n, adults: Math.max(h.adults, n) })} /><Count label="Adults" value={h.adults} min={h.rooms} max={16} onChange={(n) => setH({ ...h, adults: n })} /><Count label="Children" hint="Under 12" value={h.kids} onChange={(n) => setH({ ...h, kids: n })} />
            <button type="button" onClick={shut} className="btn btn-ink mt-3 w-full">Done</button></Popover></Cell>
          {go("Find hotels")}
        </div>
      )}
      {tab === "holiday" && <div className="grid gap-1 lg:grid-cols-[1.4fr_1.4fr_auto]">{pickList("k", "What kind of trip", kind, "Beach, mountains, city or Umrah", ["Any", ...kinds], setKind, (v) => (v === "Any" ? "Show me everything" : v))}{pickList("m", "When", month, "Most trips leave every week", months, setMonth)}{go("See holidays")}</div>}
      {tab === "visa" && <div className="grid gap-1 lg:grid-cols-[1.4fr_1.4fr_auto]">{pickList("l", "Going to", land, visas.find((v) => v.slug === land)!.type, visas.map((v) => v.slug), setLand, (v) => visas.find((x) => x.slug === v)!.country)}{pickList("j", "You are", job, "The papers depend on your work", jobs, setJob)}{go("Check papers")}</div>}
    </form>
  );
}
