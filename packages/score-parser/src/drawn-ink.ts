/**
 * WHERE THE INK IS, read from the renderer's own markup. The verse label (`render-seam.ts`) is set over a system that is
 * already drawn, so it asks this what stands under it. An element's attributes are read by name, so their order in the
 * markup means nothing here (consolidation entry 26). Hit rectangles are not ink.
 */

/** An element of the markup, and the text that directly follows its tag. */
interface DrawnElement {
  readonly name: string;
  readonly attrs: ReadonlyMap<string, string>;
  readonly text: string;
  /** Where its tag begins in the markup, and where the tag ends. */
  readonly start: number;
  readonly end: number;
}

const ELEMENT = /<([a-z]+)((?:\s+[\w:-]+="[^"]*")*)\s*\/?>([^<]*)/gi;

export function elementsOf(markup: string): DrawnElement[] {
  return [...markup.matchAll(ELEMENT)].map((m) => ({
    name: m[1],
    attrs: new Map([...m[2].matchAll(/([\w:-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])),
    text: m[3],
    start: m.index,
    end: m.index + m[0].length - m[3].length,
  }));
}

/** A length or a coordinate, NaN where the element has none. */
const num = (e: DrawnElement, name: string): number => parseFloat(e.attrs.get(name) ?? '');
const isHit = (e: DrawnElement): boolean => e.attrs.has('data-hit') || e.attrs.has('data-verse-hit') || e.attrs.get('fill') === 'transparent';

/** The elements from the first that `opens` to the end of the innermost group that closes after it. */
function groupFrom(markup: string, opens: (e: DrawnElement) => boolean): DrawnElement[] | null {
  const all = elementsOf(markup);
  const first = all.findIndex(opens);
  if (first < 0) return null;
  const close = markup.indexOf('</g>', all[first].start);
  return all.slice(first).filter((e) => e.start < close);
}

const leftmost = (xs: number[]): number | undefined => (xs.length > 0 ? Math.min(...xs) : undefined);

/** The x of an event's leftmost ink. `id` is written as the markup writes it. Undefined where the event is not drawn. */
export function eventLeft(markup: string, id: string): number | undefined {
  const named = (kind: string) => (e: DrawnElement) => e.attrs.get(`data-${kind}`) === id || e.attrs.get(`data-verse-${kind}`) === id;
  // A rest is drawn in an anonymous group whose first child is its hit rectangle, so it is found by that.
  const group = groupFrom(markup, (e) => e.name === 'g' && named('event-id')(e)) ?? groupFrom(markup, (e) => e.name === 'rect' && named('hit')(e));
  if (!group) return undefined;
  // A notehead drawn as a font glyph starts at its x.
  return leftmost(group.filter((e) => !isHit(e)).map((e) => (e.name === 'ellipse' ? num(e, 'cx') - num(e, 'rx') : e.name === 'rect' || e.name === 'text' ? num(e, 'x') : NaN)).filter((x) => !Number.isNaN(x)));
}

/** The x of a run of silent bars' left end. The markup names a run by its first printed index (`draw-tacet.ts`, `runFrom`). */
export function tacetLeft(markup: string, printed: number): number | undefined {
  const group = groupFrom(markup, (e) => e.attrs.get('data-tacet')?.startsWith(`${printed}-`) === true);
  return group ? leftmost(group.flatMap((e) => [num(e, 'x'), num(e, 'x1')]).filter((x) => !Number.isNaN(x))) : undefined;
}

/** An upper bound on an italic serif string's width in em per character, so what is set by it never passes the edge. JUDGEMENT; e2e measures the real ink. */
export const EM_PER_CHAR = 0.62;

/** The box an element's ink stands in, bottom left out, or null where it draws none. A glyph's box is estimated, on the generous side. */
function inkBox(e: DrawnElement): { left: number; right: number; top: number } | null {
  if (isHit(e)) return null;
  switch (e.name) {
    case 'line':
      return { left: Math.min(num(e, 'x1'), num(e, 'x2')), right: Math.max(num(e, 'x1'), num(e, 'x2')), top: Math.min(num(e, 'y1'), num(e, 'y2')) };
    case 'ellipse':
      return { left: num(e, 'cx') - num(e, 'rx'), right: num(e, 'cx') + num(e, 'rx'), top: num(e, 'cy') - num(e, 'ry') };
    case 'rect':
      return { left: num(e, 'x'), right: num(e, 'x') + num(e, 'width'), top: num(e, 'y') };
    case 'path': {
      // A path with no paint of its own is a scaled siglum in the IPA row. The rest are absolute M, Q, C, L, and Z, so the numbers are points; a curve stays inside the box of its control points.
      if (!e.attrs.has('fill') && !e.attrs.has('stroke')) return null;
      const n = [...(e.attrs.get('d') ?? '').matchAll(/-?[\d.]+/g)].map((m) => Number(m[0]));
      const [xs, ys] = [n.filter((_, i) => i % 2 === 0), n.filter((_, i) => i % 2 === 1)];
      return ys.length > 0 ? { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys) } : null;
    }
    case 'text': {
      const [x, size] = [num(e, 'x'), num(e, 'font-size')];
      // The music face's em is four spaces: an accidental, the tallest glyph on a note, rises 1.75 of them.
      const music = /Maestro|Bravura/.test(e.attrs.get('font-family') ?? '');
      const wide = music ? size : e.text.length * EM_PER_CHAR * size;
      const left = e.attrs.get('text-anchor') === 'middle' ? x - wide / 2 : x;
      return { left, right: left + wide, top: num(e, 'y') - (music ? 0.45 : 0.75) * size };
    }
    default:
      return null;
  }
}

/** The top of the ink drawn between `x0` and `x1`, or Infinity where there is none. */
export function inkTop(markup: string, x0: number, x1: number): number {
  let top = Infinity;
  for (const e of elementsOf(markup)) {
    const box = inkBox(e);
    if (box && box.right > x0 && box.left < x1 && box.top < top) top = box.top;
  }
  return top;
}
