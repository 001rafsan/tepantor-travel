import type { Metadata } from "next";
import { Suspense } from "react";
import { Shop } from "@/components/Shop";
import { Head } from "@/components/ui/Head";
export const metadata: Metadata = { title: "Travel shop", description: "Cases, headphones, plugs and eSIM plans, delivered before you fly." };
export default function Page() { return <div className="pb-28"><Head title="Things worth packing" text="Pick one up and turn it round before you buy. Delivery takes 2 to 4 days, eSIMs arrive by email at once." /><Suspense fallback={<div className="min-h-svh" />}><Shop /></Suspense></div>; }
