import type { Metadata } from "next";
import { Suspense } from "react";
import { Checkout } from "@/components/book/Checkout";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default function Page() { return <Suspense fallback={<div className="min-h-svh" />}><Checkout /></Suspense>; }
