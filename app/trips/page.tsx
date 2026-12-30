import type { Metadata } from "next";
import { Trips } from "@/components/Trips";
import { Head } from "@/components/ui/Head";
export const metadata: Metadata = { title: "My trips", description: "Your tickets, holds, refunds and saved places.", robots: { index: false } };
export default function Page() { return <div className="min-h-svh pb-28"><Head title="My trips" /><Trips /></div>; }
