import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { HolidayView } from "@/components/Holidays";
import { holiday, holidays } from "@/lib/holidays";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => holidays.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const h = holiday((await params).slug); return h ? { title: h.name, description: h.line } : {}; }
export default async function Page({ params }: P) { const h = holiday((await params).slug); if (!h) notFound(); return <Suspense><HolidayView h={h} /></Suspense>; }
