"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Minus, Plane } from "lucide-react";
import { Gallery } from "@/components/Hotels";
import { Count } from "@/components/search/Count";
import { Empty } from "@/components/flights/Results";
import { Photo } from "@/components/ui/Photo";
import { Save } from "@/components/ui/Save";
import { Tilt } from "@/components/ui/Tilt";
import { addDays, cx, dayLong, dayShort, plural, taka, today } from "@/lib/format";
import { holidays, kinds, type Holiday } from "@/lib/holidays";
import { set } from "@/lib/store";

export function Card({ h, i = 0, tall }: { h: Holiday; i?: number; tall?: boolean }) {
  return (
    <div className="rise" style={{ "--i": Math.min(i, 8) } as React.CSSProperties}><Tilt>
      <article className={cx("group relative overflow-hidden rounded-[22px] bg-ink text-white", tall ? "h-[500px]" : "h-[420px]")}><Photo name={h.photo} sizes="(min-width: 1024px) 420px, 94vw" className="absolute! inset-0" imgClass="transition-transform duration-1000 ease-[var(--ease-out-soft)] group-hover:scale-105" /><div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,12,24,.88)_4%,rgba(8,12,24,.5)_36%,transparent_64%)]" />
        <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between"><span className="rounded-full bg-white px-3.5 py-1.5 text-[14px] font-medium text-ink">{h.left < 6 ? `${h.left} places left` : plural(h.days, "day")}</span><Save id={"holiday:" + h.slug} name={h.name} /></div>
        <div className="absolute inset-x-0 bottom-0 p-6"><h3 className="text-[27px] leading-[1.06]!"><Link href={"/holidays/" + h.slug} className="after:absolute after:inset-0">{h.name}</Link></h3><p className="mt-2 text-[16px] text-white/85">{h.line}</p><p className="num mt-4 flex items-baseline gap-2.5 text-[20px] font-medium">{taka(h.price)}{h.was && <s className="text-[15px] font-normal text-white/65">{taka(h.was)}</s>}<span className="text-[15px] font-normal text-white/80">each, {h.days} days</span></p></div></article></Tilt></div>
  );
}
export function HolidayList() {
  const p = useSearchParams(), router = useRouter(), kind = p.get("kind") ?? "All", [days, setDays] = useState("Any length"), [sort, setSort] = useState("Best match");
  const len: Record<string, (d: number) => boolean> = { "Any length": () => true, "Up to 4 days": (d) => d <= 4, "5 to 7 days": (d) => d > 4 && d < 8, "8 days or more": (d) => d > 7 };
  let list = holidays.filter((h) => (kind === "All" || h.kinds.includes(kind as never)) && len[days](h.days)); if (sort === "Lowest price") list = [...list].sort((a, b) => a.price - b.price); if (sort === "Shortest") list = [...list].sort((a, b) => a.days - b.days);
  return (
    <div className="wrap mt-10 pb-28"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6"><div className="noscroll -mx-4 flex gap-2 overflow-x-auto px-4">{["All", ...kinds].map((k) => <button key={k} type="button" className="chip shrink-0" aria-pressed={kind === k} onClick={() => router.replace("/holidays" + (k === "All" ? "" : "?" + new URLSearchParams({ kind: k })), { scroll: false })}>{k}</button>)}</div>
      <div className="flex gap-4 text-[15px]"><select aria-label="Length" className="h-11 bg-transparent font-medium" value={days} onChange={(e) => setDays(e.target.value)}>{Object.keys(len).map((x) => <option key={x}>{x}</option>)}</select><select aria-label="Sort" className="h-11 bg-transparent font-medium" value={sort} onChange={(e) => setSort(e.target.value)}>{["Best match", "Lowest price", "Shortest"].map((x) => <option key={x}>{x}</option>)}</select></div></div>
      {list.length ? <div key={kind + days + sort} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((h, i) => <Card key={h.slug} h={h} i={i} tall={i % 5 === 0} />)}</div> : <div className="mt-8"><Empty title="Nothing that short, or that long" text="Try another length. We can also plan one just for you." action={<Link href="/support" className="btn btn-ink mt-6">Ask us</Link>} /></div>}</div>
  );
}

/** Days on a line that fills as you read. */
function Plan({ plan }: { plan: [string, string][] }) {
  const ref = useRef<HTMLOListElement>(null), line = useRef<HTMLSpanElement>(null), [at, setAt] = useState(0);
  useEffect(() => { let raf = 0; const f = () => { raf = 0; if (!ref.current) return; const r = ref.current!.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height)); line.current!.style.transform = `scaleY(${p})`; setAt([...ref.current!.querySelectorAll("li")].filter((l) => l.getBoundingClientRect().top < innerHeight * 0.6).length); }; const on = () => { raf ||= requestAnimationFrame(f); }; f(); addEventListener("scroll", on, { passive: true }); return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); }; }, []);
  return <ol ref={ref} className="relative mt-8 grid gap-9 pl-14"><span aria-hidden="true" className="absolute bottom-3 left-[17px] top-3 w-0.5 bg-line" /><span ref={line} aria-hidden="true" className="absolute bottom-3 left-[17px] top-3 w-0.5 origin-top bg-blue" />{plan.map(([t, d], i) => <li key={i} className="relative"><span aria-hidden="true" className={cx("num absolute -left-14 top-0 grid size-9 place-items-center rounded-full border-2 text-[15px] font-semibold transition-colors duration-300", i < at ? "border-blue bg-blue text-white" : "border-line bg-white text-muted")}>{i + 1}</span><h3 className="pt-1 text-[21px]">{t}</h3><p className="mt-1.5 max-w-[56ch] text-muted">{d}</p></li>)}</ol>;
}

export function HolidayView({ h }: { h: Holiday }) {
  const router = useRouter(), [n, setN] = useState(2), [room, setRoom] = useState(1), [d, setD] = useState(0);
  const dates = useMemo(() => { const out: string[] = []; let x = addDays(today(), h.visa.startsWith("No visa") ? 5 : 21); while (out.length < 5) { out.push(x); x = addDays(x, Math.max(h.everyDays, 3)); } return out; }, [h]);
  const rooms: [string, number][] = [["Three to a room", 0.94], ["Two to a room", 1], ["A room alone", 1.28]], each = Math.round((h.price * rooms[room][1]) / 100) * 100, total = each * n;
  const book = () => { set({ draft: { kind: "holiday", title: h.name, sub: `${plural(h.days, "day")}, ${plural(n, "person", "people")}, ${rooms[room][0].toLowerCase()}`, photo: h.photo, date: dates[d], people: n, back: "/holidays/" + h.slug, facts: [["Leaves", dayShort(dates[d])], ["Back", dayShort(addDays(dates[d], h.days - 1))], ["People", String(n)], ["Room", rooms[room][0]]], lines: [{ label: `${taka(each)} × ${plural(n, "person", "people")}`, amount: total }] } }); router.push("/book"); };
  const others = holidays.filter((x) => x.slug !== h.slug && x.kinds.some((k) => h.kinds.includes(k))).slice(0, 3);
  return (
    <div className="wrap pb-28 pt-[96px]"><Gallery names={[h.photo, ...h.more]} title={h.name} />
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div><div className="flex items-start justify-between gap-4"><h1 className="title-xl">{h.name}</h1><Save id={"holiday:" + h.slug} name={h.name} className="shrink-0 border border-line" /></div><p className="mt-5 max-w-[52ch] text-[20px]">{h.line}</p><p className="mt-5 flex flex-wrap gap-2"><span className="tag">{plural(h.days, "day")}, {plural(h.days - 1, "night")}</span><span className="tag">{h.group ? "Small group, up to 16" : "Private, just you"}</span><span className="tag">{h.country}</span></p>
          <h2 className="title-lg mt-16">Day by day</h2><Plan plan={h.plan} />
          <div className="mt-16 grid gap-10 sm:grid-cols-2"><div><h2 className="title-md">In the price</h2><ul className="mt-4 grid gap-3">{h.has.map((x) => <li key={x} className="flex gap-3"><Check size={20} className="mt-0.5 shrink-0 text-ok" />{x}</li>)}</ul></div><div><h2 className="title-md">Not in the price</h2><ul className="mt-4 grid gap-3 text-muted">{h.not.map((x) => <li key={x} className="flex gap-3"><Minus size={20} className="mt-0.5 shrink-0" />{x}</li>)}</ul></div></div>
          <p className="mt-12 rounded-[18px] bg-wash p-6 text-[18px]">{h.visa} <Link href={h.country === "Bangladesh" ? "/support" : "/visa"} className="link">{h.country === "Bangladesh" ? "Ask us anything" : "See the papers"}</Link></p></div>
        <aside className="card p-6 lg:sticky lg:top-24" aria-label="Book this holiday"><p className="flex items-baseline gap-3"><span className="num text-[34px] font-medium tracking-[-.04em]">{taka(each)}</span><span className="text-muted">each</span></p>
          <fieldset className="mt-5"><legend className="mb-2 font-medium">Leave on</legend><div className="flex flex-wrap gap-2">{dates.map((x, i) => <button key={x} type="button" className="chip num px-4!" aria-pressed={d === i} aria-label={dayLong(x)} onClick={() => setD(i)}>{dayShort(x)}</button>)}</div></fieldset>
          <fieldset className="mt-5"><legend className="mb-1 font-medium">Room</legend>{rooms.map(([t], i) => <label key={t} className="check"><input type="radio" name="room" checked={room === i} onChange={() => setRoom(i)} />{t}</label>)}</fieldset>
          <div className="mt-3 border-t border-line pt-2"><Count label="People" hint={h.left < 10 ? `${h.left} places left` : undefined} value={n} min={1} max={h.left} onChange={setN} /></div>
          <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4"><span className="font-medium">Total</span><span className="num text-[26px] font-medium tracking-[-.035em]">{taka(total)}</span></div><button type="button" onClick={book} className="btn btn-ink mt-5 min-h-14! w-full text-[17px]">Book it</button><p className="mt-4 flex items-center gap-2 text-[15px] text-muted"><Plane size={16} />Free to cancel until {dayShort(addDays(dates[d], -14) < today() ? today() : addDays(dates[d], -14))}</p></aside>
      </div>
      <h2 className="title-lg mt-24">You may also like</h2><div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{others.map((x, i) => <Card key={x.slug} h={x} i={i} />)}</div>
    </div>
  );
}
