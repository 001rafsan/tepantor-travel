"use client";
import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { site } from "@/lib/site";

/** The last call: send a rough idea, or open WhatsApp with the message already written. */
export function Rough() {
  const ref = useRef<HTMLElement>(null), pic = useRef<HTMLDivElement>(null), [f, setF] = useState({ where: "", when: "", who: "", phone: "" }), [state, setState] = useState<"" | "bad" | "done">("");
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; let raf = 0; const g = () => { raf = 0; if (!ref.current) return; const r = ref.current!.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) pic.current!.style.transform = `translate3d(0, ${((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * -9}%, 0) scale(1.18)`; }; const on = () => { raf ||= requestAnimationFrame(g); }; g(); addEventListener("scroll", on, { passive: true }); return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); }; }, []);
  const send = (e: React.FormEvent) => { e.preventDefault(); if (!/^(\+?88)?01[3-9]\d{8}$/.test(f.phone.replace(/[\s-]/g, ""))) return setState("bad"); try { localStorage.setItem("tepantor-idea", JSON.stringify(f)); } catch {} setState("done"); };
  const text = `Hello, I would like a trip${f.where && " to " + f.where}${f.when && ", around " + f.when}${f.who && ", for " + f.who}.`;
  const input = "w-full min-h-14 border-0 border-b border-white/45 bg-transparent text-[19px] font-medium text-white placeholder:text-white/65 focus:border-white focus:outline-none";
  return (
    <section ref={ref} className="relative mt-28 overflow-clip bg-ink text-white lg:mt-44" aria-label="Plan a trip with us">
      <div ref={pic} className="absolute inset-0 scale-[1.18]"><Photo name="dusk" className="size-full" imgClass="object-[50%_60%]" /></div><div className="absolute inset-0 bg-ink/45" />
      <div className="wrap relative grid gap-12 py-24 lg:grid-cols-2 lg:py-36">
        <div><h2 className="title-xl">Only have a rough idea?</h2><p className="mt-5 max-w-[42ch] text-[19px]">That is enough. Tell us the place or just the mood, and someone calls back the same day with two or three ways to do it.</p><a className="btn btn-white mt-8" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Write on WhatsApp</a></div>
        {state === "done" ? <div className="rise self-center"><p className="title-lg">Got it.</p><p className="mt-3 max-w-[40ch] text-[19px]">{site.demo ? "Preview build: this was kept in your browser and not sent. Connect the form to email or a CRM before launch." : `We will call ${f.phone} today between 10 am and 8 pm.`}</p></div> : (
          <form onSubmit={send} noValidate className="grid content-center gap-3">
            <input aria-label="Where to" className={input} placeholder="Somewhere cold, or Bali" value={f.where} onChange={(e) => setF({ ...f, where: e.target.value })} />
            <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2"><input aria-label="When" className={input} placeholder="After Eid, 5 days" value={f.when} onChange={(e) => setF({ ...f, when: e.target.value })} /><input aria-label="Who is going" className={input} placeholder="2 adults, 1 child" value={f.who} onChange={(e) => setF({ ...f, who: e.target.value })} /></div>
            <input aria-label="Your mobile number" aria-invalid={state === "bad"} type="tel" className={input} placeholder="Your mobile number" value={f.phone} onChange={(e) => { setF({ ...f, phone: e.target.value }); setState(""); }} />
            {state === "bad" && <p role="alert" className="font-medium">Add an 11-digit mobile number so we can call you back.</p>}
            <button className="btn btn-blue mt-4 justify-self-start">Call me back</button>
          </form>)}
      </div>
    </section>
  );
}
