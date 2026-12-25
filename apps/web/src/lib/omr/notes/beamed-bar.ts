/**
 * A bar put right by its beams (lane 195), where the voice does not add up and the piano's staves fill the metre.
 *
 * 1. **Values the beams state** (`valuesByBeams`). Each note under a beam takes the value the page's beams give it, where
 *    they could be counted (`beam-count.ts`): Mussorgsky, «Где ты, звёздочка?», bar 6, read as four sixty-fourths and
 *    printed as two sixty-fourths, a thirty-second, and a sixteenth.
 * 2. **A triplet inside a triplet** (`nestedTriplet`). The same song, bar 5, prints a 3 over a 3: seven sixteenths under
 *    one beam, grouped two, three, and two by the inner beam, the middle three a triplet of their own, and the whole a
 *    triplet of eighths. homr has one number a note, and read five of the seven as triplets. It is written only where the
 *    page shows a 3 over a mark of its own size, both over the middle note, and the inner beam stops between the groups.
 *
 * Both stand only where the bar is then exactly full; else the bar stays as homr read it.
 */
import { lengthOf } from './misread-bar';
import { withRatios, type PageReading, type Ratio } from './triplets';
import { isGrace } from './note-kinds';
import { isNote } from '../score-xml';

const BY_BEAMS = ['quarter', 'eighth', '16th', '32nd', '64th'];
/** Three in the space of two, inside three in the space of two; the number printed is still 3. */
const INNER: Ratio = { n: 9, m: 4, printed: 3 };

const takesTime = (t: string): boolean => isNote(t) && !isGrace(t);
const pitched = (t: string): boolean => /<pitch[\s>]/.test(t);
const levelOf = (t: string): number => BY_BEAMS.indexOf(/<type>\s*([^<\s]+)/.exec(t)?.[1] ?? '');

/** The bar's children with every counted note at the value its beams give, where the bar is then full; else null. */
export function valuesByBeams(children: readonly string[], page: PageReading | null, bar: number): string[] | null {
	let k = -1;
	let changed = false;
	const out = children.map((t) => {
		if (!takesTime(t)) return t;
		k++;
		const seen = page?.beams?.[k];
		const beams = Math.max(seen?.left ?? 0, seen?.right ?? 0);
		const read = levelOf(t);
		if (!pitched(t) || read < 1 || beams < 1 || beams >= BY_BEAMS.length || beams === read || /<time-modification>/.test(t)) return t;
		changed = true;
		return t.replace(/<duration>\s*(\d+)/, (_m, d) => `<duration>${Number(d) * 2 ** (read - beams)}`).replace(/<type>[^<]*/, `<type>${BY_BEAMS[beams]}`);
	});
	const whole = out.every((t) => Number.isInteger(Number(/<duration>\s*([\d.]+)/.exec(t)?.[1] ?? 0)));
	return changed && whole && lengthOf(out) === bar ? out : null;
}

/** The bar's children with the seven notes under a 3 over a 3 written as the page prints them, and the divisions they then run in; else null. */
export function nestedTriplet(children: readonly string[], page: PageReading | null, bar: number, divisions: number): { children: string[]; divisions: number | null } | null {
	const notes = children.filter(takesTime);
	if (!page?.nestedAt?.length || !page.beams || lengthOf(children) === null) return null;
	for (const at of page.nestedAt) {
		const first = Math.round(at) - 3;
		const run = notes.slice(first, first + 7);
		if (first < 0 || run.length < 7 || Math.abs(at - Math.round(at)) > 0.45) continue;
		const level = levelOf(run[0]);
		if (level < 2 || !run.every((t) => pitched(t) && levelOf(t) === level && !/<dot\s*\/>/.test(t))) continue;
		// The beams between the notes: all of them inside a group, one fewer between two groups.
		const between = [0, 1, 2, 3, 4, 5].map((i) => page.beams?.[first + i]?.right ?? page.beams?.[first + i + 1]?.left ?? null);
		if (!between.every((n, i) => n === (i === 1 || i === 4 ? level - 1 : level))) continue;
		const plainTicks = (divisions * 4) / 2 ** (level + 2);
		let k = -1;
		const plain = children.map((t) => {
			if (!takesTime(t)) return t;
			k++;
			if (k < first || k >= first + 7) return t;
			return t.replace(/<time-modification>[\s\S]*?<\/time-modification>/, '').replace(/<duration>\s*\d+/, `<duration>${plainTicks}`);
		});
		if (!Number.isInteger(plainTicks)) continue;
		const outer: Ratio = { n: 3, m: 2, of: BY_BEAMS[level - 1] };
		const out = withRatios(plain, notes.map((_, i) => (i < first || i >= first + 7 ? null : i >= first + 2 && i < first + 5 ? INNER : outer)), divisions);
		if (lengthOf(out.children) === (bar * (out.divisions ?? divisions)) / divisions) return out;
	}
	return null;
}
