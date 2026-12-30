import type { Metadata } from "next";
import { Gift } from "@/components/Gift";
import { Head } from "@/components/ui/Head";
export const metadata: Metadata = { title: "Gift card", description: "A travel gift card by email, for any amount from ৳500." };
export default function Page() { return <div className="pb-28"><Head title="Give someone a trip" text="Pick a picture and an amount, add a few words. It reaches them by email a minute after you pay." /><Gift /></div>; }
