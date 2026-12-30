"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BedDouble, Check, Coffee, MapPin, Star, Users } from "lucide-react";
import { defaultHotel, SearchBox, type HotelQuery } from "@/components/search/SearchBox";
import { Dialog } from "@/components/ui/Dialog";
import { Photo } from "@/components/ui/Photo";
import { Save } from "@/components/ui/Save";
import { Empty } from "@/components/flights/Results";
import { addDays, cx, dayShort, nights, plural, taka, today } from "@/lib/format";
import { amenities, fromPrice, hotels, type Amenity, type Hotel, type Room } from "@/lib/hotels";
import { set } from "@/lib/store";

const day = /^\d{4}-\d\d-\d\d$/;
export const readHotel = (p: { get: (k: string) => string | null }): HotelQuery => {
  const d = defaultHotel(), i = p.get("in"), o = p.get("out"), g = (p.get("g") ?? "").split(".").map((x) => parseInt(x) || 0), a = i && day.test(i) && i >= today() ? i : d.in, b = o && day.test(o) && o > a ? o : addDays(a, 2);
  return { place: p.get("place") ?? "", in: a, out: b, rooms: Math.min(6, g[0] || 1), adults: Math.min(16, g[1] || 2), kids: Math.min(9, g[2] || 0) };
};
const Stars = ({ n }: { n: number }) => <span className="inline-flex gap-0.5 text-sun" role="img" aria-label={`${n} stars`}>{Array.from({ length: n }, (_, i) => <Star key={i} size={15} fill="currentColor" strokeWidth={0} />)}</span>;

export function HotelList() {
  const box = useRef<HTMLDetailsElement>(null); useEffect(() => { if (innerWidth < 1024 && box.current) box.current.open = false; }, []);
  const p = useSearchParams(), q = useMemo(() => readHotel(p), [p]), n = nights(q.in, q.out);
  const here = useMemo(() => { const l = hotels.filter((h) => h.place === q.place); return l.length ? l : hotels; }, [q.place]), all = !hotels.some((h) => h.place === q.place);
  const [max, setMax] = useState(0), [stars, setStars] = useState<number[]>([]), [has, setHas] = useState<Amenity[]>([]), [free, setFree] = useState(false), [sort, setSort] = useState("Best match");
  const top = Math.max(...hotels.map(fromPrice)), flip = <T,>(l: T[], v: T) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);
  const test = (h: Hotel) => (!max || fromPrice(h) <= max) && (!stars.length || stars.includes(h.stars)) && has.every((a) => h.has.includes(a)) && (!free || h.rooms.some((r) => r.free));
  const order = (l: Hotel[]) => (sort === "Lowest price" ? [...l].sort((a, b) => fromPrice(a) - fromPrice(b)) : sort === "Most stars" ? [...l].sort((a, b) => b.stars - a.stars) : l);
  const list = order(here.filter(test)), rest = all ? [] : order(hotels.filter((h) => !here.includes(h) && test(h))).slice(0, 4), qs = new URLSearchParams({ in: q.in, out: q.out, g: `${q.rooms}.${q.adults}.${q.kids}` }).toString();
  const card = (h: Hotel, i: number) => (
    <li key={h.slug} className="rise" style={{ "--i": Math.min(i, 6) } as React.CSSProperties}>
      <article className="card group relative grid overflow-hidden transition-colors hover:border-[#9aa4b2] md:grid-cols-[300px_minmax(0,1fr)]">
        <Photo name={h.photo} sizes="(min-width: 768px) 300px, 94vw" className="min-h-[220px]" imgClass="absolute inset-0 transition-transform duration-1000 ease-[var(--ease-out-soft)] group-hover:scale-105" /><Save id={"hotel:" + h.slug} name={h.name} className="absolute left-3 top-3 z-10" />
        <div className="flex flex-col p-5 sm:p-6"><Stars n={h.stars} /><h3 className="mt-1.5 text-[24px]"><Link href={`/hotels/${h.slug}?${qs}`} className="after:absolute after:inset-0">{h.name}</Link></h3><p className="flex items-center gap-1.5 text-muted"><MapPin size={16} />{h.area}, {h.place}</p><p className="mt-3">{h.line}</p>
          <ul className="mt-3 flex flex-wrap gap-2">{h.has.slice(0, 4).map((a) => <li key={a} className="tag">{a}</li>)}</ul>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5"><p className="text-[15px] text-ok">{h.rooms.some((r) => r.free) ? "Free to cancel until 2 days before" : ""}</p><p className="text-right"><span className="num text-[24px] font-medium tracking-[-.03em]">{taka(fromPrice(h) * q.rooms)}</span> a night<span className="num block text-[15px] text-muted">{taka(fromPrice(h) * n * q.rooms)} for {plural(n, "night")}</span></p></div></div>
      </article>
    </li>);
  return (
    <>
      <div className="bg-ink pt-[72px]"><div className="wrap py-6"><SearchBox only start="hotel" hotel={{ ...q, place: q.place || "Cox's Bazar" }} /></div></div>
      <div className="wrap mt-10 grid items-start gap-10 pb-28 lg:grid-cols-[250px_minmax(0,1fr)]">
        <details ref={box} className="group lg:open:block" open><summary className="btn btn-line btn-sm cursor-pointer list-none group-open:mb-6 lg:hidden [&::-webkit-details-marker]:hidden">Filters</summary><div className="grid gap-7">
          <fieldset><legend className="mb-1 flex w-full justify-between font-medium">A night, up to<output className="num">{taka(max || top)}</output></legend><input type="range" aria-label="Highest price a night" min={3000} max={top} step={100} value={max || top} style={{ "--v": `${(((max || top) - 3000) / (top - 3000)) * 100}%` } as React.CSSProperties} onChange={(e) => setMax(+e.target.value >= top ? 0 : +e.target.value)} /></fieldset>
          <fieldset><legend className="font-medium">Stars</legend>{[5, 4, 3].map((s) => <label key={s} className="check"><input type="checkbox" aria-label={`${s} stars`} checked={stars.includes(s)} onChange={() => setStars(flip(stars, s))} /><Stars n={s} /></label>)}</fieldset>
          <fieldset><legend className="font-medium">It should have</legend>{amenities.map((a) => <label key={a} className="check"><input type="checkbox" checked={has.includes(a)} onChange={() => setHas(flip(has, a))} />{a}</label>)}</fieldset>
          <label className="check"><input type="checkbox" checked={free} onChange={() => setFree(!free)} />Free to cancel</label></div></details>
        <div className="min-w-0"><div className="mb-5 flex flex-wrap items-end justify-between gap-4"><h1 className="title-lg">{all ? "Places to stay" : <>Stay in <i className="place">{q.place}</i></>}</h1><label className="text-[15px] text-muted">Sort by <select className="h-11 bg-transparent font-medium text-ink" value={sort} onChange={(e) => setSort(e.target.value)}>{["Best match", "Lowest price", "Most stars"].map((s) => <option key={s}>{s}</option>)}</select></label></div>
          {list.length ? <ul className="grid gap-4">{list.map(card)}</ul> : <Empty title="No hotel has all of that" text="Take away one filter and look again." action={<button className="btn btn-ink mt-6" onClick={() => { setMax(0); setStars([]); setHas([]); setFree(false); }}>Clear filters</button>} />}
          {rest.length > 0 && <><h2 className="title-md mb-5 mt-14">Or somewhere else</h2><ul className="grid gap-4">{rest.map(card)}</ul></>}</div>
      </div>
    </>
  );
}

export function Gallery({ names, title }: { names: string[]; title: string }) {
  const [at, setAt] = useState<number | null>(null), go = (d: number) => setAt((x) => ((x ?? 0) + d + names.length) % names.length);
  return (
    <>
      <div className={cx("grid gap-2 overflow-hidden rounded-[22px] sm:h-[min(56vh,520px)]", names.length > 2 ? "sm:grid-cols-[2fr_1fr] sm:grid-rows-2" : "sm:grid-cols-2")}>{names.slice(0, 3).map((n, i) => <button key={n} type="button" onClick={() => setAt(i)} aria-label={`Open photo ${i + 1}`} className={cx("group relative h-64 overflow-hidden sm:h-auto", i === 0 && names.length > 2 && "sm:row-span-2", i > 0 && "max-sm:hidden")}><Photo name={n} first={i === 0} sizes={i ? "33vw" : "66vw"} className="absolute! inset-0" imgClass="transition-transform duration-1000 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]" />{i === Math.min(2, names.length - 1) && <span className="absolute bottom-4 right-4 rounded-full bg-white px-4 py-2 text-[15px] font-medium text-ink">All {names.length} photos</span>}</button>)}</div>
      <Dialog open={at !== null} onClose={() => setAt(null)} title={title} wide>{at !== null && <div onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}><Photo key={names[at]} name={names[at]} sizes="860px" className="pop h-[min(62vh,540px)] rounded-[16px]" /><div className="mt-4 flex items-center justify-between"><p className="num text-muted">{at + 1} of {names.length}</p><div className="flex gap-2"><button type="button" aria-label="Previous photo" className="round-btn" onClick={() => go(-1)}><ArrowLeft size={18} /></button><button type="button" autoFocus aria-label="Next photo" className="round-btn" onClick={() => go(1)}><ArrowRight size={18} /></button></div></div></div>}</Dialog>
    </>
  );
}

export function HotelView({ h }: { h: Hotel }) {
  const p = useSearchParams(), router = useRouter(), [q, setQ] = useState(() => readHotel(p)), n = nights(q.in, q.out), guests = q.adults + q.kids;
  const book = (r: Room) => { set({ draft: { kind: "hotel", title: h.name, sub: `${r.name}, ${plural(q.rooms, "room")}, ${plural(n, "night")}`, photo: h.photo, date: q.in, people: guests, back: `/hotels/${h.slug}?${p.toString()}`, facts: [["Check in", dayShort(q.in) + ", 2 pm"], ["Check out", dayShort(q.out) + ", 12 pm"], ["Room", r.name], ["Guests", String(guests)]], lines: [{ label: `${taka(r.price)} × ${plural(n, "night")}${q.rooms > 1 ? ` × ${q.rooms} rooms` : ""}`, amount: r.price * n * q.rooms }, { label: "VAT and service", amount: Math.round(r.price * n * q.rooms * 0.15) }] } }); router.push("/book"); };
  return (
    <div className="wrap pb-28 pt-[96px]">
      <Gallery names={[h.photo, ...h.more]} title={h.name} />
      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div><div className="flex items-start justify-between gap-4"><div><Stars n={h.stars} /><h1 className="title-lg mt-2">{h.name}</h1><p className="mt-3 flex items-start gap-1.5 text-[18px] text-muted"><MapPin size={18} className="mt-1 shrink-0" />{h.area}, {h.place}, {h.country}</p></div><Save id={"hotel:" + h.slug} name={h.name} className="border border-line" /></div><p className="mt-6 max-w-[62ch] text-[18px]">{h.about}</p>
          <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">{h.has.map((a) => <li key={a} className="flex items-center gap-2.5"><Check size={18} className="text-ok" />{a}</li>)}</ul></div>
        <div className="rounded-[20px] bg-mist p-6"><h2 className="title-md">What is close</h2><dl className="mt-4 grid gap-3">{h.near.map(([a, b]) => <div key={a} className="flex justify-between gap-6 border-b border-line pb-3 last:border-0 last:pb-0"><dt>{a}</dt><dd className="num shrink-0 text-muted">{b}</dd></div>)}</dl></div>
      </div>
      <div className="mt-16 flex flex-wrap items-end justify-between gap-5"><h2 className="title-lg">Choose a room</h2>
        <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto"><label className="grid min-w-0 text-[14px] text-muted">Check in<input type="date" className="field num min-h-12! w-full min-w-0 px-3!" min={today()} value={q.in} onChange={(e) => { const v = e.target.value; if (v) setQ({ ...q, in: v, out: q.out > v ? q.out : addDays(v, 1) }); }} /></label><label className="grid text-[14px] text-muted">Check out<input type="date" className="field num min-h-12! w-full min-w-0 px-3!" min={addDays(q.in, 1)} value={q.out} onChange={(e) => e.target.value > q.in && setQ({ ...q, out: e.target.value })} /></label><label className="grid text-[14px] text-muted">Rooms<select className="field min-h-12!" value={q.rooms} onChange={(e) => setQ({ ...q, rooms: +e.target.value, adults: Math.max(q.adults, +e.target.value) })}>{[1, 2, 3, 4, 5, 6].map((x) => <option key={x}>{x}</option>)}</select></label></div></div>
      <ul className="mt-6 grid gap-4">{h.rooms.map((r, i) => { const tight = r.sleeps * q.rooms < guests; return (
        <li key={r.name} className="card grid items-center gap-x-8 gap-y-5 p-5 md:grid-cols-[180px_minmax(0,1fr)_auto]"><Photo name={["room1", "room3", "room2"][i % 3]} sizes="180px" className="h-32 rounded-[12px] max-md:h-44" />
          <div><h3 className="text-[21px]">{r.name}</h3><ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-muted"><li className="flex items-center gap-1.5"><BedDouble size={16} />{r.beds}</li><li className="flex items-center gap-1.5"><Users size={16} />Sleeps {r.sleeps}</li><li>{r.size} m²</li></ul><p className="mt-3 flex flex-wrap gap-x-5 text-[15px]">{r.breakfast && <span className="flex items-center gap-1.5 text-ok"><Coffee size={16} />Breakfast is in the price</span>}<span className={r.free ? "text-ok" : "text-muted"}>{r.free ? `Free to cancel until ${dayShort(addDays(q.in, -2))}` : "No refund if you cancel"}</span></p>{r.left < 4 && <p className="mt-1 text-[15px] font-medium text-bad">{r.left === 1 ? "Last one" : `Only ${r.left} left`} at this price</p>}</div>
          <div className="flex items-center justify-between gap-6 md:flex-col md:items-end md:gap-3"><p className="md:text-right">{r.was && <s className="num block text-[15px] text-muted">{taka(r.was * n * q.rooms)}</s>}<span className="num text-[24px] font-medium tracking-[-.03em]">{taka(r.price * n * q.rooms)}</span><span className="block text-[15px] text-muted">{plural(n, "night")}, plus 15% VAT and service</span></p><button type="button" disabled={tight} onClick={() => book(r)} className="btn btn-ink btn-sm">{tight ? `Too small for ${guests}` : "Book this room"}</button></div></li>); })}</ul>
    </div>
  );
}
