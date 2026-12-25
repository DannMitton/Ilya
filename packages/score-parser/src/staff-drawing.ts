/**
 * One system as drawn: its markup, and the facts about it that a caller would otherwise have to search that markup for
 * (consolidation entry 26). `drawStaff` makes one, and a seam (`render-seam.ts`) may hand on another.
 */

export interface StaffDrawing {
  /** The system on its own: its `<svg>` tag, `body`, and the closing tag. */
  readonly svg: string;
  /** What stands inside the tag, for a caller that sets the system in a page. */
  readonly body: string;
  /** The box, in the system's own units: it runs from `(0, minY)`. Never assume 0: the empty room over the staff is cropped (N.6a), and a verse label can lift the top above it. */
  readonly minY: number;
  readonly width: number;
  readonly height: number;
  /** The y of the staff's top line. */
  readonly staffTop: number;
  /** The first Cyrillic drawn, or null where the system has none: the Loupe hangs a hyphen before it (`loupe-lead-hyphen.ts`). */
  readonly firstWord: DrawnWord | null;
}

/** Text under a note, where it stands, before it is escaped for the markup. */
export interface DrawnWord {
  text: string;
  x: number;
  y: number;
  align: 'start' | 'middle';
}

/** A drawing from its parts. The tag is written here and nowhere else. */
export function staffDrawing(facts: Omit<StaffDrawing, 'svg'>): StaffDrawing {
  const { body, minY, width, height } = facts;
  const tag = `<svg viewBox="0 ${minY} ${width} ${height}" xmlns="http://www.w3.org/2000/svg" font-family="'Source Sans 3', system-ui, -apple-system, 'Segoe UI', sans-serif">`;
  return { ...facts, svg: `${tag}${body}</svg>` };
}
