"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { dayShort } from "@/lib/format";
import { deals, type Deal } from "@/lib/deals";
import { say } from "@/lib/store";

/** A deal looks like a boarding pass: the photo half, a perforation, the stub with the code. */
export function Stub({ d, className = "" }: { d: Deal; className?: string }) {
  const [ok, setOk] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(d.code); } catch { return say(`Your code is ${d.code}`); } setOk(true); say(`${d.code} copied. Paste it at checkout.`); setTimeout(() => setOk(false), 2400); };
  return (
    <article className={"stub group flex w-[min(86vw,430px)] shrink-0 snap-start " + className}>
      <Photo name={d.photo} sizes="150px" className="w-[96px] shrink-0 sm:w-[128px] rounded-l-[18px]" imgClass="transition-transform duration-700 group-hover:scale-105" />
      <div className="flex min-w-0 flex-1 flex-col rounded-r-[18px] border border-l-0 border-line bg-white p-5">
        <h3 className="text-[20px] font-medium">{d.title}</h3><p className="mt-1.5 text-[15px] text-muted">{d.body}</p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-4"><p className="whitespace-nowrap text-[14px] text-muted">Until {dayShort(d.until)}</p>
          <button type="button" onClick={copy} aria-label={`Copy code ${d.code}`} className="num flex h-11 items-center gap-2 rounded-lg border border-dashed border-[#8b95a5] px-3 text-[15px] font-semibold hover:border-blue hover:text-blue">{d.code}{ok ? <Check size={16} /> : <Copy size={16} />}</button></div>
      </div>
    </article>
  );
}
export function Deals() {
  return (
    <section className="pt-20 lg:pt-10" aria-label="Deals">
      <div className="noscroll flex snap-x gap-5 overflow-x-auto px-[max(clamp(16px,3.4vw,48px),calc((100vw-1360px)/2+48px))] pb-2">{deals.map((d) => <Stub key={d.code} d={d} />)}</div>
    </section>
  );
}
