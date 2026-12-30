import Link from "next/link";
import { site } from "@/lib/site";
import { Bird } from "./Logo";

const cols: [string, [string, string][]][] = [
  ["Book", [["Flights", "/flights"], ["Hotels", "/hotels"], ["Holidays", "/holidays"], ["Umrah", "/holidays?kind=Umrah"], ["Visa", "/visa"], ["Medical trips", "/medical"]]],
  ["More", [["Deals", "/deals"], ["Gift card", "/gift-card"], ["Travel shop", "/shop"], ["My trips", "/trips"]]],
  ["Help", [["Questions", "/support"], ["Refunds and changes", "/support#refunds"], ["Our offices", "/support#offices"], ["Photo credits", "/credits"]]],
];
export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="wrap grid gap-12 pt-20 pb-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <p className="title-md max-w-[14ch]">Stuck somewhere? Call, day or night.</p>
          <a href={"tel:" + site.phone.replace(/\s/g, "")} className="num mt-5 inline-block text-[clamp(1.75rem,3vw,2.5rem)] font-medium tracking-[-.03em] hover:text-sun">{site.phone}</a>
          <p className="mt-2"><a className="link hover:text-sun!" href={"mailto:" + site.email}>{site.email}</a></p>
        </div>
        {cols.map(([t, l]) => <div key={t}><h2 className="text-[16px]! font-medium tracking-normal! text-white/60">{t}</h2><ul className="mt-3">{l.map(([n, h]) => <li key={n}><Link href={h} className="flex min-h-10 items-center hover:text-sun">{n}</Link></li>)}</ul></div>)}
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-white/15 py-6 text-[15px] text-white/65">
        <p>Pay with bKash, Nagad, Visa, Mastercard, American Express or at our offices.</p>
        <p>© {new Date().getFullYear()} {site.name}{site.demo && ". Preview build: fares, hotels and packages are samples."}</p>
      </div>
      <p aria-hidden="true" className="pointer-events-none -mb-[.27em] flex items-center justify-center gap-[.08em] whitespace-nowrap text-[clamp(5rem,23vw,24rem)] font-semibold leading-none tracking-[-.065em] text-white/[.07]">{site.name}</p>
    </footer>
  );
}
