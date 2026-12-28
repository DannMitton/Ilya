/**
 * One row of printed words, seated on its system's notes: its letters put right, its words cut into syllables, each syllable checked
 * for its one vowel, the system's notes read (`note-reading.ts`), and the syllables laid on them.
 *
 * `underlay-page.ts` chooses the row. Pure, but for the tally it writes to.
 */
import { assertVowelPerNote, wholeTokenOf } from '../../assert-vowel-per-note';
import { repairMisreadVowels } from './misread-vowels';
import { readNotes, withoutSlurs, withOwnSyllables, type NoteReading } from './note-reading';
import { stopInsideWord } from './underlay-capitals';
import { foldClitics, type CliticCall } from './underlay-clitics';
import { mendCloseSet } from './underlay-close-set';
import { freeNoteXs } from './underlay-counts';
import { dashJoins } from './underlay-dash-join';
import type { ExtenderArm, ExtenderCounts } from './underlay-extender';
import { joinVowellessPieces } from './underlay-fragments';
import { DEFAULT_INK_HEIGHT } from './underlay-frame';
import { joinSpacedLetters, mendPieces, mendVowelless, mendYatAndHardSign } from './underlay-piece-mends';
import { lineBetween, type PrintedLine } from './printed-lines';
import { isContinuation, kindOf, seatTokens, type NotePlace, type Seat, type Token } from './underlay-seat';
import type { Tally } from './underlay-tally';
import { dashApart, rowWordSpans } from './underlay-tokens';
import { cutUnits, type VowelBoxCounts } from './underlay-units';
import { hyphensAsStops } from './word-ends';

/** What a row is seated with. */
export interface RowAt {
	/** 1-based, as the console names them. */
	system: number;
	row: number;
	/** The framed row's padding, for the band a long dash is looked for in, and how many of its pixels one of the page's makes. */
	pad: number;
	scale: number;
	/** The system's staff space, in page pixels. */
	staffSpace: number;
	/** The page prints the old spelling. */
	oldPage: boolean;
	/** The system's notes that take a syllable or could, and the same with the printed extender lines marked. */
	notes: readonly NotePlace[];
	ext: { notes: readonly NotePlace[]; counts: ExtenderCounts };
	arm: ExtenderArm;
	/** The long lines printed in the row, in page pixels (`printed-lines.ts`). */
	lines: readonly PrintedLine[];
}

/** The dictionary and the engine, as this file asks them (`Seams`). */
export interface RowSeams {
	isWord: (word: string) => boolean;
	cut: (word: string) => string[];
	clitics?: (words: string[]) => CliticCall[];
}

export interface SeatedPlaces {
	placed: Seat[];
	/** The seats that a dropped piece with letters stands before in its row, or a line that sustains the vowel before them: no word goes on into them. */
	apart: Seat[];
	/** The long hyphens that joined nothing in the row, as at its end. */
	longHyphens: Seat[];
	/** Every note of the system as it was read, for the page's check. */
	reading: NoteReading;
}

/** How far left of a system's first note, in staff spaces, a letter is no longer sung there. On 52 scanned pages the scraps stood 6.8 or more to the left, and real letters 2.2 at most. */
const BEFORE_THE_NOTES = 4;

/** The widest dash, in ink heights of the row, that may be a hyphen; a wider one is a line that sustains a vowel. JUDGEMENT: nine in ten of the lone dashes on 52 scanned pages are no wider. */
const LONG_HYPHEN = 1.5;

/** How far, in staff spaces, a line's end may reach over the edge of the letters beside it, as the reader boxed them. */
const LINE_SLACK = 0.5;

/** Where the letters that are sung begin: a scrap of the clef, the brace, or the line that opens the system stands left of it. */
const firstSung = (at: RowAt): number => Math.min(...at.notes.map((n) => n.x)) - BEFORE_THE_NOTES * at.staffSpace;

/** One letter that left the alphabet in 1918 and was never a word: the line that opens a system comes back as «І» (Glière op. 12 no. 6), and a mend then made «урвет» of it and «рвет». */
const LONE_OLD_LETTER = /^[іѣѳѵ]$/iu;

/** What a token may crowd is judged only where every note's head was found: from a place homr guessed, a syllable that is right looks far away. */
const spaceToJudge = (at: RowAt): number => (at.notes.some((n) => n.unseen) ? Infinity : at.staffSpace);

const HYPHEN_AT_START = /^[-–—‐‑\s]+/u;
const HYPHEN_AT_END = /[-–—‐‑\s]+$/u;

const hasLetter = (unit: Token): boolean => /\p{L}/u.test(unit.text);

/**
 * The row's tokens with its letters put right. Letters set apart are joined, a syllable read with no vowel gets it back, and one misread letter
 * is mended in a word in pieces (`underlay-piece-mends.ts`). Words printed with no space, and «и» read as «н», come next: a syllable without
 * its vowel would be dropped. Then a misread letter that makes one vowel too many or too few, where the dictionary and the count of notes agree
 * (`misread-vowels.ts`). Every way the slurs and the extender lines can be read is offered: a melisma a gate takes later is not a vowel short.
 */
function mendLetters(tokens: readonly Token[], at: RowAt, seams: RowSeams, tally: Tally): Token[] {
	const counts = [at.notes, at.ext.notes].flatMap((list) => [list, withoutSlurs(list)]).map((list) => freeNoteXs(list).length);
	const sung = tokens.filter((t) => !(LONE_OLD_LETTER.test(t.text.trim()) && (t.x0 + t.x1) / 2 < firstSung(at)));
	const whole = mendVowelless(joinSpacedLetters(mendYatAndHardSign(sung, seams.isWord), seams.isWord), seams.isWord);
	const pieces = mendPieces(hyphensAsStops(stopInsideWord(whole, seams.isWord)), seams.isWord, !at.oldPage);
	const apart = mendCloseSet(pieces.tokens, seams.isWord, at.oldPage);
	const letters = repairMisreadVowels(apart.tokens, counts, seams.isWord);
	tally.letters(at.system, [...pieces.mended, ...apart.mended], letters);
	return letters.tokens;
}

/** Is a line that sustains the vowel printed between two units? A unit's box may be its vowel's alone, so its letters' boxes are asked too. */
const lineApart = (at: RowAt, before: Token, after: Token): boolean => {
	const from = Math.max(before.x1, ...(before.syms ?? []).map((s) => s.x1));
	const to = Math.min(after.x0, ...(after.syms ?? []).map((s) => s.x0));
	return lineBetween(at.lines, from, to, LINE_SLACK * at.staffSpace);
};

/**
 * The units with no hyphen where the print has a line that sustains the vowel, and which of them stand after such a line: the word ends there, whatever the reader made of the line or of a
 * broken letter after it («ви___ внимая», the «в» read as a hyphen; Mussorgsky, Sunless no. 4).
 */
function apartAtLines(units: readonly Token[], at: RowAt): { units: Token[]; afterLine: Set<number> } {
	const afterLine = new Set<number>();
	const out = [...units];
	const order = units.map((_, i) => i).sort((a, b) => units[a].x0 + units[a].x1 - (units[b].x0 + units[b].x1));
	let before = -1;
	order.forEach((i, p) => {
		if (!hasLetter(units[i])) return;
		if (before >= 0 && lineApart(at, units[order[before]], units[i])) {
			afterLine.add(i);
			out[order[before]] = { ...out[order[before]], text: out[order[before]].text.replace(HYPHEN_AT_END, '') };
			out[i] = { ...out[i], text: out[i].text.replace(HYPHEN_AT_START, '') };
			for (const j of order.slice(before + 1, p)) if (kindOf(out[j].text) === 'joint') out[j] = { ...out[j], text: '', longDash: true };
		}
		before = p;
	});
	return { units: out, afterLine };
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
	const { units, afterLine } = apartAtLines(keptFrom.map((i) => (pieces.texts[i] === all[i].text ? all[i] : { ...all[i], text: pieces.texts[i] })), at);
	return { cut, fold, folded, all, refused, refusedAt, keptFrom, units, afterLine };
}

/** How many of the syllables are left with no note, seated on these notes. */
const unseatedIn = (units: Token[], notes: NotePlace[], at: RowAt): number => seatTokens(units, notes, spaceToJudge(at)).filter((p) => p.unseated).length;

/**
 * The reading, or the one by ties alone where the slurs leave a syllable with no note and the ties leave none. A slur seen in the wrong place can make
 * the counts even by chance, with the free notes at one end of the system and the words at the other (Glazunov op. 27 no. 2, system 2).
 */
function readingThatSeats(reading: NoteReading, units: Token[], at: RowAt, count: number): NoteReading {
	const ties = withoutSlurs(at.notes);
	if (!reading.slurs || unseatedIn(units, reading.notes, at) === 0 || unseatedIn(units, ties, at) > 0) return reading;
	return { ...readNotes(ties, { ...at.ext, notes: withoutSlurs(at.ext.notes) }, count, at.arm), slurFree: reading.slurFree };
}

/**
 * The reading, with the notes under a slur given back that have a syllable of their own (`withOwnSyllables`), where fewer syllables are then left
 * with no note: «ля» and «хлад-» stand under one curve, and «хлад-» had none (Mussorgsky, «Где ты, звёздочка»). Elsewhere the count is trusted.
 */
function boundBySyllables(reading: NoteReading, units: Token[], at: RowAt): NoteReading {
	const space = spaceToJudge(at);
	if (!reading.notes.some((n) => n.inSlur) || space === Infinity || unseatedIn(units, reading.notes, at) === 0) return reading;
	const notes = withOwnSyllables([...reading.notes].sort((a, b) => a.x - b.x), units, space);
	return unseatedIn(units, notes, at) < unseatedIn(units, reading.notes, at) ? { ...reading, notes, free: freeNoteXs(notes) } : reading;
}

/** Seat one row. `boxes` counts the letter boxes the row's tokens were split with, for the tally. */
export function seatRow(tokens: readonly Token[], boxes: VowelBoxCounts, at: RowAt, seams: RowSeams, verse: (word: string) => boolean, tally: Tally): SeatedPlaces {
	const syl = syllablesOf(mendLetters(tokens.flatMap(dashApart), at, seams, tally), at, seams);
	const { units, all, refused, refusedAt, keptFrom } = syl;
	const count = units.filter(hasLetter).length;
	const reading = boundBySyllables(readingThatSeats(readNotes(at.notes, at.ext, count, at.arm), units, at, count), units, at);
	const folded = reading.slurs || reading.extenders ? syl.fold(reading.free) : syl.folded;
	// A LONG DASH IS THE PRINT'S LINE only in a system that took the marks, where it becomes `_`. Elsewhere it is the empty mark
	// `splitTokens` made, and it is handed to `seatTokens` as a joint, `-`, where the print and the dictionary both witness that
	// it joins two syllables of one word (`dashJoins`). `seatTokens` aligns syllable tokens only, so the seats do not
	// move; only the page's words do. THE ROW'S WORDS STILL END AT EVERY LONG DASH, deliberately: `rowWordSpans` and its readers
	// (`rowLanguage`, `wordKnown`, `fallbackRow`, `foldClitics`, and `chooseLook` in `underlay-choose.ts`) are not changed, and
	// that disagreement with the page's words is what keeps the seats still. `dashes.joins` indexes the units before
	// the check, so the joins are mapped onto the kept units here.
	const dashes = dashJoins(all, refusedAt, verse, { system: at.system, row: at.row, band: { inkHeight: DEFAULT_INK_HEIGHT, pad: at.pad }, line: (before, after) => lineApart(at, before, after) });
	if (reading.extenders) for (const e of dashes.entries) Object.assign(e, { join: false, tie: false, refused: 'extender' });
	const keptAt = new Map(keptFrom.map((i, k) => [i, k]));
	const joining = new Set([...dashes.joins].map((i) => keptAt.get(i)));
	const toSeat = reading.extenders ? units.map((u) => (u.longDash ? { ...u, text: '_' } : u)) : units.map((u, i) => (joining.has(i) ? { ...u, text: '-' } : u));
	// And an extender seat in a system that did not take the marks is dropped, so `sustained` is never written for a line not taken.
	const placed = seatTokens(toSeat, reading.notes, spaceToJudge(at)).filter((p) => reading.extenders || p.kind !== 'extender');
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
	// A scrap of the clef or the brace, left of all the notes, is no letter of the word that comes over from the system before («кра-», «я»).
	const from = firstSung(at);
	const apart = refused
		.map((r) => all[r.index])
		.filter(hasLetter)
		.map((u) => (u.x0 + u.x1) / 2)
		.filter((x) => x > from)
		.map((x) => placed.filter((p) => p.kind === 'syllable' && p.x > x).sort((a, b) => a.x - b.x)[0])
		.filter((p): p is Seat => p !== undefined)
		.concat(placed.filter((p) => syl.afterLine.has(p.token)));
	const longest = (LONG_HYPHEN * DEFAULT_INK_HEIGHT) / at.scale;
	const longHyphens = placed.filter((p) => p.kind === 'mark' && toSeat[p.token].longDash && toSeat[p.token].x1 - toSeat[p.token].x0 <= longest);
	return { placed, apart, longHyphens, reading };
}

/** The page's check asks of each note whether it goes on from the one before, as its system read it. */
export const sungNotes = (reading: NoteReading): { id: number; continuation: boolean }[] => reading.notes.map((n) => ({ id: n.id, continuation: isContinuation(n) }));
