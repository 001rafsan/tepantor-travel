const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const taka = (n: number) => "৳" + inr.format(Math.round(n));
export const num = (n: number) => inr.format(Math.round(n));

/** Dates travel through the app as "YYYY-MM-DD" and are read as UTC, so no time zone can shift them. */
export const toDate = (s: string) => new Date(s + "T00:00:00Z");
export const toIso = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (s: string, n: number) => toIso(new Date(toDate(s).getTime() + n * 864e5));
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const nights = (a: string, b: string) => Math.max(1, Math.round((toDate(b).getTime() - toDate(a).getTime()) / 864e5));

const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o });
const short = f({ day: "numeric", month: "short" });
const long = f({ weekday: "short", day: "numeric", month: "short", year: "numeric" });
const wk = f({ weekday: "short" });
export const dayShort = (s: string) => short.format(toDate(s));
export const dayLong = (s: string) => long.format(toDate(s));
export const weekday = (s: string) => wk.format(toDate(s));

export const dur = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`);
export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
