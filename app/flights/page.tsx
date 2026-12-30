import type { Metadata } from "next";
import { Suspense } from "react";
import { Results } from "@/components/flights/Results";
export const metadata: Metadata = { title: "Flights", description: "Compare fares by price, time and stops. Bags, change fees and refunds are shown before you pay." };
export default function Page() { return <Suspense fallback={<div className="min-h-svh" />}><Results /></Suspense>; }
