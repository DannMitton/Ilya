/**
 * One row of printed words, seated on its system's notes: its letters put right, its words cut into syllables, each syllable checked
 * for its one vowel, the system's notes read (`note-reading.ts`), and the syllables laid on them.
 *
 * `underlay-page.ts` chooses the row. Pure, but for the tally it writes to.
 */
import { assertVowelPerNote, wholeTokenOf } from '../../assert-vowel-per-note';
import { repairMisreadVowels } from './misread-vowels';
import { readNotes, withoutSlurs, type NoteReading } from './note-reading';
import { stopInsideWord } from './underlay-capitals';
import { foldClitics, type CliticCall } from './underlay-clitics';
import { mendCloseSet } from './underlay-close-set';
import { freeNoteXs } from './underlay-counts';
import { dashJoins } from './underlay-dash-join';
import type { ExtenderArm, ExtenderCounts } from './underlay-extender';
import { joinVowellessPieces } from './underlay-fragments';
import { DEFAULT_INK_HEIGHT } from './underlay-frame';
import { isContinuation, seatTokens, type NotePlace, type Seat, type Token } from './underlay-seat';
import type { Tally } from './underlay-tally';
import { rowWordSpans } from './underlay-tokens';
import { cutUnits, type VowelBoxCounts } from './underlay-units';

/** What a row is seated with. */
export interface RowAt {
	/** 1-based, as the console names them. */
	system: number;
	row: number;
	/** The framed row's padding, for the band a long dash is looked for in. */
	pad: number;
	/** The page prints the old spelling. */
	oldPage: boolean;
	/** The system's notes that take a syllable or could, and the same with the printed extender lines marked. */
	notes: readonly NotePlace[];
	ext: { notes: readonly NotePlace[]; counts: ExtenderCounts };
	arm: ExtenderArm;
}

/** The dictionary and the engine, as this file asks them (`Seams`). */
export interface RowSeams {
	isWord: (word: string) => boolean;
	cut: (word: string) => string[];
	clitics?: (words: string[]) => CliticCall[];
}

export interface SeatedPlaces {
	placed: Seat[];
	/** The seats that a dropped piece with letters stands before in its row. */
	apart: Seat[];
	/** Every note of the system as it was read, for the page's check. */
	reading: NoteReading;
}

const hasLetter = (unit: Token): boolean => /\p{L}/u.test(unit.text);

/**
 * The row's tokens with its letters put right. Words printed with no space, and «и» read as «н», come first: a syllable without its vowel
 * would be dropped. Then a misread letter that makes one vowel too many or too few, where the dictionary and the count of notes agree
 * (`misread-vowels.ts`). Every way the slurs and the extender lines can be read is offered: a melisma a gate takes later is not a vowel short.
 */
function mendLetters(tokens: readonly Token[], at: RowAt, seams: RowSeams, tally: Tally): Token[] {
	const counts = [at.notes, at.ext.notes].flatMap((list) => [list, withoutSlurs(list)]).map((list) => freeNoteXs(list).length);
	const apart = mendCloseSet(stopInsideWord(tokens, seams.isWord), seams.isWord, at.oldPage);
	const letters = repairMisreadVowels(apart.tokens, counts, seams.isWord);
	tally.letters(at.system, apart.mended, letters);
	return letters.tokens;
}

/** The row's syllables: cut, small words joined to their hosts, and each one checked for its one vowel (`CONTRACT.md` §0.1). */
function syllablesOf(tokens: readonly Token[], at: RowAt, seams: RowSeams) {
	const spans = rowWordSpans(tokens);
	const cut = cutUnits(tokens, seams.cut);
	const calls = seams.clitics ? seams.clitics(spans.map((w) => w.text)) : null;
	/** The fold, with its counts against these free notes. The notes enter the counts alone, never the units (`underlay-clitics.ts`). */
	const fold = (free: number[]) => (calls ? foldClitics(cut.units, cut.origin, spans, calls, free) : null);
	const folded = fold(freeNoteXs(withoutSlurs(at.notes)));
	const all = folded?.units ?? cut.units;
	// A unit with no vowel letter takes no note, and a stray mark is no unit. Whatever the fold could not join to a host is dropped here.
	const { refused } = assertVowelPerNote(all, wholeTokenOf(cut.origin, folded?.origin ?? cut.origin));
	const refusedAt = new Set(refused.map((x) => x.index));
	// The letters of a piece the print hyphenates into a known word stay on that word (`underlay-fragments.ts`); it still takes no note.
	const pieces = joinVowellessPieces(all, refusedAt, seams.isWord);
	// Where each unit kept stood before the check, by its place after it: `units[k]` is `all[keptFrom[k]]`.
	const keptFrom = all.map((_, i) => i).filter((i) => !refusedAt.has(i));
	const units = keptFrom.map((i) => (pieces.texts[i] === all[i].text ? all[i] : { ...all[i], text: pieces.texts[i] }));
	return { cut, fold, folded, all, refused, refusedAt, keptFrom, units };
}

/** Seat one row. `boxes` counts the letter boxes the row's tokens were split with, for the tally. */
export function seatRow(tokens: readonly Token[], boxes: VowelBoxCounts, at: RowAt, seams: RowSeams, verse: (word: string) => boolean, tally: Tally): SeatedPlaces {
	const syl = syllablesOf(mendLetters(tokens, at, seams, tally), at, seams);
	const { units, all, refused, refusedAt, keptFrom } = syl;
	const count = units.filter(hasLetter).length;
	const reading = readNotes(at.notes, at.ext, count, at.arm);
	const folded = reading.slurs || reading.extenders ? syl.fold(reading.free) : syl.folded;
	// A LONG DASH IS THE PRINT'S LINE only in a system that took the marks, where it becomes `_`. Elsewhere it is the empty mark
	// `splitTokens` made, and it is handed to `seatTokens` as a joint, `-`, where the print and the dictionary both witness that
	// it joins two syllables of one word (`dashJoins`). `seatTokens` aligns syllable tokens only, so the seats do not
	// move; only the page's words do. THE ROW'S WORDS STILL END AT EVERY LONG DASH, deliberately: `rowWordSpans` and its readers
	// (`rowLanguage`, `wordKnown`, `fallbackRow`, `foldClitics`, and `chooseLook` in `underlay-choose.ts`) are not changed, and
	// that disagreement with the page's words is what keeps the seats still. `dashes.joins` indexes the units before
	// the check, so the joins are mapped onto the kept units here.
	const dashes = dashJoins(all, refusedAt, verse, { system: at.system, row: at.row, band: { inkHeight: DEFAULT_INK_HEIGHT, pad: at.pad } });
	if (reading.extenders) for (const e of dashes.entries) Object.assign(e, { join: false, tie: false, refused: 'extender' });
	const keptAt = new Map(keptFrom.map((i, k) => [i, k]));
	const joining = new Set([...dashes.joins].map((i) => keptAt.get(i)));
	const toSeat = reading.extenders ? units.map((u) => (u.longDash ? { ...u, text: '_' } : u)) : units.map((u, i) => (joining.has(i) ? { ...u, text: '-' } : u));
	// And an extender seat in a system that did not take the marks is dropped, so `sustained` is never written for a line not taken.
	const placed = seatTokens(toSeat, reading.notes).filter((p) => reading.extenders || p.kind !== 'extender');
	tally.seated({
		system: at.system,
		row: at.row,
		reading: { free: freeNoteXs(withoutSlurs(at.notes)).length, slurFree: reading.slurFree, units: count, slurReading: reading.slurs, extender: reading.extenders },
		marked: at.ext.counts.marked,
		boxes: [boxes, syl.cut.boxes],
		cuts: syl.cut.counts,
		clitics: folded?.counts ?? null,
		refused,
		units,
		placed,
		seatFree: reading.free,
		dashes,
	});
	const apart = refused
		.map((r) => all[r.index])
		.filter(hasLetter)
		.map((u) => (u.x0 + u.x1) / 2)
		.map((x) => placed.filter((p) => p.kind === 'syllable' && p.x > x).sort((a, b) => a.x - b.x)[0])
		.filter((p): p is Seat => p !== undefined);
	return { placed, apart, reading };
}

/** The page's check asks of each note whether it goes on from the one before, as its system read it. */
export const sungNotes = (reading: NoteReading): { id: number; continuation: boolean }[] => reading.notes.map((n) => ({ id: n.id, continuation: isContinuation(n) }));
