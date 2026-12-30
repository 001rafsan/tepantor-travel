"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { cx } from "@/lib/format";
import { faq } from "@/lib/faq";
/** Questions as folders in a drawer. Opening one lifts the paper out of it. */
export function Folders({ items = faq }: { items?: [string, string][] }) {
  const [on, setOn] = useState<number | null>(0);
  return (
    <div className="grid gap-3">{items.map(([q, a], i) => { const open = on === i; return (
      <div key={q} className="folder rounded-[20px] bg-mist px-2.5 pb-2.5 pt-2.5">
        <div className="fold" data-open={open}><div><div className={cx("mx-2 rounded-t-[14px] bg-white px-6 pb-9 pt-6 shadow-[0_-2px_16px_rgba(12,18,34,.07)] transition-transform duration-500 ease-[var(--ease-out-soft)]", open ? "translate-y-0" : "translate-y-10")}><p className="max-w-[60ch] text-[17px]">{a}</p></div></div></div>
        <h3 className="relative -mt-0">
          <button type="button" aria-expanded={open} onClick={() => setOn(open ? null : i)} className={cx("folder-front group relative flex w-full items-center justify-between gap-5 rounded-[14px] bg-ink px-6 py-5 text-left text-[19px] font-medium tracking-[-.02em] text-white transition-[margin] duration-500", open && "-mt-4")}>{q}<span className={cx("grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,rotate] duration-500", open ? "rotate-45 bg-blue" : "bg-white/15 group-hover:bg-white/30")}><Plus size={19} /></span></button>
        </h3>
      </div>); })}</div>
  );
}
