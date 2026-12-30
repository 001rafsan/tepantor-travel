import { Hero } from "@/components/home/Hero";
import { Deals } from "@/components/home/Deals";
import { Routes } from "@/components/home/Routes";
import { Runway } from "@/components/home/Runway";
import { Fan } from "@/components/home/Fan";
import { Stays } from "@/components/home/Stays";
import { Passport } from "@/components/home/Passport";
import { Promise_ } from "@/components/home/Promise";
import { Folders } from "@/components/home/Folders";
import { Rough } from "@/components/home/Rough";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Hero /><Deals /><Routes /><Runway /><Fan /><Stays /><Passport /><Promise_ />
      <section className="wrap mt-28 grid gap-10 lg:mt-44 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]" aria-label="Questions">
        <div className="lg:sticky lg:top-28 lg:self-start"><h2 className="title-lg">People ask us this a lot</h2><p className="mt-5 text-[18px] text-muted">Something else? <Link href="/support" className="link text-ink">Talk to a person</Link>.</p></div>
        <Folders />
      </section>
      <Rough />
    </>
  );
}
