import type { Metadata } from "next";
import { Suspense } from "react";
import { HotelList } from "@/components/Hotels";
export const metadata: Metadata = { title: "Hotels", description: "Hotels in Bangladesh and abroad with the walking distance, halal food and the last free day to cancel shown up front." };
export default function Page() { return <Suspense fallback={<div className="min-h-svh" />}><HotelList /></Suspense>; }
