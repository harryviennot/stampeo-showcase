import type { CSSProperties, ReactNode } from "react";

/**
 * How one drawing sits in its box: the zoom that brings it to the box's size on a phone and from `lg`, and
 * `crop` for a drawing taller than the box (the lock screen), which is cut at the box's foot and fades there.
 */
export interface ObjectFit {
  zoom: number;
  zoomLg: number;
  crop?: boolean;
}

/** The box a row's drawing stands in: a thumbnail beside the title on a phone, the row's right column from `lg`. */
const BOX = "h-[112px] w-[120px] lg:h-[160px] lg:w-[176px]";

/**
 * One of the problem section's drawings shrunk into its row with CSS `zoom`, which resizes its layout box too,
 * so it centres and keeps its own shadow on the page background with no box behind it.
 */
export function PainObject({ fit, children }: Readonly<{ fit: ObjectFit; children: ReactNode }>) {
  const frame = fit.crop
    ? "items-start overflow-hidden [mask-image:linear-gradient(to_bottom,#000_82%,transparent)]"
    : "items-center";

  return (
    <div aria-hidden className={`flex shrink-0 justify-center ${BOX} ${frame}`}>
      <div
        className="[zoom:var(--zoom)] lg:[zoom:var(--zoom-lg)]"
        style={{ "--zoom": fit.zoom, "--zoom-lg": fit.zoomLg } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
