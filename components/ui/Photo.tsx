import { photos, src, srcSet } from "@/lib/photos";
import { cx } from "@/lib/format";

/** A photo that shows its own colours while loading. `sizes` is how wide it is on screen. */
export function Photo({ name, sizes = "100vw", className, first, alt, imgClass }: { name: string; sizes?: string; className?: string; first?: boolean; alt?: string; imgClass?: string }) {
  const p = photos[name];
  if (!p) return <div className={cx("ph bg-mist", className)} />;
  return (
    <div className={cx("ph", className)} style={{ backgroundColor: p.tone, backgroundImage: `url(${p.tiny})` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src(name, 960)} srcSet={srcSet(name)} sizes={sizes} width={p.w} height={p.h} alt={alt ?? p.alt} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" draggable={false} className={imgClass} />
    </div>
  );
}
