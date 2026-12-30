"use client";
import { Heart } from "lucide-react";
import { cx } from "@/lib/format";
import { toggleSaved, useStore } from "@/lib/store";
export function Save({ id, name, className }: { id: string; name: string; className?: string }) {
  const on = useStore((s) => s.saved.includes(id));
  return <button type="button" aria-pressed={on} aria-label={`${on ? "Remove" : "Save"} ${name}`} onClick={(e) => { e.preventDefault(); toggleSaved(id); }} className={cx("grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink shadow-sm transition-transform hover:scale-105", className)}><Heart size={19} fill={on ? "currentColor" : "none"} className={cx(on && "text-bad")} /></button>;
}
