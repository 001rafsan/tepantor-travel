import type { Metadata } from "next";
import { Suspense } from "react";
import { HolidayList } from "@/components/Holidays";
import { Head } from "@/components/ui/Head";
export const metadata: Metadata = { title: "Holidays", description: "Trips from Bangladesh with flights, hotel, transfers and visa in one price per person." };
export default function Page() { return <><Head title="Go for a few days" text="One price per person, two to a room. Flights, beds and the car from the airport are already in it." /><Suspense fallback={<div className="min-h-svh" />}><HolidayList /></Suspense></>; }
