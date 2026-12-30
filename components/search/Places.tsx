"use client";
import { useMemo, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { cx } from "@/lib/format";

export type Option = { value: string; title: string; sub: string; code?: string; top?: boolean };
/** A type-to-find list. Arrow keys move, Enter picks. */
export function Places({ options, value, onPick, placeholder }: { options: Option[]; value?: string; onPick: (v: string) => void; placeholder: string }) {
  const [q, setQ] = useState(""), [at, setAt] = useState(0), list = useRef<HTMLUListElement>(null);
  const found = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return options.filter((o) => o.top !== false);
    const score = (o: Option) => (o.code?.toLowerCase() === s ? 0 : o.title.toLowerCase().startsWith(s) ? 1 : 2);
    return options.filter((o) => `${o.title} ${o.sub} ${o.code ?? ""}`.toLowerCase().includes(s)).sort((a, b) => score(a) - score(b));
  }, [q, options]);
  const go = (n: number) => { const i = Math.max(0, Math.min(found.length - 1, n)); setAt(i); list.current?.children[i]?.scrollIntoView({ block: "nearest" }); };
  return (
    <div>
      <div className="relative"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input data-focus role="combobox" aria-expanded="true" aria-controls="place-list" aria-label={placeholder} className="field pl-11!" placeholder={placeholder} value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); go(at + 1); } if (e.key === "ArrowUp") { e.preventDefault(); go(at - 1); } if (e.key === "Enter") { e.preventDefault(); if (found[at]) onPick(found[at].value); } }} /></div>
      <ul ref={list} id="place-list" role="listbox" className="mt-2 overflow-y-auto md:max-h-[300px]">
        {found.map((o, i) => (
          <li key={o.value} role="option" aria-selected={o.value === value}>
            <button type="button" tabIndex={-1} onMouseEnter={() => setAt(i)} onClick={() => onPick(o.value)} className={cx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", i === at && "bg-mist")}>
              <MapPin size={18} className={cx("shrink-0", o.value === value ? "text-blue" : "text-muted")} />
              <span className="min-w-0 flex-1"><span className="block font-medium">{o.title}</span><span className="block truncate text-[14px] text-muted">{o.sub}</span></span>
              {o.code && <span className="num text-[15px] font-semibold text-muted">{o.code}</span>}
            </button>
          </li>
        ))}
        {!found.length && <li className="px-3 py-6 text-muted">Nothing matches “{q}”. Try the city name or its 3-letter airport code.</li>}
      </ul>
    </div>
  );
}
