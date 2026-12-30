import type { Metadata } from "next";
import { Suspense } from "react";
import { VisaList } from "@/components/Visas";
import { Head } from "@/components/ui/Head";
export const metadata: Metadata = { title: "Visa", description: "Papers, time and cost for each country, for people travelling on a Bangladeshi passport." };
export default function Page() { return <><Head title="Visas, without the guessing" text="For Bangladeshi passports. The price is the embassy fee and ours together." /><Suspense fallback={<div className="min-h-svh" />}><VisaList /></Suspense></>; }
