"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check, Clock } from "lucide-react";
import { Empty } from "@/components/flights/Results";
import { Photo } from "@/components/ui/Photo";
import { Count } from "@/components/search/Count";
import { addDays, cx, dayLong, num, plural, taka, today } from "@/lib/format";
import { deal } from "@/lib/deals";
import { airline } from "@/lib/flights";
import { site } from "@/lib/site";
import { earn, get, makeRef, set, sum, useStore, type Line, type Traveller } from "@/lib/store";
import { Pass } from "./Pass";
import { Good } from "@/components/Shop";
import { Seats, seatPrice } from "./Seats";

const blank: Traveller = { title: "Mr", first: "", last: "", dob: "", passport: "", expiry: "" };
const ways = [["bKash", "Opens bKash to confirm"], ["Nagad", "Opens Nagad to confirm"], ["Card", "Visa, Mastercard or American Express, on the bank's page"], ["Instalments", "3, 6 or 12 months on a credit card, above ৳10,000"], ["At our office", "Cash or card in Dhaka, Chattogram or Sylhet"]] as const;
const phoneOk = (s: string) => /^(\+?88)?01[3-9]\d{8}$/.test(s.replace(/[\s-]/g, ""));

export function Checkout() {
  const router = useRouter(), done = useSearchParams().get("done"), ready = useStore((s) => s.ready), d = useStore((s) => s.draft), user = useStore((s) => s.user), kori = useStore((s) => s.kori), booking = useStore((s) => s.bookings.find((b) => b.ref === done));
  const flight = d?.kind === "flight", heads = d ? (flight || d.kind === "visa" ? d.people : d.kind === "gift" ? 0 : 1) : 0;
  const steps = d ? [d.kind === "shop" ? "Where to send it" : d.kind === "gift" ? "Your details" : flight ? "Who is flying" : d.kind === "visa" ? "Who is applying" : "Who is it for", ...(flight ? ["Seats and extras"] : []), "Pay"] : [];
  const [step, setStep] = useState(0), [who, setWho] = useState<Traveller[]>([]), [mail, setMail] = useState(""), [phone, setPhone] = useState(""), [addr, setAddr] = useState(""), [bad, setBad] = useState<Record<string, string>>({});
  const [seats, setSeats] = useState<string[]>([]), [bags, setBags] = useState(0), [safe, setSafe] = useState(false), [ride, setRide] = useState(false), [way, setWay] = useState<string>("bKash"), [code, setCode] = useState(""), [used, setUsed] = useState(""), [codeMsg, setCodeMsg] = useState(""), [useK, setUseK] = useState(false), [agree, setAgree] = useState(false), [busy, setBusy] = useState(""), [left, setLeft] = useState(900);
  useEffect(() => { if (!d) return; setWho((w) => Array.from({ length: heads }, (_, i) => w[i] ?? { ...blank })); setSeats(Array.from({ length: (d.pax?.adt ?? 0) + (d.pax?.chd ?? 0) }, () => "")); }, [d, heads]);
  useEffect(() => { if (user && !phone) setPhone(user.phone); }, [user, phone]);
  useEffect(() => { if (!flight || !d?.heldAt) return; const f = () => setLeft(Math.max(0, 900 - Math.floor((Date.now() - d.heldAt!) / 1000))); f(); const t = setInterval(f, 1000); return () => clearInterval(t); }, [flight, d]);

  const extras = useMemo<Line[]>(() => [...(seats.some(Boolean) ? [{ label: `Seats ${seats.filter(Boolean).join(", ")}`, amount: seats.filter(Boolean).reduce((s, x) => s + seatPrice(x), 0) }] : []), ...(bags ? [{ label: `${bags * 5} kg more baggage`, amount: bags * 2100 }] : []), ...(safe ? [{ label: "Travel insurance", amount: 690 * (d?.people ?? 1) }] : []), ...(ride ? [{ label: "Car to the airport", amount: 1400 }] : [])], [seats, bags, safe, ride, d]);
  if (!ready) return <div className="min-h-svh" />;
  if (done) return booking ? <Done b={booking} /> : <div className="wrap pt-36"><Empty title="We cannot find that booking" text="It may have been made in another browser." action={<Link href="/trips" className="btn btn-ink mt-6">My trips</Link>} /></div>;
  if (!d) return <div className="wrap pt-36"><Empty title="Nothing to pay for yet" text="Choose a flight, a room or a holiday and it will wait here for you." action={<Link href="/flights" className="btn btn-ink mt-6">Look at flights</Link>} /></div>;

  const base = sum(d.lines) + sum(extras), dl = used ? deal(used) : undefined, card = used && !dl ? get().bookings.find((b) => b.kind === "gift" && b.ref === used) : undefined, rest = card ? sum(card.lines) - (card.spent ?? 0) : 0, off = card ? Math.min(rest, base) : dl && (!dl.pay || dl.pay === way) ? Math.min(dl.cap, Math.round((sum(d.lines) * dl.off) / 100)) : 0, k = useK ? Math.min(kori, base - off) : 0, total = base - off - k;
  const put = (i: number, p: Partial<Traveller>) => setWho(who.map((w, j) => (j === i ? { ...w, ...p } : w)));
  const kindOf = (i: number) => (!d.pax ? "" : i < d.pax.adt ? "Adult" : i < d.pax.adt + d.pax.chd ? "Child" : "Baby");
  const names = who.slice(0, seats.length).map((w, i) => (w.first ? `${w.first} ${w.last}` : `${kindOf(i)} ${i + 1}`));
  const apply = (e: React.FormEvent) => { e.preventDefault(); const x = deal(code); setUsed(""); const g = d.kind === "gift" ? undefined : get().bookings.find((b) => b.kind === "gift" && b.paid === "Paid" && b.ref === code.trim().toUpperCase()); if (g) { if (sum(g.lines) <= (g.spent ?? 0)) return setCodeMsg("This gift card is used up."); setUsed(g.ref); return setCodeMsg(""); } if (!x) {return setCodeMsg("We do not know this code. Check the spelling, or pick one from the Deals page."); } if (x.until < today()) return setCodeMsg("This code has ended."); if (x.first && get().bookings.length) return setCodeMsg("This one is for a first booking."); if (x.people && d.people < x.people) return setCodeMsg(`This code is for ${x.people} people or more.`); if (!x.on.includes(d.kind)) { return setCodeMsg("This code is for something else: " + x.title.toLowerCase() + "."); } if (sum(d.lines) < x.min) return setCodeMsg(`This code starts from ${taka(x.min)}.`); setUsed(x.code); setCodeMsg(""); };
  const next = () => {
    const b: Record<string, string> = {};
    if (step === 0) {
      who.forEach((w, i) => { if (!w.first.trim()) b["first" + i] = "Add the first name"; if (!w.last.trim()) b["last" + i] = "Add the last name"; if (flight && !w.dob) b["dob" + i] = "Add the date of birth"; else if (flight && w.dob > today()) b["dob" + i] = "This date is in the future";
        if (d.needPassport) { if (!/^[A-Za-z]{1,2}\d{7,8}$/.test(w.passport.trim())) b["pass" + i] = "Two letters and seven digits, like AB1234567"; if (!w.expiry) b["exp" + i] = "Add the expiry date"; else if (w.expiry < addDays(d.date ?? today(), 180)) b["exp" + i] = "It must be valid 6 months after you travel. Renew it first, or call us"; } });
      if (!/^\S+@\S+\.\S+$/.test(mail)) b.mail = "Add an email, the ticket goes there"; if (!phoneOk(phone)) b.phone = "Add an 11-digit mobile number"; if (d.kind === "shop" && addr.trim().length < 8) b.addr = "Add the full address";
    }
    setBad(b); if (Object.keys(b).length) { setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 30); return; }
    setStep(step + 1); const top = document.getElementById("steps")!.getBoundingClientRect().top + scrollY - 92; const l = (window as unknown as { lenis?: { scrollTo: (y: number) => void } }).lenis; if (l) l.scrollTo(top); else scrollTo({ top, behavior: "smooth" });
  };
  const pay = (hold = false) => {
    if (!agree) return setBad({ agree: "Tick the box to go on" }); setBusy(hold ? "hold" : "pay"); const ref = makeRef();
    setTimeout(() => { const gain = hold || way === "At our office" ? 0 : earn(total); set((s) => ({ draft: null, kori: s.kori - k + gain, cart: d.kind === "shop" ? {} : s.cart, bookings: [{ ...d, ref, made: Date.now(), paid: hold || way === "At our office" ? "On hold" : "Paid", method: hold ? "Pay later" : way, total, off: off + k, extras, seats, travellers: who, contact: { email: mail, phone }, kori: gain }, ...s.bookings.map((b) => (card && b.ref === card.ref ? { ...b, spent: (b.spent ?? 0) + off } : b))] })); router.replace("/book?done=" + ref); scrollTo(0, 0); }, 1500);
  };
  const box = (id: string, label: string, el: React.ReactNode, hint?: string) => <label className="grid content-start gap-1.5"><span className="font-medium">{label}</span>{el}{bad[id] ? <span className="text-[15px] font-medium text-bad">{bad[id]}</span> : hint && <span className="text-[14px] text-muted">{hint}</span>}</label>;
  const last = steps.length - 1;

  return (
    <div className="wrap pb-28 pt-[104px] lg:pt-[120px]">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><Link href={d.back} className="link text-[15px]">Back</Link><h1 className="title-lg mt-2">{d.title}</h1><p className="mt-2 text-[18px] text-muted">{d.sub}{d.date && `, ${dayLong(d.date)}`}</p></div>
        {flight && <p className={cx("num flex h-11 items-center gap-2 rounded-full px-4 font-medium", left ? "bg-wash text-blue" : "bg-mist text-muted")}><Clock size={17} />{left ? `Fare kept for ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Time is up. We check the fare again when you pay"}</p>}</div>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <ol id="steps" className="grid gap-4">
          {steps.map((t, i) => (
            <li key={t} id={"step" + i} className={cx("card scroll-mt-24 transition-colors", step === i && "border-ink")}>
              <h2 className="tracking-normal!"><button type="button" disabled={i >= step} onClick={() => setStep(i)} className="flex w-full items-center gap-4 p-5 text-left sm:px-7"><span className={cx("num grid size-9 shrink-0 place-items-center rounded-full text-[16px] font-semibold", i < step ? "bg-ok text-white" : i === step ? "bg-ink text-white" : "bg-mist text-muted")}>{i < step ? <Check size={18} /> : i + 1}</span><span className={cx("flex-1 text-[22px] font-medium tracking-[-.025em]", i > step && "text-muted")}>{t}</span>{i < step && <span className="link text-[15px] font-normal">Change</span>}</button></h2>
              <div className="fold" data-open={step === i}><div>{step >= i && <div className="px-5 pb-6 sm:px-7">
                {i === 0 && <div className="grid gap-8">
                  {who.map((w, j) => (
                    <fieldset key={j} className="grid gap-4"><legend className="mb-3 text-[18px] font-medium">{flight ? `${kindOf(j)} ${j + 1}` : d.kind === "visa" && who.length > 1 ? `Person ${j + 1}` : d.kind === "shop" ? "Your name" : d.people > 1 ? "Main guest" : "Your name"}</legend>
                      <div className="grid gap-4 sm:grid-cols-[96px_1fr_1fr]">{box("t" + j, "Title", <select className="field px-3!" value={w.title} onChange={(e) => put(j, { title: e.target.value })}>{["Mr", "Mrs", "Ms", "Master", "Miss"].map((x) => <option key={x}>{x}</option>)}</select>)}
                        {box("first" + j, "First and middle name", <input className="field" autoComplete="given-name" aria-invalid={!!bad["first" + j]} value={w.first} onChange={(e) => put(j, { first: e.target.value })} />, flight ? "Exactly as in the passport or NID" : undefined)}{box("last" + j, "Last name", <input className="field" autoComplete="family-name" aria-invalid={!!bad["last" + j]} value={w.last} onChange={(e) => put(j, { last: e.target.value })} />)}</div>
                      {(flight || d.needPassport) && <div className="grid gap-4 sm:grid-cols-3">{flight && box("dob" + j, "Date of birth", <input type="date" max={today()} className="field num" aria-invalid={!!bad["dob" + j]} value={w.dob} onChange={(e) => put(j, { dob: e.target.value })} />)}{d.needPassport && <>{box("pass" + j, "Passport number", <input className="field num uppercase" aria-invalid={!!bad["pass" + j]} value={w.passport} onChange={(e) => put(j, { passport: e.target.value })} />)}{box("exp" + j, "Passport valid until", <input type="date" className="field num" aria-invalid={!!bad["exp" + j]} value={w.expiry} onChange={(e) => put(j, { expiry: e.target.value })} />)}</>}</div>}
                    </fieldset>))}
                  <fieldset className="grid gap-4"><legend className="mb-3 text-[18px] font-medium">Where we reach you</legend><div className="grid gap-4 sm:grid-cols-2">{box("mail", "Email", <input type="email" autoComplete="email" className="field" aria-invalid={!!bad.mail} value={mail} onChange={(e) => setMail(e.target.value)} />, flight ? "The ticket goes here" : "The receipt goes here")}{box("phone", "Mobile number", <input type="tel" autoComplete="tel" className="field num" placeholder="01712 345678" aria-invalid={!!bad.phone} value={phone} onChange={(e) => setPhone(e.target.value)} />, "Only for this booking")}</div>
                    {d.kind === "shop" && box("addr", "Delivery address", <input autoComplete="street-address" className="field" aria-invalid={!!bad.addr} value={addr} onChange={(e) => setAddr(e.target.value)} />, "House, road, area and city")}</fieldset>
                </div>}
                {flight && i === 1 && <div className="grid gap-8">
                  <Seats seed={d.offer!.id} small={/ATR|Dash/.test(d.offer!.legs[0].segs[0].craft)} people={names} seats={seats} onChange={setSeats} />
                  <div className="border-t border-line pt-3"><Count label="More baggage" hint={`${d.offer!.bag} kg is already in. Each step adds 5 kg for ${taka(2100)}`} value={bags} max={6} onChange={setBags} />
                    <label className="check border-t border-line py-3"><input type="checkbox" checked={safe} onChange={() => setSafe(!safe)} /><span className="flex-1"><span className="font-medium">Travel insurance</span><span className="block text-[14px] text-muted">Doctor, lost bags and delays, for the whole trip</span></span><span className="num">{taka(690)} each</span></label>
                    <label className="check border-t border-line py-3"><input type="checkbox" checked={ride} onChange={() => setRide(!ride)} /><span className="flex-1"><span className="font-medium">Car to the airport</span><span className="block text-[14px] text-muted">Anywhere in Dhaka, up to 3 people with bags</span></span><span className="num">{taka(1400)}</span></label></div>
                </div>}
                {i === last && <div className="grid gap-6">
                  <fieldset><legend className="sr-only">How to pay</legend>{ways.filter(([w]) => w !== "Instalments" || total >= 10000).map(([w, t]) => <label key={w} className="check border-b border-line py-3"><input type="radio" name="way" checked={way === w} onChange={() => setWay(w)} /><span><span className="block text-[18px] font-medium">{w}</span><span className="block text-[15px] text-muted">{t}</span></span></label>)}</fieldset>
                  <label className="check items-start!"><input type="checkbox" className="mt-0.5" aria-invalid={!!bad.agree} checked={agree} onChange={() => { setAgree(!agree); setBad({}); }} /><span>The names match the documents, and I have read the <Link href="/support#refunds" className="link">change and refund rules</Link>.{bad.agree && <span className="block font-medium text-bad">{bad.agree}</span>}</span></label>
                  <div className="flex flex-wrap gap-3"><button type="button" disabled={!!busy} onClick={() => pay()} className="btn btn-blue min-h-14! min-w-[220px] text-[17px]">{busy === "pay" ? "One moment" : way === "At our office" ? "Book, pay at the office" : `Pay ${taka(total)}`}</button>{flight && <button type="button" disabled={!!busy} onClick={() => pay(true)} className="btn btn-line min-h-14!">{busy === "hold" ? "One moment" : "Hold it for 6 hours, pay later"}</button>}</div>
                  {site.demo && <p className="text-[15px] text-muted">Preview build: no money moves and nothing is sent to an airline.</p>}
                </div>}
                {i < last && <button type="button" onClick={next} className="btn btn-ink mt-8">{i === 0 && flight ? "Next, seats and extras" : "Next, pay"}</button>}
              </div>}</div></div>
            </li>))}
        </ol>
        <aside className="card overflow-hidden lg:sticky lg:top-24" aria-label="Your booking">
          {d.photo && <Photo name={d.photo} sizes="380px" className="h-36" />}{d.good && <Good slug={d.good} className="mx-auto h-44 w-full bg-mist object-contain" />}
          <div className="p-6"><dl className="grid gap-2.5">{[...d.lines, ...extras].map((l) => <div key={l.label} className="flex justify-between gap-6"><dt className="text-muted">{l.label}</dt><dd className="num shrink-0">{taka(l.amount)}</dd></div>)}{off > 0 && <div className="flex justify-between gap-6 text-ok"><dt>{card ? "Gift card" : "Code"} {used}</dt><dd className="num">−{taka(off)}</dd></div>}{k > 0 && <div className="flex justify-between gap-6 text-ok"><dt>{num(k)} Kori</dt><dd className="num">−{taka(k)}</dd></div>}</dl>
            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4"><span className="font-medium">Total</span><span className="num text-[28px] font-medium tracking-[-.035em]">{taka(total)}</span></div>
            <form onSubmit={apply} className="mt-5 flex gap-2"><input aria-label="Deal or gift code" placeholder="Deal or gift code" className="field num min-h-12! uppercase placeholder:normal-case" value={code} onChange={(e) => { setCode(e.target.value); setCodeMsg(""); }} /><button className="btn btn-line btn-sm min-h-12!">Use</button></form>
            {codeMsg && <p role="alert" className="mt-2 text-[15px] font-medium text-bad">{codeMsg}</p>}{card && !codeMsg && <p className="mt-2 text-[15px] text-ok">Gift card takes off {taka(off)}. {taka(rest - off)} stays on it.</p>}{dl && !codeMsg && <p className={cx("mt-2 text-[15px]", off ? "text-ok" : "text-muted")}>{off ? `${dl.code} takes off ${taka(off)}.` : `${dl.code} works when you pay with ${dl.pay}.`}</p>}
            {user ? kori > 0 && <label className="check mt-3 text-[15px]"><input type="checkbox" checked={useK} onChange={() => setUseK(!useK)} />Use my {num(kori)} Kori</label> : <p className="mt-4 text-[15px] text-muted"><button type="button" className="link text-ink" onClick={() => set({ login: true })}>Sign in</button> to collect {num(earn(total))} Kori.</p>}
            {flight && <p className="mt-4 border-t border-line pt-4 text-[15px] text-muted">{airline(d.offer!.air).name}. {d.offer!.refundable ? `Cancel for ${taka(d.offer!.cancelFee)} per person.` : "This fare does not come back if you cancel."} {d.offer!.bag} kg each.</p>}</div>
        </aside>
      </div>
    </div>
  );
}

function Done({ b }: { b: import("@/lib/store").Booking }) {
  const kind = b.kind, hold = b.paid === "On hold";
  return (
    <div className="overflow-clip bg-mist pt-[72px]"><div className="wrap py-12 lg:py-16">
      <div className="mx-auto mb-10 max-w-[720px] text-center"><h1 className="title-lg">{hold ? (b.method === "Pay later" ? "Held for you until " + new Date(b.made + 216e5).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "Booked. See you at the office") : kind === "shop" ? "On its way" : kind === "gift" ? "Your gift is ready" : kind === "visa" ? "Your visa file is open" : "You are going"}</h1>
        <p className="mt-4 text-[18px] text-muted">{hold ? `Pay ${taka(b.total)} before then and the ticket is issued at once. If you do nothing, it lets go by itself.` : kind === "visa" ? `We call ${b.contact.phone} within the working day to collect the papers.` : `Everything went to ${b.contact.email}${site.demo ? " (in the preview build, no email is sent)" : ""}. Your code is ${b.ref}.`}{b.kori > 0 && get().user && ` You collected ${num(b.kori)} Kori.`}</p></div>
      <Pass b={b} />
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/trips" className="btn btn-ink">My trips</Link>{kind === "flight" && <Link href={`/hotels`} className="btn btn-line">Find a room there</Link>}<Link href="/" className="btn btn-line">Home</Link></div>
      <p className="sr-only">{plural(b.people, "person", "people")}</p>
    </div></div>
  );
}
