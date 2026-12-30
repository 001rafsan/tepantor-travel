import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import { Ask } from "@/components/Ask";
import { Folders } from "@/components/home/Folders";
import { Head } from "@/components/ui/Head";
import { site } from "@/lib/site";
export const metadata: Metadata = { title: "Help", description: "Questions, refunds, date changes and our offices." };
const rules: [string, string, string, string][] = [
  ["Flight, “Refundable” fare", "The airline's fee, plus ৳300", "The airline's fee and the fare difference", "3 to 15 working days"],
  ["Flight, “No refund” fare", "Only the taxes come back", "Often allowed, with a higher fee", "7 to 15 working days"],
  ["Hotel", "Free until the date on your booking", "Free, if the room is open", "3 to 7 working days"],
  ["Holiday", "Free until 14 days before you leave", "Free once, up to 14 days before", "3 to 7 working days"],
  ["Visa", "Not after the file is handed in", "Before the file is handed in", "3 to 5 working days"],
];
export default function Page() {
  return (
    <div className="pb-28"><Head title="How can we help?" text={<span className="flex flex-wrap gap-3"><a className="btn btn-ink" href={"tel:" + site.phone.replace(/\s/g, "")}><Phone size={18} /><span className="num">{site.phone}</span></a><a className="btn btn-line" href={"https://wa.me/" + site.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={18} />WhatsApp</a></span>} />
      <section className="wrap mt-14" aria-label="Questions"><Folders /></section>
      <section id="refunds" className="wrap scroll-mt-28 pt-24"><h2 className="title-lg">Refunds and changes</h2>
        <div className="mt-10 hidden md:block"><table className="w-full border-collapse text-left"><thead><tr className="border-b-2 border-ink">{["What you booked", "If you cancel", "If you change the date", "Money is back in"].map((h) => <th key={h} scope="col" className="pb-3 pr-6 font-medium">{h}</th>)}</tr></thead><tbody>{rules.map((r) => <tr key={r[0]} className="border-b border-line align-top">{r.map((c, i) => i ? <td key={i} className="py-5 pr-6">{c}</td> : <th key={i} scope="row" className="py-5 pr-6 text-[19px] font-medium tracking-[-.02em]">{c}</th>)}</tr>)}</tbody></table></div>
        <ul className="mt-8 grid gap-3 md:hidden">{rules.map((r) => <li key={r[0]} className="rounded-[18px] bg-mist p-5"><h3 className="text-[19px]">{r[0]}</h3><dl className="mt-3 grid gap-2.5">{["If you cancel", "If you change the date", "Money is back in"].map((h, i) => <div key={h}><dt className="text-[15px] text-muted">{h}</dt><dd>{r[i + 1]}</dd></div>)}</dl></li>)}</ul>
      </section>
      <section id="offices" className="wrap scroll-mt-28 pt-24"><h2 className="title-lg">Come and sit down with us</h2><ul className="mt-10 grid gap-5 md:grid-cols-3">{site.offices.map((o) => <li key={o.city} className="card flex min-h-56 flex-col justify-between p-6"><div><h3 className="text-[28px] tracking-[-.035em]!">{o.city}</h3><p className="text-[18px]">{o.area}</p></div><div><p className="num text-muted">{o.hours}</p><a className="link mt-2 inline-block" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${o.area}, ${o.city}`)}`}>Open in Maps</a></div></li>)}</ul></section>
      <section className="wrap grid gap-x-16 gap-y-8 pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"><div><h2 className="title-lg">Or we call you</h2><p className="mt-4 max-w-[36ch] text-[18px] text-muted">Ten people or more on the same flight? Ask here for a group fare too.</p></div><Ask choices={[{ name: "about", label: "What is it about?", options: ["A booking I have", "A refund", "A group fare", "A company account", "Something else"] }]} message="Tell us what happened" button="Ask for a call" done="We call you back within the hour between 10 am and 8 pm, or first thing the next morning." /></section>
    </div>
  );
}
