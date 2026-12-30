"use client";
import { cx, taka } from "@/lib/format";
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const seatPrice = (id: string) => { const r = parseInt(id); return r <= 3 ? 1200 : r === 9 || r === 10 ? 900 : /[AF]$/.test(id) ? 350 : 250; };

/** The cabin from above. Picks go to the travellers one after another. */
export function Seats({ seed, small, people, seats, onChange }: { seed: string; small: boolean; people: string[]; seats: string[]; onChange: (s: string[]) => void }) {
  const cols = small ? ["A", "C", "", "D", "F"] : ["A", "B", "C", "", "D", "E", "F"], rows = small ? 14 : 20, next = seats.findIndex((s) => !s);
  const click = (id: string) => { const i = seats.indexOf(id); if (i >= 0) return onChange(seats.map((s, k) => (k === i ? "" : s))); const to = next < 0 ? seats.length - 1 : next; onChange(seats.map((s, k) => (k === to ? id : s))); };
  return (
    <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)]">
      <div className="mx-auto overflow-y-auto rounded-t-[140px] rounded-b-[18px] border border-line bg-mist px-5 pb-6 pt-24 sm:h-[420px]" data-lenis-prevent>
        <div role="group" aria-label="Seat map" className="grid gap-1.5">{Array.from({ length: rows }, (_, r) => r + 1).map((r) => (
          <div key={r} className={cx("flex items-center gap-1.5", (r === 9 || r === 11) && !small && "mt-4")}>{cols.map((c, i) => { if (!c) return <span key={i} className="num w-7 text-center text-[13px] text-muted">{r}</span>; const id = r + c, taken = hash(seed + id) % 100 < 42, at = seats.indexOf(id); return (
            <button key={c} type="button" disabled={taken} aria-pressed={at >= 0} aria-label={`Seat ${id}, ${taken ? "taken" : taka(seatPrice(id))}`} onClick={() => click(id)} className={cx("num grid size-9 place-items-center rounded-t-[10px] rounded-b-[5px] text-[13px] font-semibold transition-colors", taken ? "bg-[#d7dce3] text-transparent" : at >= 0 ? "bg-blue text-white" : r <= 3 ? "border-2 border-sun bg-white hover:bg-[#fdf3e0]" : "border border-[#9aa4b2] bg-white hover:border-blue hover:text-blue")}>{at >= 0 ? at + 1 : c}</button>); })}</div>))}</div>
      </div>
      <div><ul className="grid gap-2">{people.map((p, i) => <li key={i} className={cx("flex items-center justify-between gap-4 rounded-xl border px-4 py-3", i === next ? "border-blue bg-wash" : "border-line")}><span className="font-medium">{i + 1}. {p}</span><span className="num">{seats[i] ? <>{seats[i]} <span className="text-muted">{taka(seatPrice(seats[i]))}</span></> : <span className="text-muted">Not chosen</span>}</span></li>)}</ul>
        <ul className="mt-5 grid gap-2 text-[15px] text-muted"><li className="flex items-center gap-3"><span className="size-5 rounded border-2 border-sun bg-white" />Front rows, first off the plane, {taka(1200)}</li><li className="flex items-center gap-3"><span className="size-5 rounded border border-[#9aa4b2] bg-white" />Window {taka(350)}, middle or aisle {taka(250)}{!small && `, more legroom in rows 9 and 10 ${taka(900)}`}</li><li className="flex items-center gap-3"><span className="size-5 rounded bg-[#d7dce3]" />Taken</li></ul>
        <p className="mt-4 text-[15px] text-muted">Skip this and the airline gives you seats for free at check-in.</p></div>
    </div>
  );
}
