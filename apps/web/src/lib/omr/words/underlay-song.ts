/**
 * A song's words, written where they were read (N.135).
 *
 * Each system that has a Russian row keeps its own words. A system without one,
 * a system with no band, and a page that answers null take none, and lose only
 * themselves. The singer is told by the
 * banner ratified for it (`unread-bars.ts`, `ingest.ts`), which names the bars.
 *
 * THE BARS ARE THE SONG'S. `NotePlace.bar` is homr's bar on its own page, and
 * homr numbers every page from bar 1 (B04's three captured pages each begin
 * `<measure number="1"`); the join numbers the song's bars one after another
 * (`join-pages.ts`, `rewriteMeasure(m, n + 1, ...)`). So a song's bar is the
 * count of `<measure>` elements in the first part of every earlier page plus
 * the page's own bar (`measureCount`). A page of the piano alone is left out
 * (`pianoAlonePages`, the join's own function): the join takes its notes out
 * (`withoutNotes`), so its bars hold nothing for the voice and nothing to type
 * into. A page that answers null names every bar of its first part that holds a
 * voice note, unless it is a page of the piano alone.
 *
 * The words are written into each page's own MusicXML, before the pages are
 * joined, by the notes' ordinals in that page's first part. `joinPages` copies
 * every note's text unchanged (its header), so a `<lyric>` rides with its note
 * through the join; and the ordinal of a note in a page is known where it is
 * read, while its place in the joined file moves with the metres, the rests
 * the join adds, and the staff it drops. `homr-reader.test.ts`
 * and `underlay-song.test.ts` hold that the lyrics come through the join.
 *
 * Pure.
 */
import { overTheTurn, turnsThePage } from './page-turn-words';
import { pianoAlonePages } from '../join-pages';
import { NBSP } from './underlay-clitics';
import type { UnderlayPage } from './underlay-page';
import { measureCount, voiceNotes } from './underlay-prepare';
import { writeNaturals } from '../notes/natural-signs';
import { writeLyrics } from './underlay-words';
import { chorusStart, type SystemEdge } from '../choir-bracket';
import { mergeRanges } from '../unread-bars';
import type { BarRange } from '$lib/score/bar-ranges';
import type { KeptSystem, SystemWhy } from '$lib/library/kept-reading';
import type { LeftOutAt, NotelessAt, SongCarried } from './carried-words';

/** A part of the song that took no words: for the console, and the desk's measure. */
export interface Unread {
	/** 1-based, in the pages given. */
	page: number;
	/** 1-based, top to bottom on the page; null where the whole page was not read. */
	system: number | null;
	/** The song's first and last bar of it. */
	bars: BarRange;
	/** Why: «no Russian row», «no band», «page not read», or «no staff found» (the page answered with no system on it). */
	why: string;
}

export interface SongUnderlay {
	/** The pages' MusicXML, with the words written where they were read. */
	xmls: string[];
	written: boolean;
	/** One line for the console: why the song was not written, or what was. */
	line: string;
	/** Syllables written, and syllable tokens left unseated, over the song. */
	syllables: number;
	unseated: number;
	/** Every part of the voice that took no words, with the song's bars. */
	unread: Unread[];
	/** `unread`'s bars merged: what the banner names. Empty where no voice system was written, and where none was left. */
	unreadBars: BarRange[];
	/** True where half the systems with words, and two or more, print a line in another script that was left out (row 227): the song has a translation under it, not a scrap. */
	otherLines: boolean;
	/** The song's first bar of each system that ends with a bracketed line set apart (`verse-labels.ts`). */
	marks: number[];
	/** The first system of a chorus that takes over from the soloist to the end, named as `KeptSystem` names it (`choir-bracket.ts`). Absent where the score shows none. */
	chorus?: { page: number; system: number };
	/**
	 * The words no note took, in the song's order, each placed among the words as the arrival reads them (a fused pair counts two),
	 * and the number of words the pages gave that reach the joined text, a fused pair counted once (`carried-words.ts`). Absent where none was left out, so a song with none has the record it had.
	 */
	carried?: SongCarried;
	/** Every voice system of every page the reader answered for, with its band as fractions of the page: what the reading keeps (`kept-bands.ts`). */
	systems: KeptSystem[];
}

const range = ([a, b]: BarRange): string => (a === b ? `bar ${a}` : `bars ${a} to ${b}`);

/** The song's bars of a page whose underlay was not read: every bar of its first part that holds a voice note. */
function barsWithNotes(xml: string): number[] {
	return [...new Set(voiceNotes(xml).filter((n) => !n.rest).map((n) => n.bar))];
}

/** The kept form of a system's `why`: the three reasons a system takes no words, or null. Any other string is read as «no Russian row». */
const whyOf = (why: string | null): SystemWhy => (why === null ? null : why === 'no ink' || why === 'no band' ? why : 'no Russian row');

/**
 * @param scanPages the 0-based page of the stored scan each of `xmls` came from (a cover left out of the song makes them differ
 * from the pages' own order); absent, the pages' own order.
 */
export function applyUnderlay(read: readonly string[], pages: readonly (UnderlayPage | null)[], scanPages?: readonly number[], isWord?: (word: string) => boolean): SongUnderlay {
	// The printed naturals homr missed on a photograph are written first, whether or not the page's words are.
	const xmls = read.map((xml, i) => writeNaturals(xml, pages[i]?.naturals ?? []));
	const unseated = pages.reduce((n, p) => n + (p?.stats.unseated ?? 0), 0);
	const alone = pianoAlonePages(xmls);
	// The count of bars on every earlier page: a page's bar plus this is the song's bar.
	const before: number[] = [];
	let count = 0;
	for (const xml of xmls) {
		before.push(count);
		count += measureCount(xml);
	}
	const unread: Unread[] = [];
	const kept: KeptSystem[] = [];
	const marks: number[] = [];
	const edges: { at: { page: number; system: number }; edge: SystemEdge | undefined }[] = [];
	let writtenSystems = 0;
	pages.forEach((page, i) => {
		if (alone[i]) return;
		if (page === null || page.systems.length === 0) {
			// Not read, or read with no system found on it: the page's notes are all unread.
			const bars = barsWithNotes(xmls[i]).map((b) => b + before[i]);
			if (bars.length > 0) unread.push({ page: i + 1, system: null, bars: [Math.min(...bars), Math.max(...bars)], why: page === null ? 'page not read' : 'no staff found' });
			return;
		}
		page.systems.forEach((system, s) => {
			if (system.bars) kept.push({ page: (scanPages?.[i] ?? i) + 1, system: s + 1, bars: [system.bars[0] + before[i], system.bars[1] + before[i]], why: whyOf(system.why), ...(system.band ? { band: system.band } : {}), ...(system.barXs ? { barXs: system.barXs.map((b) => ({ ...b, bar: b.bar + before[i] })) } : {}), ...(system.foot !== undefined ? { foot: system.foot } : {}) });
			if (system.bars) edges.push({ at: { page: (scanPages?.[i] ?? i) + 1, system: s + 1 }, edge: system.edge });
			if (system.mark && system.bars) marks.push(system.bars[0] + before[i]);
			if (system.written) writtenSystems++;
			else if (system.bars && !system.silent) unread.push({ page: i + 1, system: s + 1, bars: [system.bars[0] + before[i], system.bars[1] + before[i]], why: system.why ?? 'not written' });
		});
	});
	const start = chorusStart(edges.map((e) => e.edge));
	const chorus = start === null ? {} : { chorus: edges[start].at };
	const others = pages.flatMap((p, i) => (p && !alone[i] ? p.systems.filter((s) => s.written && s.otherLine) : []));
	const syllables = pages.reduce((n, p, i) => n + (p && !alone[i] ? p.words.reduce((m, w) => m + w.syllables.length, 0) : 0), 0);
	const notRead = pages.flatMap((p, i) => (p === null ? [`page ${i + 1} could not be read`] : []));
	if (syllables === 0) {
		const why = notRead.length ? `${notRead.join('; ')}, and no other page has a word, so nothing is written` : 'no voice staff with words was found, so nothing is written';
		return { xmls: [...xmls], written: false, line: why, syllables: 0, unseated, unread, unreadBars: [], otherLines: false, marks, systems: kept, ...chorus };
	}
	// The left-out words in the song's order. A word's place is a count of the words as the ARRIVAL reads them (`vowel-resolver.ts`,
	// `withCarried`): a fused pair, a word holding a no-break space the reader's fold wrote, is two there, so each page word weighs one
	// plus the no-break spaces it holds. A page of the piano alone, and a page not read, add none.
	// Two running numbers: `weighted` offsets a place; `given` stays the raw count of words, because the guard compares it with
	// `countLyricWords`, which counts a fused pair once (`carried-words.ts`).
	const weight = (w: UnderlayPage['words'][number]) => 1 + [...w.syllables, ...(w.noteless ?? [])].reduce((n, s) => n + s.text.split(NBSP).length - 1, 0);
	const carried: LeftOutAt[] = [];
	let given = 0;
	// The syllables no note took, each beside a syllable that has one, by that syllable's place among the song's lyrics (`NotelessAt`).
	const noteless: NotelessAt[] = [];
	let lyrics = 0;
	let weighted = 0;
	// Page `i`'s last word goes on as page `i + 1`'s first: one word of the song, counted once.
	const turns = pages.map((page, i) => !alone[i] && !alone[i + 1] && turnsThePage(page, pages[i + 1], isWord));
	pages.forEach((page, i) => {
		if (!page || alone[i]) return;
		if (turns[i - 1]) {
			given--;
			weighted--;
		}
		for (const c of page.carried ?? []) carried.push({ at: weighted + page.words.slice(0, c.at).reduce((n, w) => n + weight(w), 0), text: c.text, far: c.far });
		given += page.words.length;
		// Lyrics are written on the notes in the notes' order, so a syllable's place is its note's place among the page's sung notes.
		const order = new Map(page.words.flatMap((w) => w.syllables.map((s) => s.note)).sort((a, b) => a - b).map((note, k) => [note, lyrics + k]));
		for (const w of page.words) {
			const last = w.syllables.length - 1;
			for (const s of w.noteless ?? []) noteless.push(s.before <= last ? { at: order.get(w.syllables[s.before].note)!, before: true, text: s.text } : { at: order.get(w.syllables[last].note)!, before: false, text: s.text });
		}
		lyrics += order.size;
		weighted += page.words.reduce((n, w) => n + weight(w), 0);
	});
	const left = unread.length ? `; no words in ${unread.map((u) => `page ${u.page}${u.system === null ? '' : ` system ${u.system}`} (${range(u.bars)}, ${u.why})`).join(', ')}` : '';
	return {
		xmls: xmls.map((xml, i) => (pages[i] ? writeLyrics(xml, overTheTurn(pages[i]!.words, turns[i - 1] === true, turns[i])) : xml)),
		written: true,
		line: `${syllables} syllables written on ${pages.filter((p, i) => p && !alone[i] && p.words.length > 0).length} of ${pages.length} pages${unseated ? `, ${unseated} units left unseated` : ''}${left}`,
		syllables,
		unseated,
		unread,
		unreadBars: writtenSystems > 0 ? mergeRanges(unread.map((u) => u.bars)) : [],
		otherLines: others.length >= 2 && others.length * 2 >= writtenSystems,
		marks,
		systems: kept,
		...chorus,
		...(carried.length > 0 || noteless.length > 0 ? { carried: { words: carried, given, ...(noteless.length > 0 ? { noteless, syllables: lyrics } : {}) } } : {}),
	};
}
