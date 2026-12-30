import type { ReactNode } from "react";
/** Plain page opening: title on the left, one line of help on the right. */
export const Head = ({ title, text, children }: { title: ReactNode; text?: ReactNode; children?: ReactNode }) => (
  <div className="wrap pt-[120px] lg:pt-[152px]"><div className="grid items-end gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"><h1 className="title-xl">{title}</h1>{text && <p className="max-w-[48ch] text-[18px] text-muted lg:justify-self-end">{text}</p>}</div>{children}</div>
);
