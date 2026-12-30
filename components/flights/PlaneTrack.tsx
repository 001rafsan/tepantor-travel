import { Plane } from "lucide-react";
/** Shown while fares load: the plane crosses from one city to the other. */
export function PlaneTrack({ from, to }: { from: string; to: string }) {
  return (
    <div role="status" className="rounded-[22px] bg-mist px-6 py-14">
      <div className="mx-auto max-w-[520px]"><div className="flex items-center gap-5"><span className="text-[20px] font-medium">{from}</span><span className="track relative h-6 flex-1"><span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#a7b1be]" /><span className="track-plane absolute left-0 top-0 text-blue"><Plane size={24} fill="currentColor" className="rotate-45" /></span></span><i className="place text-[23px]">{to}</i></div>
        <p className="mt-6 text-center text-muted">Asking the airlines for today's fares</p></div>
    </div>
  );
}
