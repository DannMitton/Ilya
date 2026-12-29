/**
 * One page's underlay, assembled (N.135): the rows the worker framed
 * and the reader read, taken to the words that go under the page's notes.
 *
 * The work is in two halves. `underlay-prepare.ts` runs in the Worker: the
 * staves, the bands, the rows, the frame. The reader (tesseract.js, which makes
 * its own Worker) reads each framed row in the page's thread. This file is the
 * second half, pure and run in the page's thread, because the dictionary and
 * the engine are there and not in a Worker (`Seams`): each row's boxes taken
 * back to the page (`unframeBox`), split into tokens (`splitTokens`), judged
 * Russian or not (`rowLanguage`), one row of each system seated on its notes
 * (`seat-row.ts`), and the seats sewn into words (`sewWords`).
 *
 * THE THRESHOLD, per system. A system takes words where it has a band and at
 * least one Russian row in it. That a Russian row has at least `RUSSIAN_SHARE`
 * of its sewn words of two letters or more
 * in the dictionary is what `rowLanguage` calls Russian; `stats.words` and
 * `stats.known` report the share over the page's Russian rows. A system with
 * several Russian rows is seated from the first, the top one, which is the
 * first verse. A system without a band or without a Russian row takes no words
 * and loses only itself: the page says which (`systems`), with the bars of the
 * system's notes as homr numbers them on this page, and `underlay-song.ts` turns
 * those into the song's bars for the banner.
 *
 * Pure.
 */
import { inPrintedOrder } from './note-order';
import { DEFAULT_INK_HEIGHT, unframeBox, type FrameTransform } from './underlay-frame';
import { rowLanguage, wordKnown } from './underlay-language';
import { countedRow, fallbackRow, MIN_WORDS } from './underlay-fallback';
import { cyrillicRows } from './underlay-script';
import { isSetApart } from './verse-labels';
import type { StaffBoxLike } from '../staff-geometry';
import type { SystemEdge } from '../choir-bracket';
import type { NotePlace, Seat, Token } from './underlay-seat';
import type { CliticCall } from './underlay-clitics';
import { withoutSlurs } from './note-reading';
import type { PrintedLine } from './printed-lines';
import { seatRow, sungNotes } from './seat-row';
import { vowelsPerNote } from '../../vowels-per-note';
import { freeNoteXs } from './underlay-counts';
import { rowWordSpans, splitTokens } from './underlay-tokens';
import type { Look } from './underlay-looks';
import { barExtents, rowsFoot, bandFractions } from './kept-bands';
import type { BandFractions, BarExtent } from '$lib/library/kept-reading';
import { markExtenderNotes, type ExtenderArm } from './underlay-extender';
import { mendCloseSet, pageInOldSpelling } from './underlay-close-set';
import { noVowelBoxes, type VowelBoxCounts, VOWEL } from './underlay-units';
import { sewWordsAndLeftOut, type LeftOutWord, type Word } from './underlay-words';
import { startTally, type UnderlayStats } from './underlay-tally';
import { joinGaps, verseWord } from './underlay-gap-join';
import { dropDoubles } from './underlay-doubles';
import { noStopsInside, smallInsideWords } from './underlay-capitals';
import { joinSplinters } from './underlay-splinters';
import { boxesApart, lineApart, splitAfterShortI } from './underlay-run-together';

/** A word box the reader returned for a framed row, in the framed row's pixels. */
export interface WordBox {
	text: string;
	x0: number;
	y0: number;
	x1: number;
	y1: number;
	/** The reader's letter boxes in the same pixels, where it gave them (`wordsOf`, row 181). */
	symbols?: { text: string; x0: number; y0: number; x1: number; y1: number }[];
	/** How sure the reader was of the word, 0 to 100, where it said (`underlay-script.ts`). */
	conf?: number;
}

/** What is kept of a framed row once its pixels have gone to the reader. */
export interface RowLayout {
	/** The row's index in the page's rows, in reading order; the reader's answer is keyed by it. */
	id: number;
	transform: FrameTransform;
	/** Where the row's crop stands on the page, in page pixels. */
	offsetX: number;
	offsetY: number;
	/** The long lines printed in the row (`printed-lines.ts`), in page pixels. Absent where there are none. */
	lines?: PrintedLine[];
}

export interface SystemLayout {
	/** The system's staff space, in page pixels. */
	staffSpace: number;
	/** The system's voice notes: `id` is the note's ordinal in the first part of the page's MusicXML (`writeLyrics`), `x` its `imgpos`. */
	notes: NotePlace[];
	/** Null where no band of two staff spaces fits under the staff. */
	hasBand: boolean;
	rows: RowLayout[];
	/**
	 * The band's ink share (ink pixels over all, ink as `cutRows` calls it) and its count of text-line candidates
	 * (`bandInk`, `underlay-rows.ts`); absent where the layout was not made by `prepareUnderlay` or the system has no band.
	 */
	inkShare?: number;
	textLines?: number;
	/** What stands at the system's left end, which tells a choir's staves from a soloist's (`choir-bracket.ts`). Absent where the voice has no staff of its own. */
	edge?: SystemEdge;
	/** The band in page pixels, `y1` exclusive; absent where the system has none (`hasBand` false). Kept as fractions of the page (`kept-bands.ts`). */
	band?: { x0: number; x1: number; y0: number; y1: number };
}

/**
 * The ink share at or under which a band that holds no text-line candidate is «no ink» (row 181).
 * NOT MEASURED. It is a share of the band's pixels, to be set from row 114's own bands: the share of every band whose system
 * was written against every band that holds no text row, which the desk reads from the console line (`inkBands`). Until
 * then it is nought, and nought means exactly no ink pixel at all: a band with a hairpin, a slur, a stem, or a speck is NOT
 * «no ink», so a wrong threshold cannot make a system silent. A band with any text-line candidate is never «no ink».
 */
export const NO_INK_SHARE_MAX = 0;

/** True where the band held no ink to read: it has a band, no text-line candidate, and a share at or under `NO_INK_SHARE_MAX`. */
export function bandHeldNoInk(system: Pick<SystemLayout, 'hasBand' | 'inkShare' | 'textLines'>): boolean {
	return system.hasBand && system.inkShare !== undefined && system.textLines === 0 && system.inkShare <= NO_INK_SHARE_MAX;
}

export interface PageLayout {
	width: number;
	height: number;
	systems: SystemLayout[];
	/** Staff boxes homr gave in which no staff was found in the ink. */
	unfound: number;
	/** The notes, by ordinal, that homr wrote sharp or flat and the print writes natural (`natural-signs.ts`). Absent where there are none. */
	naturals?: number[];
}

/** What the page's thread supplies: the dictionary and the engine. */
export interface Seams {
	isWord(word: string): boolean;
	cut(word: string): string[];
	/**
	 * The transcription's own call for each word of a row, sent through as one line (`pipeline.ts`, `isProclitic` and
	 * `isEnclitic`): null for a word it calls neither. Absent, no clitic is folded.
	 */
	clitics?(words: string[]): CliticCall[];
}

/** What one system of the page came to: the words it took, or why it took none. */
export interface SystemWords {
	/** True where the system has a band and a Russian row, and its words were seated. */
	written: boolean;
	/** The system's first and last bar, as homr numbers them on this page (from 1 on every page); null where it holds no voice note. */
	bars: readonly [number, number] | null;
	/** Why it took none, for one console line; null where it did. «no ink» and «no Russian row» are different (row 181). */
	why: string | null;
	/**
	 * A system whose band held no ink and whose every sung note is a continuation (a tie): it has nothing to read and
	 * nothing to say, so it is not unread (Dann 2026-11-04 10:24, item 6 (c)) and `applyUnderlay` leaves it out of the banner.
	 */
	silent?: boolean;
	/** Which of the system's rows the words were read from, 0-based, top to bottom (row 227); absent where none was. */
	line?: number;
	/** True where a row of `MIN_WORDS` words or more was left out because it is not in Cyrillic (`underlay-script.ts`). */
	otherLine?: boolean;
	/** True where a short bracketed line stands apart under the row that was read, as at the end of a written-out verse (`verse-labels.ts`). */
	mark?: boolean;
	/** The layout's `edge`, for the song's own judgement of where a chorus takes over. */
	edge?: SystemEdge;
	/** The band as fractions of the page and the staff space as a fraction of its height (`kept-bands.ts`); absent where the system had none. */
	band?: BandFractions;
	/** Each bar's extent across the page (the page's own bar numbers), for the strip cut to the bar (`kept-bands.ts`). */
	barXs?: BarExtent[];
	/** Where the system's lowest lyric row ends, as a fraction of the page's height (`kept-bands.ts` `rowsFoot`); absent where it had no row. */
	foot?: number;
}

export interface UnderlayPage {
	/** One entry per system of the page that holds a voice note, top to bottom. */
	systems: SystemWords[];
	/** The words seated on this page's notes, by the notes' ordinals in this page's MusicXML. */
	words: Word[];
	/**
	 * The words the page's tokens made that no note took and `sewWords` left out, each with the number of this page's words that stand before it
	 * (`carried-words.ts`). Absent where there are none, so the record of a page with none is as it was.
	 */
	carried?: LeftOutWord[];
	/** A hyphen stands after the page's last syllable: its word goes on over the page turn (`page-turn-words.ts`). */
	goesOn?: true;
	/** A long hyphen stands there, which may be a line that sustains the last vowel: the word goes on only where the dictionary holds the two together. */
	mayGoOn?: true;
	/** The layout's `naturals`, for `applyUnderlay` to write. */
	naturals?: number[];
	stats: UnderlayStats;
	/** Milliseconds: the worker's preparation, the reader, and the assembly; `look`, where a second look was made, its Worker, reader, and seating together (not in `seat`). */
	ms: { prepare: number; read: number; seat: number; look?: number };
	/** The second looks made (row 181), one entry for each look of each system, in the order tried. Absent where none was. */
	looks?: LookReport[];
}

/** One second look at one system: which, how long its rows took to read, whether a row of it was Russian and its dictionary words, and whether it was kept. */
export interface LookReport {
	/** 1-based, as the console names a system. */
	system: number;
	look: Look;
	ms: number;
	russian: boolean;
	known: number;
	kept: boolean;
}

/** Reads the underlay of one page: the page image, homr's MusicXML for it, and homr's staff boxes. Null where it could not. */
export type ReadUnderlay = (image: Blob, musicXml: string, staves: readonly StaffBoxLike[]) => Promise<UnderlayPage | null>;

/** A Russian row with fewer than this share of the known words of the system's best row is a scrap, and is not the row seated. A second verse holds about as many as the first. */
const SCRAP_SHARE = 0.4;

const knownWords = (words: readonly string[], isWord: (word: string) => boolean): number => words.filter((w) => wordKnown(w, isWord) === true).length;

/** A reader's answer for a row, back on the page: tokens in page pixels. */
export function pageTokens(row: RowLayout, words: readonly WordBox[], boxes?: VowelBoxCounts): Token[] {
	const raw = words.map((w): Token => {
		const b = unframeBox(row.transform, w);
		// The letter boxes are taken back to the page as the word's box is: `unframeBox`, then the row's offset (row 181).
		const syms = w.symbols?.map((y) => {
			const u = unframeBox(row.transform, y);
			return { c: y.text, x0: u.x0 + row.offsetX, x1: u.x1 + row.offsetX };
		});
		// A letterless box keeps its top and foot in the framed row's pixels, where the ink band is the same for every row (the long-dash log).
		const ys = /\p{L}/u.test(w.text) ? {} : { y0: w.y0, y1: w.y1 };
		return { text: w.text, x0: b.x0 + row.offsetX, x1: b.x1 + row.offsetX, ...(syms ? { syms } : {}), ...ys };
	});
	// The row's ink height on the page, for the dash that is a mark and not a joint.
	const inkHeight = DEFAULT_INK_HEIGHT / row.transform.scale;
	return splitTokens(joinSplinters(lineApart(boxesApart(raw), inkHeight), inkHeight).map(dropDoubles).flatMap(splitAfterShortI), { inkHeight, ...(boxes ? { boxes } : {}) });
}

/** One row as it was read, before anything is put right. */
interface RowRead {
	tokens: Token[];
	words: string[];
	/** Not in another script (row 227). */
	cyrillic: boolean;
	boxes: VowelBoxCounts;
}

/**
 * Every row's tokens and words, and whether the page prints the old spelling.
 *
 * A ROW IN ANOTHER SCRIPT IS NOT READ (row 227, `underlay-script.ts`): neither Russian nor a candidate of the fallback, nor a witness of
 * the page's spelling, since a German row comes back in old letters. The first Russian row of those that stay is the one seated.
 */
function readRows(layout: PageLayout, reads: readonly (readonly WordBox[])[]): { systems: RowRead[][]; oldPage: boolean } {
	const systems = layout.systems.map((system) => {
		const cyrillic = cyrillicRows(system.rows.map((row) => reads[row.id] ?? []));
		return system.rows.map((row, r) => {
			const boxes = noVowelBoxes();
			const tokens = pageTokens(row, reads[row.id] ?? [], boxes);
			return { tokens, words: rowWordSpans(tokens).map((w) => w.text), cyrillic: cyrillic[r], boxes };
		});
	});
	return { systems, oldPage: pageInOldSpelling(systems.flat().filter((r) => r.cyrillic).map((r) => r.tokens)) };
}

/**
 * What each row of a system is: Russian, sewn into words by the dictionary (`fallbackRow`, only where none is Russian and the system has
 * a note to seat on), or neither (null). `seat` is the one that is seated, the top one that is no scrap: a scrap of a slur or a tempo
 * mark can read as one word the dictionary holds, and stand above the words themselves.
 */
function chooseRow(read: readonly RowRead[], free: number, oldPage: boolean, isWord: (word: string) => boolean): { as: ('russian' | 'sewn' | null)[]; seat: number | null; words: string[][] } {
	const isRussian = (r: RowRead, words: string[]): boolean => r.cyrillic && rowLanguage(words, isWord) === 'russian';
	let words = read.map((r) => r.words);
	// A row printed with no spaces («свѣжійдухъбе-рёзы») holds no word the dictionary knows until its words are apart. Asked only where
	// no row of the system is Russian as it was read, so that no other row is judged by letters nobody read.
	if (!read.some((r, i) => isRussian(r, words[i]))) {
		words = read.map((r) => {
			if (!r.cyrillic) return r.words;
			const { tokens, mended } = mendCloseSet(r.tokens, isWord, oldPage);
			return mended.length > 0 ? rowWordSpans(tokens).map((w) => w.text) : r.words;
		});
	}
	const russian = read.map((r, i) => isRussian(r, words[i]));
	const rows = read.map((r, i) => (r.cyrillic ? words[i] : [])); // a row in another script is no candidate, and no measure of a scrap
	const vowels = (): number[] => read.map((r) => r.tokens.filter((t) => VOWEL.test(t.text)).length);
	const sewn = free > 0 && !russian.includes(true) ? (fallbackRow(rows, isWord) ?? countedRow(rows, vowels(), free, isWord)) : null;
	const most = Math.max(0, ...rows.map((w) => knownWords(w, isWord)));
	const seat = read.findIndex((_, r) => r === sewn || (russian[r] && knownWords(words[r], isWord) >= SCRAP_SHARE * most));
	return { as: read.map((_, r) => (r === sewn ? 'sewn' : russian[r] ? 'russian' : null)), seat: seat < 0 ? null : seat, words };
}

/** What the page keeps of a system: whether it took words and why not, its bars, and where its rows stand. `line` is the row seated, and `other` that a row in another script holds words. */
function systemWords(layout: PageLayout, system: SystemLayout, reads: readonly (readonly WordBox[])[], line: number | null, other: boolean): SystemWords {
	const seated = line !== null;
	const bars = system.notes.map((n) => n.bar);
	const noInk = !seated && bandHeldNoInk(system);
	const foot = rowsFoot(system.rows, layout.height);
	const band = system.band ? bandFractions(system.band, system.staffSpace, layout.width, layout.height) : null;
	// Nothing to read and nothing to say: no ink in the band, and every sung note a tie's continuation (item 6 (c)).
	const silent = noInk && system.notes.length > 0 && system.notes.every((n) => n.tiedInto === true);
	const noteXs = system.notes.map((n) => n.x);
	const middle = (Math.min(...noteXs) + Math.max(...noteXs)) / 2;
	const mark = line !== null && system.rows.some((row, r) => r > line && isSetApart(row, reads[row.id] ?? [], middle));
	return {
		written: seated,
		bars: bars.length ? [Math.min(...bars), Math.max(...bars)] : null,
		why: seated ? null : system.hasBand ? (noInk ? 'no ink' : 'no Russian row') : 'no band',
		...(silent ? { silent: true } : {}),
		...(line === null ? {} : { line }),
		...(other ? { otherLine: true } : {}),
		...(mark ? { mark: true } : {}),
		...(system.edge ? { edge: system.edge } : {}),
		...(band ? { band } : {}),
		...(band && system.band ? { barXs: barExtents(system.notes, system.staffSpace, system.band, layout.width) } : {}),
		...(foot !== null ? { foot } : {}),
	};
}

/**
 * The page's words from its layout and the reader's answer for each row
 * (`reads[id]`, the boxes of the row `id`).
 */
export function seatPage(layout: PageLayout, reads: readonly (readonly WordBox[])[], seams: Seams, options: { extenderArm?: ExtenderArm } = {}): Omit<UnderlayPage, 'ms'> {
	const arm = options.extenderArm ?? 'off';
	const tally = startTally(layout);
	const verse = verseWord(seams.isWord);
	const seats: Seat[] = [];
	/** The seats that a dropped piece with letters stands before in its row. */
	const apart = new Set<Seat>();
	/** The long hyphens that joined nothing in their row, as at its end: the word may go on in the next system (`joinGaps`), or on the next page (`page-turn-words.ts`). */
	const longHyphens = new Set<Seat>();
	const sung: { id: number; continuation: boolean }[] = [];
	const { systems: readings, oldPage } = readRows(layout, reads);
	const systems = layout.systems.map((system, s): SystemWords => {
		const read = readings[s];
		// THE NOTES THIS SYSTEM SEATS AND MARKS are those that take a syllable: a grace note and a chord tone are left out (row 181; Dann 2026-11-05 00:19, `OPEN.md`, "A GRACE NOTE TAKES NO SYLLABLE BY DEFAULT"; chord tones DESK DEFAULT in the same section). WHAT IT CHECKS: nothing; it only chooses the list. WHY: a grace note printed before a long note stands nearest the
		// syllable meant for the long note, and `seatTokens` takes the nearest, so the syllable went one note early. WHAT FOLLOWS when it
		// is wrong (a grace note that does sing): it gets no syllable, and the page's check shows no breach, because it also leaves `sung`
		// below. A skipped note is outside the one-vowel-per-note count by that ruling, so `CONTRACT.md` §0.1's "none" clause is not
		// breached when it leaves `sung` and the breach check. RELATION: skipped notes stay in `system.notes` (the system's
		// grouping, its band, its bars, `barExtents`, and `silent` read all of them, as measured), so no ordinal moves; `writeLyrics`
		// counts every `<note>`. Cue notes and voice 2 are counted (`stats.skippedNotes.wouldSkip`) and not skipped: N.191 and the poem
		// join (`text/poem-join-wire.ts`, `buildRuns`) must read `skip` before they join it.
		const notes = inPrintedOrder(system.notes.filter((n) => !n.skip));
		// The extender marks are CANDIDATES until the row's syllables are counted (`readNotes`).
		const ext = markExtenderNotes(notes, read.map((r) => r.tokens), arm);
		tally.extenders(ext.counts);
		const row = chooseRow(read, freeNoteXs(withoutSlurs(notes)).length, oldPage, seams.isWord);
		read.forEach((r, i) => tally.row(r.tokens, row.as[i], row.words[i], seams.isWord));
		if (row.seat !== null) {
			const { tokens, boxes } = read[row.seat];
			const at = { system: s + 1, row: row.seat + 1, pad: system.rows[row.seat].transform.pad, scale: system.rows[row.seat].transform.scale, staffSpace: system.staffSpace, oldPage, notes, ext, arm, lines: system.rows[row.seat].lines ?? [] };
			const done = seatRow(tokens, boxes, at, seams, verse, tally);
			seats.push(...done.placed);
			done.apart.forEach((p) => apart.add(p));
			done.longHyphens.forEach((p) => longHyphens.add(p));
			sung.push(...sungNotes(done.reading));
		}
		tally.system(s + 1, system, row.seat !== null, row.as.includes('sewn'));
		const other = read.some((r, i) => !r.cyrillic && row.words[i].filter((w) => wordKnown(w, seams.isWord) !== null).length >= MIN_WORDS);
		return systemWords(layout, system, reads, row.seat, other);
	});
	const { words: sewn, leftOut, goesOn } = sewWordsAndLeftOut(joinGaps(seats, verse, apart, longHyphens).seats);
	const words = noStopsInside(smallInsideWords(sewn, seams.isWord), seams.isWord);
	// The check on the page's sewn words, as written, over EVERY sung note of the seated systems:
	// a note with no syllable that is not a continuation is `no-syllable`. Counted, never repaired.
	const textOf = new Map<number, string>();
	for (const w of words) for (const y of w.syllables) if (!textOf.has(y.note)) textOf.set(y.note, y.text);
	tally.breaches(vowelsPerNote(sung.map((n) => ({ id: n.id, text: textOf.get(n.id) ?? null, continuation: n.continuation }))));
	const edge = goesOn ? undefined : seats.filter((s) => s.kind !== 'mark' || longHyphens.has(s) || /\p{P}/u.test(s.text)).at(-1);
	return { systems, words, ...(goesOn ? { goesOn } : {}), ...(edge && longHyphens.has(edge) ? { mayGoOn: true as const } : {}), ...(leftOut.length > 0 ? { carried: leftOut } : {}), ...(layout.naturals ? { naturals: layout.naturals } : {}), stats: tally.stats };
}
