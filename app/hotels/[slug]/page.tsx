import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { HotelView } from "@/components/Hotels";
import { hotel, hotels } from "@/lib/hotels";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => hotels.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const h = hotel((await params).slug); return h ? { title: `${h.name}, ${h.place}`, description: h.about } : {}; }
export default async function Page({ params }: P) { const h = hotel((await params).slug); if (!h) notFound(); return <Suspense fallback={<div className="min-h-svh" />}><HotelView h={h} /></Suspense>; }
