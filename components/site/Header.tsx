"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Phone, ShoppingBag, Ticket, X } from "lucide-react";
import { cx, num } from "@/lib/format";
import { site } from "@/lib/site";
import { set, useStore } from "@/lib/store";
import { Logo } from "./Logo";

const main = [["Flights", "/flights"], ["Hotels", "/hotels"], ["Holidays", "/holidays"], ["Visa", "/visa"], ["Shop", "/shop"], ["Gift card", "/gift-card"], ["Deals", "/deals"]] as const;
const more = [["Medical trips", "/medical"], ["Help and offices", "/support"]] as const;

export function Header() {
  const path = usePathname(), home = path === "/", [solid, setSolid] = useState(false), [open, setOpen] = useState(false);
  const user = useStore((s) => s.user), kori = useStore((s) => s.kori), cart = useStore((s) => Object.values(s.cart).reduce((a, b) => a + b, 0));
  const nav = useRef<HTMLElement>(null), [pill, setPill] = useState({ x: 0, w: 0, on: false });
  useEffect(() => { const f = () => setSolid(scrollY > (!home ? 8 : innerWidth < 1024 ? 40 : innerHeight * 0.72)); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [home]);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { document.documentElement.style.overflow = open ? "clip" : ""; dispatchEvent(new Event(open ? "scroll-lock" : "scroll-free")); }, [open]);
  const over = home && !solid && !open;
  const move = (el: HTMLElement | null) => setPill(el ? { x: el.offsetLeft, w: el.offsetWidth, on: true } : (p) => ({ ...p, on: false }));
  const rest = () => move(nav.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { rest(); const f = () => rest(); document.fonts?.ready.then(f); addEventListener("resize", f); return () => removeEventListener("resize", f); }, [path]);

  return (
    <header className={cx("fixed inset-x-0 top-0 z-60 transition-colors duration-300", over ? "text-white" : "bg-white/95 text-ink shadow-[0_1px_0_rgba(12,18,34,.08)]")}>
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label={site.name + ", home"}><Logo /></Link>
        <nav ref={nav} aria-label="Main" onMouseLeave={rest} className="relative hidden items-center xl:flex">
          <span aria-hidden="true" className={cx("absolute top-0 left-0 h-11 rounded-full transition-[transform,width,opacity] duration-500 ease-[var(--ease-out-soft)]", over ? "bg-white/20" : "bg-mist")} style={{ transform: `translateX(${pill.x}px)`, width: pill.w, opacity: pill.on ? 1 : 0 }} />
          {main.map(([t, h]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? "page" : undefined} onMouseEnter={(e) => move(e.currentTarget)} className="relative flex h-11 items-center px-4 text-[15px] font-medium">{t}</Link>)}
        </nav>
        <div className="flex items-center gap-1">
          <a href={"tel:" + site.phone.replace(/\s/g, "")} className="mr-3 hidden items-center gap-2 text-[15px] font-medium 2xl:flex"><Phone size={17} />{site.phone}</a>
          <Link href="/shop?cart=1" aria-label={`Shop bag, ${cart} items`} className={cx("relative grid size-11 place-items-center rounded-full", !cart && "max-sm:hidden")}><ShoppingBag size={20} />{cart > 0 && <span className="num absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-blue px-1 text-[13px] font-semibold text-white">{cart}</span>}</Link>
          <Link href="/trips" className="hidden h-11 items-center gap-2 px-3 text-[15px] font-medium sm:flex"><Ticket size={19} />My trips</Link>
          {user ? <Link href="/trips" className={cx("btn btn-sm", over ? "btn-white" : "btn-ink")}>{user.name.split(" ")[0]}<span className="num font-normal opacity-75">{num(kori)} Kori</span></Link>
            : <button type="button" onClick={() => set({ login: true })} className={cx("btn btn-sm", over ? "btn-white" : "btn-ink")}>Sign in</button>}
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} className="-mr-2 grid size-11 place-items-center rounded-full xl:hidden">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Menu" data-lenis-prevent className="wrap fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto bg-white pb-10 xl:hidden">
          {[["Home", "/"], ...main, ["My trips", "/trips"], ...more].map(([t, h], i) => <Link key={h} href={h} onClick={() => setOpen(false)} style={{ "--i": i } as React.CSSProperties} className="rise flex items-center border-b border-line py-3.5 text-[26px] font-medium tracking-[-.03em]">{t}</Link>)}
          <a href={"tel:" + site.phone.replace(/\s/g, "")} className="btn btn-blue mt-8 w-full"><Phone size={18} />Call {site.phone}</a>
        </nav>
      )}
    </header>
  );
}
