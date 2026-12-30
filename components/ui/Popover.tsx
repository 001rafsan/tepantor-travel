"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { cx } from "@/lib/format";

/** Panel under (or above) a field. On a phone it becomes a full-height sheet. */
export function Popover({ open, onClose, label, children, width = 380, align = "left" }: { open: boolean; onClose: () => void; label: string; children: ReactNode; width?: number; align?: "left" | "right" }) {
  const ref = useRef<HTMLDivElement>(null), close = useRef(onClose), [up, setUp] = useState(false);
  close.current = onClose;
  useLayoutEffect(() => {
    if (!open || !ref.current) return;
    const host = ref.current.parentElement!.getBoundingClientRect(), h = ref.current.offsetHeight, below = innerHeight - host.bottom - 16, above = host.top - 80;
    setUp(below < h && above > below);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const host = ref.current!.parentElement!, phone = matchMedia("(max-width: 767px)").matches;
    const out = (e: PointerEvent) => { if (!host.contains(e.target as Node)) close.current(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { close.current(); host.querySelector<HTMLElement>("button")?.focus(); } };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", key);
    // Focus without letting the browser scroll the page to the panel.
    ref.current!.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true });
    if (phone) { window.dispatchEvent(new Event("scroll-lock")); document.documentElement.dataset.sheet = "1"; }
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", key); if (phone) { window.dispatchEvent(new Event("scroll-free")); delete document.documentElement.dataset.sheet; } };
  }, [open]);
  if (!open) return null;
  return (
    <div ref={ref} role="dialog" aria-label={label} data-lenis-prevent style={{ "--w": width + "px" } as React.CSSProperties}
      className={cx("pop z-50 bg-paper text-ink shadow-[0_24px_60px_-12px_rgba(12,18,34,.35),0_0_0_1px_rgba(12,18,34,.07)]", "max-md:fixed max-md:inset-0 max-md:overflow-y-auto max-md:p-4",
        "md:absolute md:w-[var(--w)] md:max-w-[calc(100vw-32px)] md:rounded-[18px] md:p-4", align === "right" ? "md:right-0" : "md:left-0", up ? "md:bottom-[calc(100%+8px)]" : "md:top-[calc(100%+8px)]")}>
      <div className="mb-3 flex items-center justify-between md:hidden"><p className="title-md font-medium">{label}</p><button type="button" className="round-btn border-transparent" onClick={onClose} aria-label="Close"><X size={20} /></button></div>
      {children}
    </div>
  );
}
