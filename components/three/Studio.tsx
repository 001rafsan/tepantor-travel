"use client";
import Turntable from "./Turntable";
export const Studio = ({ slug }: { slug: string }) => <div className="relative size-[1080px]"><Turntable slug={slug} still /></div>;
