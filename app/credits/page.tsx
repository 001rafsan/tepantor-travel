import type { Metadata } from "next";
import { Head } from "@/components/ui/Head";
import { photos, src } from "@/lib/photos";
export const metadata: Metadata = { title: "Photo credits", description: "Who took the photographs on this site, and the licence for each." };
export default function Page() {
  return (
    <div className="pb-28"><Head title="Who took the pictures" text="All from Wikimedia Commons, shared by the people below. We cropped and resized them, nothing else, apart from the sky on the front page, which we cut out so clouds can pass behind the ridge." />
      <ul className="wrap mt-12 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Object.entries(photos).map(([k, p]) => <li key={k} className="flex gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(k, 480)} alt={p.alt} width={88} height={88} loading="lazy" className="size-[88px] shrink-0 rounded-[14px] object-cover" /><p className="min-w-0 text-[15px] leading-snug"><a className="link line-clamp-2 font-medium" href={p.page} target="_blank" rel="noreferrer">{p.title}</a><span className="mt-1 block text-muted">{p.by}</span>{p.licUrl ? <a className="link text-muted" href={p.licUrl} target="_blank" rel="noreferrer">{p.lic}</a> : <span className="text-muted">{p.lic}</span>}</p></li>)}</ul>
      <div className="wrap mt-16"><p className="max-w-[70ch] border-t border-line pt-6 text-muted">The globe uses NASA Blue Marble images. Typefaces are Host Grotesk, Source Serif 4 and the taka sign from Anek Bangla, all under the SIL Open Font License.</p></div>
    </div>
  );
}
