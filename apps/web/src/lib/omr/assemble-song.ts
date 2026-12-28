/**
 * One song's MusicXML, put together from the pages homr read: the covers left out, the words seated, the pages joined, and what the
 * reading could not do written into the file. The reading itself, its recognizer, and its second tries are `homr-reader.ts`.
 */
import type { KeptSystem } from '$lib/library/kept-reading';
import type { BarRange } from '$lib/score/bar-ranges';
import { markChorusFrom } from './chorus-field';
import { joinPages } from './join-pages';
import { joinLookingAtPages, type DecodeRegion } from './look-over-pages';
import type { MetreSeen } from './metre/metre-witness';
import { loadTemplates } from './notes/tuplet-digits';
import type { StaffBoxLike } from './staff-geometry';
import type { TempoMark } from './tempo/tempo-marks';
import { writeTempo } from './tempo/tempo-write';
import { markUnreadBars, markUnreadPages } from './unread-bars';
import { markCarriedWords, markNoteless, type SongCarried } from './words/carried-words';
import { markExtenders } from './words/extend-convention';
import { markOtherLines } from './words/other-lines';
import type { UnderlayPage } from './words/underlay-page';
import { describeError } from './words/underlay-reader';
import { applyUnderlay } from './words/underlay-song';
import { marginOf, verseLabel, type ReadMargins } from './words/verse-labels';
import { foldVerses, recurringStarts, verseBlocks } from './words/written-verses';

/** A page homr read as music. */
export interface PageRead {
	xml: string;
	image: Blob;
	/** The index of its image among the pages given. */
	scanPage: number;
	/** The staves homr found on it that are wide enough to be music (`wideStaves`), or null where its answer did not say. */
	wide: number | null;
	/** Those staves' boxes, where its answer gave them. */
	boxes: StaffBoxLike[] | undefined;
	/** What the time-signature reader saw on it, read while homr reads the next page. */
	metres: Promise<MetreSeen[] | null>;
	/** The words read under its voice staff, or null where they could not be (or no underlay reader was made). */
	underlay: Promise<UnderlayPage | null>;
	/** The tempo marks read on it, or null where they could not be (or no tempo reader was made). */
	tempo: Promise<TempoMark[] | null>;
}

/** What was read of the pages given. */
export interface PagesRead {
	pages: PageRead[];
	/** The first error a page ended in, if one did. `not_music` is not one. */
	failure: { error: string; log: string } | null;
	/** The index of each image that could not be read, after a second try where one was made. */
	lost: number[];
}

/** What putting a song together needs from the outside. */
export interface SongDeps {
	/** Reads a region of a page image, to look for a printed 3 (`tuplet-number.ts`). Absent: the join reads homr's output alone. */
	decode?: DecodeRegion;
	/** The words are seated, and the metres stated, only where these readers were made (`ReaderDeps`). */
	metres?: unknown;
	underlay?: unknown;
	/** The dictionary, to tell a word that goes on over a page turn from two (`page-turn-words.ts`). Absent: the print's hyphen alone decides. */
	isWord?: () => Promise<(word: string) => boolean>;
	/** Reads the margins left of a page's staves, for the labels of written-out verses (`verse-labels.ts`). Absent: such a song is left as printed. */
	margins?: ReadMargins;
}

/** The song, the pages it was made of, and where each voice system's lyric band stood (`OmrReadResult.bands`). */
export interface AssembledSong {
	musicXml: string;
	pages: PageRead[];
	bands?: KeptSystem[];
}

/** A staff counts as one of music when its box is at least this share of the page's width (every staff of music on the opened songs is 0.69 to 0.90; the borders and lettering of a cover are 0.02 to 0.60). */
export const MUSIC_STAFF_WIDTH = 0.5;

/** How many of a page's staff boxes are at least `MUSIC_STAFF_WIDTH` of the page wide; null where the answer gave no boxes. */
export function wideStaves(boxes: unknown): number | null {
	if (!Array.isArray(boxes)) return null;
	return boxes.filter((b) => typeof b?.w === 'number' && b.w >= MUSIC_STAFF_WIDTH).length;
}

/**
 * The pages of the song, without the cover in front of it.
 *
 * homr can find staves in the ruled border or the lettering of a title page
 * and read bars of music from them (Gurilyov, «Раскаяние», Jurgenson 1895,
 * page 1: one staff 30 pixels tall, a C clef and a whole-note chord; Lyadov,
 * «Колыбельная», Belaieff 1898, pages 1 and 2: four and three "staves" in
 * a decorative cover). A page of a song prints a system of two staves or
 * more, the voice over the piano, each most of the page wide, and the title
 * page comes before it. So a page before the first page with two wide staves
 * or more, on which fewer than two wide staves were found, is a cover and is
 * left out. A page whose answer does not say how many staves it found is
 * kept, and so is every page of a song in which no page has two wide staves
 * or more.
 */
export function withoutCovers<T>(pages: readonly T[], staves: readonly (number | null)[]): T[] {
	const first = staves.findIndex((n) => n !== null && n >= 2);
	if (first <= 0) return [...pages];
	return pages.filter((_, i) => i >= first || staves[i] === null);
}

/**
 * Verses written out as their own systems, made one music with numbered verses (`written-verses.ts`). The margins of the systems whose
 * music comes again are read, page by page. Never rejects: where the margins cannot be read, the song stays as printed.
 */
async function foldWrittenVerses(
	xml: string,
	systems: KeptSystem[],
	marks: ReadonlySet<number>,
	song: readonly PageRead[],
	read: ReadMargins,
): Promise<{ xml: string; systems: KeptSystem[] }> {
	try {
		const labels = new Map<number, { verse: number | null }>();
		const starts = recurringStarts(xml, systems);
		for (const page of song) {
			const at = starts.flatMap((i) => {
				const margin = systems[i].page === page.scanPage + 1 && marginOf(systems[i], page.boxes ?? []);
				return margin ? [{ i, margin }] : [];
			});
			if (at.length === 0) continue;
			(await read(page.image, at.map((a) => a.margin))).forEach((text, k) => {
				const label = verseLabel(text);
				if (label) labels.set(at[k].i, label);
			});
		}
		const folded = foldVerses(xml, systems, verseBlocks(systems, labels, marks));
		if (folded.line) console.info(`[omr] verses: ${folded.line}`);
		return folded;
	} catch (err) {
		console.info(`[omr] verses: the margins were not read (${describeError(err)})`);
		return { xml, systems };
	}
}

/** Puts one song together. `given` is how many page images the read was handed. */
export async function assembleSong(found: PagesRead, given: number, deps: SongDeps): Promise<AssembledSong> {
	const song = withoutCovers(found.pages, found.pages.map((p) => p.wide));
	const words = deps.underlay ? await seatWords(song, deps) : null;
	const marks = await Promise.all(song.map((p) => p.tempo));
	// Written page by page before the join, as the words are, so each mark rides with its bar (`tempo-write.ts`).
	const xmls = (words?.xmls ?? song.map((p) => p.xml)).map((page, i) => writeTempo(page, marks[i] ?? []));
	let xml = await joinSong(xmls, song, deps);
	// What the reading could not do rides in the file: the extender line (`extend-convention.ts`), and the words no note took (`carried-words.ts`).
	xml = markOtherLines(markExtenders(markUnreadBars(xml, words?.unreadBars ?? [])), words?.otherLines ?? false);
	const marked = markCarriedWords(xml, words?.carried);
	xml = markUnreadPages(marked.xml, found.lost.map((i) => i + 1));
	if (found.lost.length > 0) console.warn(`[omr] ${found.lost.length} of ${given} pages not read: ${found.lost.map((i) => i + 1).join(', ')} (${found.failure?.error}: ${found.failure?.log.split('\n').at(-1) ?? ''})`);
	if (marked.line) console.info(`[omr] underlay: ${marked.line}`);
	const noteless = markNoteless(xml, words?.carried);
	if (noteless.line) console.info(`[omr] underlay: ${noteless.line}`);
	// Last, because the folding moves what the file says about its bars and its words.
	if (!deps.margins || !words?.systems) return { musicXml: markChorus(noteless.xml, words?.systems, words?.chorus), pages: song, bands: words?.systems };
	const folded = await foldWrittenVerses(noteless.xml, words.systems, new Set(words.marks), song, deps.margins);
	return { musicXml: markChorus(folded.xml, folded.systems, words.chorus), pages: song, bands: folded.systems };
}

/** The file with the bar where a chorus takes over from the soloist (`choir-bracket.ts`), if the score shows one. */
function markChorus(xml: string, systems: readonly KeptSystem[] | undefined, chorus: { page: number; system: number } | undefined): string {
	const first = chorus && systems?.find((s) => s.page === chorus.page && s.system === chorus.system);
	if (first) console.info(`[omr] chorus: it takes over at bar ${first.bars[0]} (page ${first.page}, system ${first.system})`);
	return markChorusFrom(xml, first ? first.bars[0] : null);
}

/** The words under the voice staff, written into each page's MusicXML on every system that has a Russian row (the notes' text rides through the join). The bars of the others are named, for the joined file (`unread-bars.ts`). */
async function seatWords(song: readonly PageRead[], deps: SongDeps) {
	const applied = applyUnderlay(song.map((p) => p.xml), await Promise.all(song.map((p) => p.underlay)), song.map((p) => p.scanPage), await deps.isWord?.().catch(() => undefined));
	console.info(`[omr] underlay: ${applied.line}`);
	return applied;
}

/** The pages joined, with a look at the printed page where the join asks for one and `decode` can give it. */
async function joinSong(xmls: readonly string[], song: readonly PageRead[], deps: SongDeps): Promise<string> {
	if (!deps.decode) return joinPages(xmls);
	const seen = deps.metres ? await Promise.all(song.map((p) => p.metres)) : undefined;
	const joined = await joinLookingAtPages(xmls, song.map((p) => p.image), deps.decode, loadTemplates, seen);
	if (joined.looked > 0) console.info(`[omr] printed tuplet numbers: looked over ${joined.looked} bars, read ${joined.numbers.length}${joined.numbers.length ? ` (${joined.numbers.join(', ')})` : ''}`);
	for (const line of joined.metreLog) console.info(`[omr] metre: ${line}`);
	return joined.musicXml;
}
