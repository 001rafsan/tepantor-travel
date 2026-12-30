import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { VisaView } from "@/components/Visas";
import { visa, visas } from "@/lib/visas";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => visas.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const v = visa((await params).slug); return v ? { title: v.country + " visa", description: `${v.type} for ${v.country}: papers, time and cost.` } : {}; }
export default async function Page({ params }: P) { const v = visa((await params).slug); if (!v) notFound(); return <Suspense fallback={<div className="min-h-svh" />}><VisaView v={v} /></Suspense>; }
