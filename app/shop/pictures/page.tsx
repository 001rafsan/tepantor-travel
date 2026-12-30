import { notFound } from "next/navigation";
import { Studio } from "@/components/three/Studio";
/** Where scripts/goods.mjs photographs the 3D products. Only exists while developing. */
export default async function Page({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  return <Studio slug={(await searchParams).slug ?? "cabin-case"} />;
}
