import type { Metadata } from "next";
import { Ask } from "@/components/Ask";
import { Head } from "@/components/ui/Head";
import { Photo } from "@/components/ui/Photo";
export const metadata: Metadata = { title: "Medical trips", description: "Hospital appointment, visa letter, flights and a room near the hospital, arranged by one person." };
const steps: [string, string][] = [["You send the reports", "Photos from your phone are fine. Only the person handling your file sees them."], ["A hospital answers", "You get the doctor's name, a date and a cost range in writing, usually within two working days."], ["We get you there", "Visa letter, seats with a wheelchair if needed, and a room you can walk to the hospital from."], ["Someone meets you", "At the airport, and again at the hospital desk on the first morning. They speak Bangla."]];
export default function Page() {
  return (
    <div className="pb-28"><Head title="Going abroad to see a doctor" text="One person takes care of the appointment, the visa, the seats and the room, from the first call until you are home." />
      <div className="wrap mt-14 grid items-start gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Ask choices={[{ name: "where", label: "Where would you like to go?", options: ["Kolkata", "Chennai", "Bangkok", "Singapore", "Kuala Lumpur", "Istanbul", "Not sure"] }, { name: "what", label: "What is it for?", options: ["Heart", "Cancer", "Bones and joints", "Kidney or liver", "Eyes", "Having a child", "Full check-up", "Something else"] }, { name: "when", label: "How soon?", options: ["As soon as possible", "This month", "Later"] }]} message="Tell us a little about it" files="Add reports" button="Send to the medical desk" done="Someone from the medical desk calls you back, normally the same day." />
        <aside className="lg:sticky lg:top-28"><Photo name="wing" sizes="(min-width:1024px) 520px, 94vw" className="aspect-[1.5] rounded-[24px]" /><ol className="mt-8">{steps.map(([t, d]) => <li key={t} className="border-t border-line py-5"><h2 className="text-[20px] tracking-[-.02em]!">{t}</h2><p className="mt-1 text-muted">{d}</p></li>)}</ol></aside>
      </div>
    </div>
  );
}
