/**
 * Four slips homr makes in a bar that does not add up, put right from the page before the singer sees it (lane 195; Dann,
 * 2026-12-24: Ilya "repairs what it safely can and flags the rest for an internal review and resolution before known
 * errors reach the singer").
 *
 * 1. **A sign read as a note.** A note longer than the whole bar cannot stand in it. homr reads a turn (∽) printed after a
 *    notehead as a whole note in a second voice (Varlamov, «Скажи, зачем?», bar 17, 3/8), and the bracket of a triplet as
 *    a whole note between two sung notes (Mussorgsky, *Sunless* 3, bars 20 and 21, 4/4). A note as long as the bar, with
 *    other notes beside it, cannot stand there either. It is taken out where the bar's other notes then fill the metre
 *    exactly, as they stand or as triplets. The words were seated before (`underlay-song.ts`), so a syllable that stood under
 *    the sign goes to the sung note beside it that has none, the nearer on the page where both are bare.
 * 2. **A missed dot.** Where a note is followed by one of half its value, the two begin on the beat they share, and the
 *    bar is short by that half, the dot between them was missed: Mussorgsky, *Sunless* 2, bar 5, prints a dotted eighth
 *    and a sixteenth with the dot run into the flag. Every notehead, flag, and rest stays as homr read it. It is done only
 *    where the piano's staves fill the metre in that bar, only where one place in the bar answers to this, never before a
 *    rest (a second rest missed there would leave the same gap), and never on a rest: a rest without its dot is a known slip of the engraver's (Glazunov op. 27 no. 2, bar 11).
 * 3. **A flag too many.** After a dotted note, the note that ends its beat is a third of it: a sixteenth after a dotted
 *    eighth. Where homr read it at half that, and the bar is short by the same half, it has its printed value back
 *    (*Sunless* 3, bar 15). One place in the bar, the piano filling it.
 * 4. **A missed rest at the end.** Where the bar is short, a staff of the piano fills it, and nothing but rests follows the last sung
 *    note, the missing time is a rest among them (*Sunless* 3, bar 41). No sung note moves or changes.
 *
 * Nothing else is changed. A bar the edition itself prints short or long stays as printed (Dann, 2026-10-19 20:47,
 * `docs/memory/OPEN.md`): Gurilyov, «Раскаяние», bar 7, is long by an eighth on the page.
 */
import { isChordTone, isCue, isGrace } from './note-kinds';
import type { Metre } from './triplets';

const NOTE = /^<note[\s>]/;
const MOVE = /^<(backup|forward)[\s>]/;
const ticks = (t: string): number => Number(/<duration>\s*(\d+)/.exec(t)?.[1] ?? 0);
const timed = (t: string): boolean => NOTE.test(t) && !isGrace(t) && !isChordTone(t) && !isCue(t);

/** The time the bar's notes and rests take, in divisions, or null where a move of the cursor leaves more than one voice. */
export function lengthOf(children: readonly string[]): number | null {
	return children.some((t) => MOVE.test(t)) ? null : children.filter(timed).reduce((s, t) => s + ticks(t), 0);
}

const LYRICS = /<lyric[\s>][\s\S]*?<\/lyric>\s*/g;

/** The bar's children with the syllable of the note at `at` on the nearer sung note beside it that has none; as they are where both have their own. */
function withSyllableHandedOn(children: readonly string[], at: number): string[] {
	const out = [...children];
	const words = children[at].match(LYRICS);
	if (!words) return out;
	const sung = (i: number) => timed(children[i]) && /<pitch[\s>]/.test(children[i]);
	const beside = [children.findIndex((_, i) => i > at && sung(i)), children.findLastIndex((_, i) => i < at && sung(i))];
	// The end of a tie sings on and begins no syllable.
	const bare = beside.filter((i) => i >= 0 && !/<lyric[\s>]|<tied? [^>]*type="stop"/.test(children[i]));
	const x = (i: number) => Number(/imgpos:\s*(\d+(?:\.\d+)?)/.exec(children[i])?.[1] ?? NaN);
	const [to, other] = bare;
	const near = other !== undefined && Math.abs(x(other) - x(at)) < Math.abs(x(to) - x(at)) ? other : to;
	if (near === undefined) return out;
	out[near] = children[near].replace(/\s*<\/note>\s*$/, `${words.join('')}</note>`);
	out[at] = children[at].replace(LYRICS, '');
	return out;
}

/** The bar's children without the one pitched note as long as the bar or longer, where other notes sound beside it; else null. The caller keeps it only where the bar is then full. */
export function withoutSignReadAsNote(children: readonly string[], bar: number): string[] | null {
	const pitched = (t: string) => timed(t) && /<pitch[\s>]/.test(t);
	const at = children.findIndex((t) => pitched(t) && ticks(t) >= bar);
	if (at < 0 || children.filter(pitched).length < 2) return null;
	const out = withSyllableHandedOn(children, at);
	// homr writes the sign in a voice of its own, between two moves of the cursor that cancel its length.
	const [before, after] = [out[at - 1] ?? '', out[at + 1] ?? ''];
	const cancels = /^<backup/.test(before) && /^<backup/.test(after) && ticks(before) + ticks(after) === ticks(out[at]);
	if (cancels) out.splice(at - 1, 3);
	else out.splice(at, 1);
	return out.some((t) => MOVE.test(t)) ? null : out;
}

/** The bar's children with its one missed dot put back, where the piano fills the bar; else null. */
export function withMissedDot(children: readonly string[], bar: number): string[] | null {
	if (children.some((t) => MOVE.test(t))) return null;
	const at = children.flatMap((t, i) => (timed(t) ? [i] : []));
	const missing = bar - at.reduce((s, i) => s + ticks(children[i]), 0);
	if (missing <= 0) return null;
	const plain = (t: string) => !/<dot\s*\/>|<time-modification>/.test(t);
	const places: number[] = [];
	let start = 0;
	at.forEach((i, k) => {
		const next = children[at[k + 1]];
		const long = ticks(children[i]);
		// Where a rest follows the pair, a missed rest beside it would say as much: `withMissedLastRest`, or nothing.
		const beforeRest = /<rest[\s/>]/.test(children[at[k + 2]] ?? '');
		if (next && !beforeRest && /<pitch[\s>]/.test(children[i]) && long === 2 * missing && ticks(next) === missing && plain(children[i]) && plain(next) && start % (2 * long) === 0) places.push(i);
		start += long;
	});
	if (places.length !== 1) return null;
	return children.map((t, i) =>
		i === places[0] ? t.replace(/<duration>\s*\d+/, `<duration>${3 * missing}`).replace(/(<type>[^<]*<\/type>)/, '$1<dot/>') : t,
	);
}

const LONGER: Record<string, string> = { '64th': '32nd', '32nd': '16th', '16th': 'eighth', eighth: 'quarter', quarter: 'half' };

/** The bar's children with the one note after a dotted note given its printed value back, where the piano fills the bar; else null. */
export function withoutExtraFlag(children: readonly string[], bar: number): string[] | null {
	const length = lengthOf(children);
	const missing = length === null ? 0 : bar - length;
	if (missing <= 0) return null;
	const at = children.flatMap((t, i) => (timed(t) ? [i] : []));
	const places: number[] = [];
	let start = 0;
	at.forEach((i, k) => {
		const [note, next] = [children[i], children[at[k + 1]]];
		const dotted = (note.match(/<dot\s*\/>/g) ?? []).length === 1 && !/<time-modification>/.test(note);
		if (next && dotted && ticks(note) === 6 * missing && ticks(next) === missing && !/<dot\s*\/>|<time-modification>/.test(next) && start % (8 * missing) === 0) places.push(at[k + 1]);
		start += ticks(note);
	});
	if (places.length !== 1) return null;
	const type = LONGER[/<type>([^<]*)/.exec(children[places[0]])?.[1] ?? ''];
	if (!type) return null;
	return children.map((t, i) => (i === places[0] ? t.replace(/<duration>\s*\d+/, `<duration>${2 * missing}`).replace(/<type>[^<]*/, `<type>${type}`) : t));
}

/** The bar's children with a missed rest put back among the rests that end it, where the piano fills the bar; else null. */
export function withMissedLastRest(children: readonly string[], bar: number, divisions: number): string[] | null {
	const length = lengthOf(children);
	const missing = length === null ? 0 : bar - length;
	const type = ({ 0.25: '16th', 0.5: 'eighth', 1: 'quarter', 2: 'half' } as Record<number, string>)[missing / divisions];
	const at = children.flatMap((t, i) => (timed(t) ? [i] : []));
	const last = at.findLastIndex((i) => /<pitch[\s>]/.test(children[i]));
	const rest = children[at[last + 1]];
	if (!type || last < 0 || !rest || !/<rest[\s/>]/.test(rest)) return null;
	const voice = /<voice>[^<]*<\/voice>/.exec(rest)?.[0] ?? '';
	const out = [...children];
	out.splice(at[last + 1], 0, `<note><rest/><duration>${missing}</duration>${voice}<type>${type}</type></note>`);
	return out;
}

/** A bar's length in divisions, or null where it is not a whole number of them. */
export function barTicks(metre: Metre | null, divisions: number | null): number | null {
	if (!metre || !divisions) return null;
	const t = (metre.beats * 4 * divisions) / metre.beatType;
	return Number.isInteger(t) ? t : null;
}
