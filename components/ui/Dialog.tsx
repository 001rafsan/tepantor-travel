"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cx } from "@/lib/format";

/** Native dialog: focus stays inside, Escape closes, the page behind does not move. */
export function Dialog({ open, onClose, title, children, side, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: boolean; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) { d.showModal(); window.dispatchEvent(new Event("scroll-lock")); }
    if (!open && d.open) d.close();
    if (!open) window.dispatchEvent(new Event("scroll-free"));
    return () => { if (open) window.dispatchEvent(new Event("scroll-free")); };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} data-lenis-prevent
      className={cx("bg-paper text-ink backdrop:bg-ink/45 max-w-none max-h-none", side ? "sheet m-0 ml-auto h-dvh w-full sm:w-[480px]" : cx("m-auto w-[calc(100%-32px)] rounded-[22px]", wide ? "sm:w-[860px]" : "sm:w-[460px]", "max-h-[calc(100dvh-32px)]"))}>
      {open && (
        <div className={cx("flex flex-col", side && "h-full")}>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-paper px-6 pt-5 pb-3">
            <h2 className="title-md">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="round-btn -mr-2 shrink-0 border-transparent"><X size={20} /></button>
          </div>
          <div className={cx("px-6 pb-6", side && "flex-1 overflow-y-auto")}>{children}</div>
        </div>
      )}
    </dialog>
  );
}
