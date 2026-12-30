import type { Metadata } from "next";
import Link from "next/link";
import { Stub } from "@/components/home/Deals";
import { Head } from "@/components/ui/Head";
import { deals } from "@/lib/deals";
import { taka } from "@/lib/format";
import { site } from "@/lib/site";
export const metadata: Metadata = { title: "Deals", description: "Codes that work at checkout on flights, hotels and holidays." };
export default function Page() {
  return (
    <div className="pb-28"><Head title="Codes that work today" text="Copy one, paste it at checkout. One code for each booking." />
      <div className="wrap mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{deals.map((d, i) => <div key={d.code} className="rise flex flex-col" style={{ "--i": i } as React.CSSProperties}><Stub d={d} className="w-full! flex-1" /><p className="num mt-3 px-1 text-[15px] text-muted">On bookings from {taka(d.min)}. Takes off {taka(d.cap)} at most.</p></div>)}
        <div className="flex flex-col justify-between rounded-[18px] bg-ink p-6 text-white"><div><h2 className="text-[24px] tracking-[-.03em]!">Kori, on top of any code</h2><p className="mt-2 text-white/75">You collect 1 for every {taka(site.koriPer)} you spend. Each one takes ৳1 off the next trip.</p></div><Link href="/trips" className="btn btn-white btn-sm mt-6 self-start">See my Kori</Link></div></div>
    </div>
  );
}
