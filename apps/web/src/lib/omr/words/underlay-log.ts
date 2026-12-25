/** The console lines of one page read, from the seating's tally (`underlay-tally.ts`): for the desk's measures, never for a rule. */
import { dashLines } from './underlay-dash-join';
import type { LookReport, SystemWords, UnderlayPage } from './underlay-page';
import type { UnderlayStats } from './underlay-tally';

/** «; counted: 1 clitic with a note of its own, 0 units of many vowels cut, 1 merged»: counts only (`underlay-clitics.ts`, `underlay-counts.ts`); nothing where all are 0. */
function counted(stats: UnderlayStats): string {
	const { ownNote, manyVowels, perSystem } = stats.counted;
	const { breaches } = stats.counted;
	const noSyllable = breaches.filter((b) => b.kind === 'no-syllable').length;
	const perSystemLine = perSystem.length
		? `; free notes against syllable units after the vowelless drop, by system (ties-only free, slur-aware free, units, the reading taken): ${perSystem.map((p) => `${p.system}: ties ${p.free}, slur-aware ${p.slurFree}, units ${p.units}, ${p.slurReading ? 'SLUR' : p.extender ? 'EXTENDER' : 'ties'}`).join('; ')}`
		: '';
	if (ownNote.length + manyVowels.cut.length + manyVowels.merged.length + breaches.length + perSystem.length === 0) return '';
	return `; counted: ${ownNote.length} folded clitic(s) the print gives a note of its own${ownNote.map((o) => ` (system ${o.system} row ${o.row} «${o.text}»)`).join('')}, ${manyVowels.cut.length} unit(s) of two vowels or more uncut, ${manyVowels.merged.length} many-vowels merge(s) refused (a second token on a note is unseated), ${breaches.length} note(s) breaking one vowel per note over the sung notes (${noSyllable} with no syllable)${perSystemLine}`;
}

/** «; no words in system 2 (no Russian row), system 5 (no band)»: the systems of the page that took none; nothing where every one did. A silent system (no ink, every note tied) is named so, not as unread. */
function tookNone(systems: readonly SystemWords[]): string {
	const none = systems.flatMap((s, i) => (s.written ? [] : [`system ${i + 1} (${s.silent ? `${s.why}, nothing to read` : s.why})`]));
	return none.length ? `; no words in ${none.join(', ')}` : '';
}

/** «; second look: system 3 down 812 ms (not Russian), wide 903 ms (Russian, 6 words, kept), … (4.2 s)»: each look tried, for the desk's measure of its cost and its gain. */
function looksLine(looks: readonly LookReport[] | undefined, total: number | undefined): string {
	if (!looks || looks.length === 0) return '';
	return `; second look: ${looks.map((l) => `system ${l.system} ${l.look} ${l.ms} ms (${l.russian ? `Russian, ${l.known} words${l.kept ? ', kept' : ''}` : 'not Russian'})`).join(', ')} (${((total ?? 0) / 1000).toFixed(1)} s)`;
}

/**
 * Row 181 step 1, for the desk's measure on row 114: what the rows held that bears on a printed extender, the notes marked
 * (arm `a` or `b`), and each banded system's ink share and text-line candidates, from which the desk sets `NO_INK_SHARE_MAX`.
 */
function extenderLine(stats: UnderlayStats, arm: string): string {
	const { extender, joint, longDash, marked } = stats.extenders;
	const bands = stats.inkBands.map((b) => `${b.system}${b.written ? 'w' : 'u'}:${b.inkShare === null ? '?' : b.inkShare.toFixed(4)}/${b.textLines ?? '?'}`).join(' ');
	return `; extenders (arm ${arm}): ${extender} underscore, ${joint} hyphen, ${longDash} long-dash token(s), ${marked} note(s) marked under one; ink bands (system, w written or u not: ink share/text-line candidates): ${bands || 'none'}`;
}

/** «; skipped notes: 2 grace, 1 chord (not skipped, counted: 0 cue, 3 voice 2)»: the notes that took no syllable, and those a later build would leave out (`note-kinds.ts`). */
function skippedLine(stats: UnderlayStats): string {
	const { grace, chord, wouldSkip } = stats.skippedNotes;
	return `; skipped notes: ${grace} grace, ${chord} chord (not skipped, counted: ${wouldSkip.cue} cue, ${wouldSkip.voice2} voice 2)`;
}

/** «; vowel boxes: 41 placed by the vowel's ink, 0 by the letter share (0 letter boxes did not match, 0 pieces with no vowel)»: row 181 B0, for the desk's measure. */
function vowelBoxesLine(stats: UnderlayStats): string {
	const { placed, fallbackNoMatch, fallbackNoVowel } = stats.vowelBoxes;
	return `; vowel boxes: ${placed} placed by the vowel's ink, fallbacks to the letter share: ${fallbackNoMatch} token(s) whose letter boxes did not match, ${fallbackNoVowel} piece(s) with no vowel`;
}

/** «; vowels put right: быющемся>бьющемся (system 3)»: each letter the dictionary and the count of notes agreed on (`misread-vowels.ts`); nothing where none was. */
function vowelsPutRight(stats: UnderlayStats): string {
	return stats.letterRepairs.length ? `; vowels put right: ${stats.letterRepairs.map((r) => `${r.from}>${r.to} (system ${r.system})`).join(', ')}` : '';
}

/** Every line for one page: its counts in one line, then each long dash of the seated rows, judged, and those the dictionary alone refused (lane 105). */
export function pageLines(page: UnderlayPage, arm: string): string[] {
	const { ms } = page;
	return [
		`[omr] underlay: page read in ${((ms.prepare + ms.read + ms.seat) / 1000).toFixed(1)} s (worker ${ms.prepare} ms, reader ${ms.read} ms, seating ${ms.seat} ms): ${page.stats.rows} rows in ${page.stats.systems} systems, ${page.stats.seated} syllables seated, ${page.stats.unseated} unseated${page.stats.fallback ? `; the dictionary-sewing fallback seated ${page.stats.fallback} system(s)` : ''}${counted(page.stats)}${extenderLine(page.stats, arm)}${skippedLine(page.stats)}${vowelBoxesLine(page.stats)}${vowelsPutRight(page.stats)}${looksLine(page.looks, page.ms.look)}${tookNone(page.systems)}`,
		...dashLines(page.stats.longDashes.entries, page.stats.longDashes.runs),
	];
}
