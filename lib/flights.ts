import { airport, flyMins, km, offset, type Airport } from "./places";
import { addDays, toDate, today } from "./format";

/**
 * Sample fare engine. It makes the same believable flights for the same search every time.
 * Replace `searchFlights` with a call to a real GDS or aggregator; the pages only use the types below.
 */
export type Cabin = "Economy" | "Premium" | "Business";
export type FareType = "Regular" | "Student" | "Umrah";
export type Pax = { adt: number; chd: number; inf: number };
export type Hop = { from: string; to: string; date: string };
export type Segment = { air: string; no: string; from: string; to: string; dep: number; arr: number; mins: number; craft: string };
export type Leg = { segs: Segment[]; mins: number; stops: number };
export type Offer = {
  id: string; air: string; legs: Leg[]; cabin: Cabin; fareType: FareType;
  base: number; tax: number; adult: number; total: number;
  refundable: boolean; bag: number; meal: boolean; seats: number; cancelFee: number; changeFee: number;
};

type Airline = { code: string; name: string; hubs: string[]; reach?: string[]; tone: string; rate: number; bag: number; meal: boolean };
const HOME = ["CXB", "CGP", "ZYL", "JSR", "RJH", "SPD", "BZL"];
export const airlines: Airline[] = [
  { code: "BG", name: "Biman Bangladesh", hubs: ["DAC"], reach: [...HOME, "CCU", "DEL", "KTM", "BKK", "SIN", "KUL", "DXB", "AUH", "DOH", "JED", "MED", "RUH", "LHR", "NRT", "CAN", "YYZ"], tone: "#0b6b4f", rate: 0.98, bag: 30, meal: true },
  { code: "BS", name: "US-Bangla", hubs: ["DAC"], reach: [...HOME, "CCU", "MAA", "BKK", "SIN", "KUL", "DXB", "DOH", "MLE", "CAN", "JED"], tone: "#16479d", rate: 0.93, bag: 25, meal: true },
  { code: "VQ", name: "NOVOAIR", hubs: ["DAC"], reach: ["CXB", "CGP", "ZYL", "JSR", "RJH", "SPD", "CCU"], tone: "#b5272d", rate: 0.9, bag: 20, meal: false },
  { code: "2A", name: "Air Astra", hubs: ["DAC"], reach: ["CXB", "CGP", "ZYL", "SPD"], tone: "#c2410c", rate: 0.88, bag: 20, meal: false },
  { code: "6E", name: "IndiGo", hubs: ["CCU", "DEL", "MAA"], tone: "#1f3a93", rate: 0.84, bag: 20, meal: false },
  { code: "TG", name: "Thai Airways", hubs: ["BKK"], tone: "#5b2a86", rate: 1.06, bag: 30, meal: true },
  { code: "SQ", name: "Singapore Airlines", hubs: ["SIN"], tone: "#1d2f5f", rate: 1.22, bag: 30, meal: true },
  { code: "MH", name: "Malaysia Airlines", hubs: ["KUL"], tone: "#0a4a8f", rate: 1.0, bag: 30, meal: true },
  { code: "UL", name: "SriLankan", hubs: ["CMB"], tone: "#0f5c7a", rate: 0.95, bag: 30, meal: true },
  { code: "KB", name: "Druk Air", hubs: ["PBH"], tone: "#a8620a", rate: 1.1, bag: 20, meal: true },
  { code: "EK", name: "Emirates", hubs: ["DXB"], tone: "#b3202c", rate: 1.18, bag: 30, meal: true },
  { code: "QR", name: "Qatar Airways", hubs: ["DOH"], tone: "#6b1f3f", rate: 1.16, bag: 30, meal: true },
  { code: "SV", name: "Saudia", hubs: ["JED", "RUH"], tone: "#0f6148", rate: 1.02, bag: 46, meal: true },
  { code: "TK", name: "Turkish Airlines", hubs: ["IST"], tone: "#b0182b", rate: 1.1, bag: 30, meal: true },
  { code: "CZ", name: "China Southern", hubs: ["CAN"], tone: "#0b6aa8", rate: 0.9, bag: 46, meal: true },
];
export const airline = (c: string) => airlines.find((x) => x.code === c)!;

const rng = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const pick = <T,>(r: () => number, l: T[]) => l[Math.floor(r() * l.length)];
const utc = (day: string, mins: number, at: Airport) => toDate(day).getTime() + (mins - offset(at.tz, day)) * 6e4;
/** Clock time at the airport, from a UTC stamp. */
export const clock = (ms: number, code: string) => {
  const day = new Date(ms).toISOString().slice(0, 10), d = new Date(ms + offset(airport(code).tz, day) * 6e4);
  return { time: d.toISOString().slice(11, 16), day: d.toISOString().slice(0, 10), hour: d.getUTCHours() };
};

const home = (c: string) => airport(c).country === "Bangladesh";
/** Which way this airline gets from A to B: directly, through its hub, or not at all. */
const route = (l: Airline, A: string, B: string): string[] | null => {
  const serves = (hub: string, p: string) => (l.reach ? l.reach.includes(p) : !home(p) || p === "DAC") && hub !== p;
  for (const h of l.hubs) if ((h === A && serves(h, B)) || (h === B && serves(h, A))) return [A, B];
  const h = l.hubs[0];
  if (!serves(h, A) || !serves(h, B)) return null;
  const a = airport(A), b = airport(B), m = airport(h), straight = km(a, b);
  if (home(A) && home(B) && !l.reach) return null;
  return (km(a, m) + km(m, b)) / Math.max(straight, 350) < 2.1 ? [A, h, B] : null;
};

const dayRate = (day: string) => {
  const wd = toDate(day).getUTCDay(), ahead = (toDate(day).getTime() - toDate(today()).getTime()) / 864e5;
  return (wd === 4 || wd === 5 ? 1.12 : wd === 6 ? 1.05 : 0.97) * (ahead < 4 ? 1.24 : ahead < 12 ? 1.08 : ahead > 60 ? 0.94 : 1) * (0.95 + rng("d" + day)() * 0.1);
};
const oneWay = (path: string[], day: string) => {
  const d = path.slice(1).reduce((s, p, i) => s + km(airport(path[i]), airport(p)), 0);
  const inside = path.every(home);
  return (inside ? 2700 + d * 4.2 : 7600 + d * (path.length > 2 ? 5.1 : 5.9)) * dayRate(day);
};
const craft = (d: number, r: () => number) => (d < 500 ? pick(r, ["ATR 72-600", "Dash 8-400"]) : d < 4200 ? pick(r, ["Boeing 737-800", "Airbus A320", "Airbus A321neo"]) : pick(r, ["Boeing 787-9", "Boeing 777-300ER", "Airbus A350-900"]));

const makeLeg = (l: Airline, path: string[], day: string, start: number, r: () => number): Leg => {
  const segs: Segment[] = [];
  let t = utc(day, start, airport(path[0]));
  path.slice(1).forEach((to, i) => {
    const from = path[i], d = km(airport(from), airport(to)), mins = flyMins(d);
    if (i) t += (70 + Math.floor(r() * 50) * 5) * 6e4;
    segs.push({ air: l.code, no: `${l.code} ${100 + Math.floor(r() * 880)}`, from, to, dep: t, arr: t + mins * 6e4, mins, craft: craft(d, r) });
    t += mins * 6e4;
  });
  return { segs, stops: segs.length - 1, mins: Math.round((segs[segs.length - 1].arr - segs[0].dep) / 6e4) };
};

const CABIN: Record<Cabin, number> = { Economy: 1, Premium: 1.55, Business: 2.8 };
const FARE: Record<FareType, number> = { Regular: 1, Student: 0.93, Umrah: 0.96 };

export function searchFlights(hops: Hop[], pax: Pax, cabin: Cabin, fareType: FareType = "Regular"): Offer[] {
  const out: Offer[] = [];
  if (hops.some((h) => h.from === h.to)) return out;
  for (const l of airlines) {
    const paths = hops.map((h) => route(l, h.from, h.to));
    if (paths.some((p) => !p)) continue;
    const r = rng(l.code + hops.map((h) => h.from + h.to + h.date).join() + cabin);
    const inside = hops.every((h) => home(h.from) && home(h.to));
    const n = inside ? 3 + Math.floor(r() * 2) : 1 + Math.floor(r() * 2.6);
    for (let i = 0; i < n; i++) {
      const legs = hops.map((h, k) => makeLeg(l, paths[k]!, h.date, (inside ? 420 : 60) + Math.floor(((i + r()) / n) * (inside ? 800 : 1300) / 5) * 5, r));
      if (legs.some((g, k) => k && g.segs[0].dep < legs[k - 1].segs[legs[k - 1].segs.length - 1].arr + 36e5)) continue;
      const raw = hops.reduce((s, h, k) => s + oneWay(paths[k]!, h.date), 0) * (hops.length > 1 ? 0.92 : 1);
      const base = Math.round((raw * l.rate * CABIN[cabin] * FARE[fareType] * (0.92 + r() * 0.22)) / 10) * 10;
      const tax = Math.round((inside ? 1125 * hops.length : 3400 + base * 0.13) / 5) * 5;
      const adult = base + tax, refundable = r() > 0.35;
      out.push({
        id: `${l.code}${i}${hops.map((h) => h.date.slice(5)).join("")}`, air: l.code, legs, cabin, fareType, base, tax, adult,
        total: adult * pax.adt + Math.round(base * 0.75 + tax) * pax.chd + Math.round(base * 0.1 + 1200) * pax.inf,
        refundable, bag: (inside ? 20 : l.bag) + (cabin === "Business" ? 10 : 0) + (fareType === "Student" ? 10 : 0), meal: l.meal, seats: 1 + Math.floor(r() * 9),
        cancelFee: Math.round((inside ? 1500 : 6500) * (refundable ? 1 : 2.2) / 100) * 100, changeFee: inside ? 1000 : 4500,
      });
    }
  }
  return out.sort((x, y) => x.total - y.total);
}
/** Lowest one-adult fare on a day, for the date strip and the "from" prices. */
const lowCache = new Map<string, number>();
export const lowest = (from: string, to: string, date: string, cabin: Cabin = "Economy") => {
  const k = from + to + date + cabin;
  if (!lowCache.has(k)) lowCache.set(k, searchFlights([{ from, to, date }], { adt: 1, chd: 0, inf: 0 }, cabin)[0]?.adult ?? 0);
  return lowCache.get(k)!;
};
export const lowestSoon = (from: string, to: string) => {
  let best = Infinity, day = "";
  for (let i = 12; i < 34; i += 3) { const d = addDays(today(), i), p = lowest(from, to, d); if (p && p < best) { best = p; day = d; } }
  return { price: best === Infinity ? 0 : best, day };
};

/** Search <-> address bar, so a result page can be shared and the back button works. */
export type Trip = "oneway" | "round" | "multi";
export type FlightQuery = { trip: Trip; hops: Hop[]; pax: Pax; cabin: Cabin; fare: FareType };
export const toQuery = (q: FlightQuery) => {
  const p = new URLSearchParams({ trip: q.trip, r: q.hops.map((h) => `${h.from}-${h.to}-${h.date.replaceAll("-", "")}`).join("_"), pax: `${q.pax.adt}.${q.pax.chd}.${q.pax.inf}`, cabin: q.cabin, fare: q.fare });
  return p.toString();
};
export const defaultQuery = (): FlightQuery => ({ trip: "round", hops: [{ from: "DAC", to: "KTM", date: addDays(today(), 18) }, { from: "KTM", to: "DAC", date: addDays(today(), 23) }], pax: { adt: 1, chd: 0, inf: 0 }, cabin: "Economy", fare: "Regular" });
export const fromQuery = (p: URLSearchParams): FlightQuery => {
  const d = defaultQuery(), t = today();
  const hops = (p.get("r") ?? "").split("_").map((s) => s.split("-")).filter((x) => x.length === 3 && airport(x[0]).code === x[0] && airport(x[1]).code === x[1] && /^\d{8}$/.test(x[2]))
    .slice(0, 4).map(([from, to, x]) => { const day = `${x.slice(0, 4)}-${x.slice(4, 6)}-${x.slice(6)}`; return { from, to, date: Number.isNaN(toDate(day).getTime()) || day < t ? t : day }; });
  if (!hops.length) return d;
  const n = (p.get("pax") ?? "1.0.0").split(".").map((x) => Math.max(0, Math.min(9, parseInt(x) || 0)));
  const trip = p.get("trip"), cabin = p.get("cabin"), fare = p.get("fare");
  return {
    trip: hops.length === 1 ? "oneway" : trip === "multi" || hops.length > 2 ? "multi" : "round", hops,
    pax: { adt: Math.max(1, n[0] || 1), chd: n[1] || 0, inf: Math.min(n[2] || 0, Math.max(1, n[0] || 1)) },
    cabin: cabin === "Business" || cabin === "Premium" ? cabin : "Economy", fare: fare === "Student" || fare === "Umrah" ? fare : "Regular",
  };
};
export const paxCount = (p: Pax) => p.adt + p.chd + p.inf;
