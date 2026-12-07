/** The pad's sheet: 212 x 228, ruled every 22px under a header band, a red margin rule at 30px. */
export const SHEET = { width: 212, height: 228, pitch: 22, header: 26, margin: 30 } as const;

/** How far the spiral's coils rise above the sheet's top edge. */
export const COIL_RISE = 7;

/** Ballpoint blue, a little violet, as the cheap pens by a till write. */
export const BALLPOINT = "#26399a";

/** Paper grain as a tile of fractal noise, the same recipe as the paper loyalty card's. */
export const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)' opacity='0.09'/%3E%3C/svg%3E")`;
