import { site } from "@/lib/site";
export const Bird = ({ size = 24, className }: { size?: number; className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M4 30C30 28 44 40 50 58C56 34 74 18 98 14C84 40 74 66 50 86C44 62 28 42 4 30Z" /></svg>
);
export const Logo = () => <span className="inline-flex items-center gap-2 text-[22px] font-semibold tracking-[-.045em]"><Bird />{site.name}</span>;
