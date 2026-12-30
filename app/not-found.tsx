import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
export default function NotFound() {
  return <div className="relative grid min-h-svh place-items-end overflow-hidden bg-ink text-white"><Photo name="clouds" sizes="100vw" first className="absolute! inset-0" /><div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,12,24,.75),transparent_70%)]" /><div className="wrap relative w-full pb-20"><h1 className="title-xl">There is no page here.</h1><p className="mt-4 max-w-[44ch] text-[19px]">The address may have a typo, or the holiday has ended and we took it down.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/" className="btn btn-white">Go to the front page</Link><Link href="/flights" className="btn btn-white">Look at flights</Link></div></div></div>;
}
