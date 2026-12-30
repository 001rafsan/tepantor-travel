"use client";
import { useState } from "react";
import { Paperclip, X } from "lucide-react";
import { makeRef, useStore } from "@/lib/store";
import { site } from "@/lib/site";

export type Choice = { name: string; label: string; options: string[] };
/** A request that a person answers by phone. Connect `send` to your inbox or CRM before launch. */
export function Ask({ choices, message, button, files, done }: { choices: Choice[]; message: string; button: string; files?: string; done: string }) {
  const user = useStore((s) => s.user), [pick, setPick] = useState<Record<string, string>>({}), [name, setName] = useState(""), [phone, setPhone] = useState(""), [text, setText] = useState(""), [list, setList] = useState<string[]>([]), [bad, setBad] = useState<string | null>(null), [ref, setRef] = useState("");
  const send = (e: React.FormEvent) => { e.preventDefault(); const p = (phone || user?.phone || "").replace(/\D/g, "").replace(/^88/, ""); const miss = choices.find((c) => !pick[c.name]); if (miss) return setBad(`${miss.label} Choose one.`); if (!(name || user?.name)) return setBad("Add your name."); if (!/^01[3-9]\d{8}$/.test(p)) return setBad("That phone number looks short. It should be 11 digits, starting 01."); setBad(null); setRef(makeRef()); };
  if (ref) return <div role="status" className="pop rounded-[24px] bg-mist p-7 sm:p-9"><h2 className="title-md">Got it.</h2><p className="mt-3 max-w-[44ch] text-[18px]">{done}</p><p className="num mt-5 text-muted">Your number for this: <b className="font-semibold text-ink">{ref}</b></p>{site.demo && <p className="mt-2 text-[15px] text-muted">Preview build: nothing was sent.</p>}<button type="button" className="btn btn-line btn-sm mt-6" onClick={() => { setRef(""); setText(""); }}>Ask something else</button></div>;
  return (
    <form onSubmit={send} noValidate className="grid gap-7">
      {choices.map((c) => <fieldset key={c.name}><legend className="mb-3 text-[20px] font-medium tracking-[-.02em]">{c.label}</legend><div className="flex flex-wrap gap-2">{c.options.map((o) => <button key={o} type="button" className="chip" aria-pressed={pick[c.name] === o} onClick={() => setPick({ ...pick, [c.name]: o })}>{o}</button>)}</div></fieldset>)}
      <label className="grid gap-1.5"><span className="font-medium">{message}</span><textarea className="field min-h-32! py-3" maxLength={1200} value={text} onChange={(e) => setText(e.target.value)} /></label>
      {files && <div><label className="btn btn-line btn-sm cursor-pointer"><Paperclip size={17} />{files}<input type="file" multiple accept=".pdf,image/*" className="sr-only" onChange={(e) => { const names = [...(e.target.files ?? [])].map((f) => f.name); setList((l) => [...new Set([...l, ...names])].slice(0, 8)); e.target.value = ""; }} /></label>{list.length > 0 && <ul className="mt-3 flex flex-wrap gap-2">{list.map((f) => <li key={f} className="flex items-center gap-1 rounded-full bg-mist pl-4 text-[15px]"><span className="max-w-[24ch] truncate">{f}</span><button type="button" aria-label={`Remove ${f}`} className="grid size-10 place-items-center" onClick={() => setList(list.filter((x) => x !== f))}><X size={15} /></button></li>)}</ul>}</div>}
      <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1.5"><span className="font-medium">Your name</span><input className="field" autoComplete="name" value={name || user?.name || ""} onChange={(e) => setName(e.target.value)} /></label><label className="grid gap-1.5"><span className="font-medium">Phone</span><input type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className="field num" value={phone || user?.phone || ""} onChange={(e) => setPhone(e.target.value)} /></label></div>
      {bad && <p role="alert" className="font-medium text-bad">{bad}</p>}<button className="btn btn-ink min-h-14! text-[17px] sm:justify-self-start sm:px-10!">{button}</button>
    </form>
  );
}
