"use client";
import { Minus, Plus } from "lucide-react";
export function Count({ label, hint, value, min = 0, max = 9, onChange }: { label: string; hint?: string; value: number; min?: number; max?: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div><p className="font-medium">{label}</p>{hint && <p className="text-[14px] text-muted">{hint}</p>}</div>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="round-btn size-11!"><Minus size={16} /></button>
        <output className="num w-7 text-center text-[18px] font-medium">{value}</output>
        <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="round-btn size-11!"><Plus size={16} /></button>
      </div>
    </div>
  );
}
