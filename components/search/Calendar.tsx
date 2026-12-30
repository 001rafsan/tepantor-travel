"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, cx, dayLong, toDate, toIso, today } from "@/lib/format";

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const firstOf = (s: string) => s.slice(0, 8) + "01";
const shift = (s: string, n: number) => { const d = toDate(firstOf(s)); d.setUTCMonth(d.getUTCMonth() + n); return toIso(d); };
const small = (n: number) => (n >= 1e5 ? (n / 1e5).toFixed(1) + "L" : n >= 1e4 ? Math.round(n / 1e3) + "k" : (n / 1e3).toFixed(1) + "k");

/** One day or a from-to range. With `price`, every day shows its lowest fare and the cheapest ones turn green. */
export function Calendar({ from, to, range, min, onPick, price }: { from?: string; to?: string; range?: boolean; min?: string; onPick: (from: string, to?: string) => void; price?: (day: string) => number }) {
  const low = min ?? today(), [month, setMonth] = useState(firstOf(from && from >= low ? from : low)), [half, setHalf] = useState<string | null>(null), [over, setOver] = useState<string | null>(null);
  const a = half ?? from, b = half ? (over && over > half ? over : undefined) : to;
  const months = useMemo(() => [month, shift(month, 1)].map((m) => {
    const start = toDate(m), pad = (start.getUTCDay() + 1) % 7, len = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate(); // week starts on Saturday
    const days = Array.from({ length: len }, (_, i) => { const d = addDays(m, i); return { d, p: price && d >= low ? price(d) : 0 }; });
    const ps = days.map((x) => x.p).filter(Boolean).sort((x, y) => x - y);
    return { m, pad, days, cheap: ps[Math.floor(ps.length * 0.15)] ?? 0 };
  }), [month, price, low]);
  const pick = (d: string) => { if (!range) return onPick(d); if (!half || d < half) { setHalf(d); return; } onPick(half, d); setHalf(null); };
  return (
    <div>
      <div className="grid gap-6 md:grid-cols-2">
        {months.map(({ m, pad, days, cheap }, k) => (
          <div key={m}>
            <div className="mb-2 flex h-11 items-center justify-between">
              {k === 0 ? <button type="button" aria-label="Earlier" disabled={month <= firstOf(low)} onClick={() => setMonth(shift(month, -1))} className="round-btn size-10! border-transparent"><ChevronLeft size={20} /></button> : <span className="w-10" />}
              <p className="font-medium" aria-live="polite">{monthName.format(toDate(m))}</p>
              <button type="button" aria-label="Later" onClick={() => setMonth(shift(month, 1))} className={cx("round-btn size-10! border-transparent", k === 0 && "md:invisible", k === 1 && "max-md:invisible")}><ChevronRight size={20} /></button>
            </div>
            <div className="grid grid-cols-7 text-center text-[14px] text-muted">{["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => <span key={d} className="pb-1">{d}</span>)}</div>
            <div className="grid grid-cols-7 gap-y-1" onMouseLeave={() => setOver(null)}>
              {Array.from({ length: pad }, (_, i) => <span key={i} />)}
              {days.map(({ d, p }) => {
                const off = d < low, end = d === a || d === b, mid = !!a && !!b && d > a && d < b;
                return (
                  <button key={d} type="button" disabled={off} aria-label={dayLong(d) + (p ? `, from ${Math.round(p)} taka` : "")} aria-pressed={end} onMouseEnter={() => setOver(d)} onClick={() => pick(d)}
                    className={cx("num flex flex-col items-center justify-center leading-none transition-colors", price ? "h-[52px]" : "h-11", off && "opacity-30", mid ? "bg-wash" : "rounded-[10px]", end ? "rounded-[10px] bg-ink text-white" : !off && "hover:bg-mist")}>
                    <span className="font-medium">{+d.slice(8)}</span>{!!p && <span className={cx("mt-1 text-[13px] tracking-tight", end ? "text-white/80" : p <= cheap ? "font-semibold text-ok" : "text-muted")}>{small(p)}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[14px] text-muted">{half ? "Now pick the day you come back." : price ? "Lowest one-way fare per adult, in taka. Green days are the cheapest." : range ? "Pick the first day, then the last." : "Pick a day."}</p>
    </div>
  );
}
