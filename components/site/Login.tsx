"use client";
import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { site } from "@/lib/site";
import { get, say, set, useStore } from "@/lib/store";

/** Sign in with a phone number and a code. The code check is a stand-in until an SMS service is connected. */
export function Login() {
  const open = useStore((s) => s.login), [step, setStep] = useState(0), [name, setName] = useState(""), [phone, setPhone] = useState(""), [code, setCode] = useState(""), [err, setErr] = useState("");
  const close = () => { set({ login: false }); setStep(0); setErr(""); setCode(""); };
  const next = (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (step === 0) {
      if (!name.trim()) return setErr("Type your name so we know what to call you.");
      if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ""))) return setErr("That number looks incomplete. It should be 11 digits, like 01712 345678.");
      return setStep(1);
    }
    if (!/^\d{4}$/.test(code)) return setErr("The code has 4 digits.");
    const fresh = !get().kori; set((s) => ({ user: { name: name.trim(), phone }, kori: s.kori || 200, login: false }));
    say(`Welcome, ${name.trim().split(" ")[0]}.${fresh ? " 200 Kori added." : ""}`); setStep(0); setCode("");
  };
  return (
    <Dialog open={open} onClose={close} title={step ? "Enter the code" : "Sign in"}>
      <form onSubmit={next} noValidate className="grid gap-4">
        {step === 0 ? (<>
          <p className="text-muted">Keep your trips in one place and collect Kori: 1 for every ৳{site.koriPer} you spend, worth ৳1 each.</p>
          <label key="name" className="grid gap-1.5"><span className="font-medium">Your name</span><input className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></label>
          <label className="grid gap-1.5"><span className="font-medium">Mobile number</span><input className="field num" type="tel" inputMode="tel" autoComplete="tel" placeholder="01712 345678" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        </>) : (<>
          <p className="text-muted">We sent it to {phone}. <button type="button" className="link" onClick={() => setStep(0)}>Change number</button></p>
          <label key="code" className="grid gap-1.5"><span className="font-medium">4-digit code</span><input className="field num text-center text-[26px] tracking-[.5em]" inputMode="numeric" autoComplete="one-time-code" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} autoFocus /></label>
          {site.demo && <p className="text-[14px] text-muted">Preview build: no SMS is sent, any 4 digits work.</p>}
        </>)}
        {err && <p role="alert" className="font-medium text-bad">{err}</p>}
        <button className="btn btn-ink w-full">{step ? "Sign in" : "Send code"}</button>
      </form>
    </Dialog>
  );
}
