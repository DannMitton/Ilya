/**
 * What the seating counts as it goes: for the console, the desk's measures, and the tests. NOTHING HERE DECIDES A SEAT. `seatPage` tells the
 * tally what it did (`Tally`), and never reads it back.
 */
import type { Breach } from '../../vowels-per-note';
import type { OwnNote } from './underlay-clitics';
import { manyVowelsInUnits, manyVowelsMerged, type ManyVowelCounts } from './underlay-counts';
import type { DashEntry, DashRun } from './underlay-dash-join';
import { NO_EXTENDERS, type ExtenderCounts } from './underlay-extender';
import { wordKnown } from './underlay-language';
import type { PageLayout, SystemLayout } from './underlay-page';
import type { Seat, Token } from './underlay-seat';
import { noVowelBoxes, type CutCounts, type VowelBoxCounts } from './underlay-units';

export interface UnderlayStats {
	systems: number;
	/** Systems with a band. */
	banded: number;
	rows: number;
	/** Rows `rowLanguage` called Russian. */
	russianRows: number;
	/** Systems with at least one Russian row. */
	systemsRussian: number;
	/** Systems no row of which passed `rowLanguage`, seated from a row the dictionary sews into words (`underlay-fallback.ts`). */
	fallback: number;
	tokens: number;
	units: number;
	cuts: CutCounts;
	seated: number;
	/** Syllable tokens no note took (a whole unseated word, or a surplus): never written. */
	unseated: number;
	/** Sewn words of two letters or more in the Russian rows, and how many of them the dictionary holds. */
	words: number;
	known: number;
	/** Vowelless words the transcription calls clitics: folded into a host (`folded`), or dropped for want of one (`left`). */
	clitics: { folded: number; left: number; ownNote: number };
	/** Units that took no note because they hold no vowel letter (`vowelless`, clitics left for want of a host among them) or are a lone і, ѣ, or ѵ (`stray`): not seated, not written. */
	dropped: { vowelless: number; stray: number };
	/**
	 * Folded clitics the print appears to give a note of their own, with the row they were in (counted, never acted on:
	 * `underlay-clitics.ts`), and the units of two vowels or more (`underlay-counts.ts`): cut, and merged on one note.
	 */
	/** The tokens the rows held that bear on a printed extender, and the notes marked under one (`underlay-extender.ts`). */
	extenders: ExtenderCounts;
	/** Per system with a band: its ink share, its text-line candidates, and the rows cut; the desk sets `NO_INK_SHARE_MAX` from these on row 114. */
	inkBands: { system: number; written: boolean; inkShare: number | null; textLines: number | null; rows: number }[];
	/**
	 * The notes the layout holds that take no syllable (row 181 B0g): `grace` and `chord`, left out of the notes each system seats; and
	 * `wouldSkip`, the cue notes and the notes in voice 2 or later, counted and NOT skipped in this build (`note-kinds.ts`). Over every
	 * system of the page, seated or not; a note is counted once, under the first kind that applies.
	 */
	skippedNotes: { grace: number; chord: number; wouldSkip: { cue: number; voice2: number } };
	/** Where the seated rows' split and cut boxes came from (row 181 B0): by the vowel's ink (`placed`), or the letter share, and why (`underlay-units.ts`). */
	vowelBoxes: VowelBoxCounts;
	counted: {
		ownNote: (OwnNote & { system: number; row: number })[];
		/** `merged`: tokens a note refused (a second token on a note is unseated, never joined: `underlay-words.ts`). */
		manyVowels: ManyVowelCounts;
		/**
		 * Per seated system: its free notes against the syllable units left after rule 1's drop (`free`, ties and extenders only),
		 * the free notes if a printed slur's notes were continuations too (`slurFree`), and whether the count gate took the slur
		 * reading (`slurReading`: `slurFree` equals `units` and a free note is under a slur).
		 */
		perSystem: { system: number; free: number; slurFree: number; units: number; slurReading: boolean; /** The extender marks were taken for the system (step 8b). */ extender?: boolean }[];
		breaches: Breach[];
	};
	/** The letters `repairMisreadVowels` put right, each as the word was read and as it is now: for the console and the desk's measure. */
	letterRepairs: { system: number; from: string; to: string }[];
	/** Every long dash of the seated rows, judged (`underlay-dash-join.ts`), and the runs whose segments the dictionary refused to join: for the console only. */
	longDashes: { entries: DashEntry[]; runs: DashRun[] };
}

/** What one seated row came to, told once it is seated. */
export interface SeatedRow {
	/** 1-based, as the console names them. */
	system: number;
	row: number;
	/** The counts the slur gate and the extender gate weighed, and what they took. */
	reading: { free: number; slurFree: number; units: number; slurReading: boolean; extender: boolean };
	/** The notes under a printed extender, taken or not. */
	marked: number;
	/** Where the row's boxes came from: the split (`pageTokens`) and the cut (`cutUnits`). */
	boxes: readonly VowelBoxCounts[];
	cuts: CutCounts;
	clitics: { folded: number; left: number; ownNote: readonly OwnNote[] } | null;
	refused: readonly { why: 'vowelless' | 'stray' }[];
	units: readonly Token[];
	placed: readonly Seat[];
	/** The free notes of the reading taken. */
	seatFree: readonly number[];
	dashes: { entries: readonly DashEntry[]; refusedRuns: readonly DashRun[] };
}

/** A page's counts before any row is read. */
export const noStats = (systems: number): UnderlayStats => ({
	systems,
	banded: 0,
	rows: 0,
	russianRows: 0,
	systemsRussian: 0,
	fallback: 0,
	tokens: 0,
	units: 0,
	cuts: { cut: 0, whole: 0, mismatched: 0 },
	seated: 0,
	unseated: 0,
	words: 0,
	known: 0,
	clitics: { folded: 0, left: 0, ownNote: 0 },
	dropped: { vowelless: 0, stray: 0 },
	extenders: { ...NO_EXTENDERS },
	inkBands: [],
	skippedNotes: { grace: 0, chord: 0, wouldSkip: { cue: 0, voice2: 0 } },
	vowelBoxes: noVowelBoxes(),
	counted: { ownNote: [], manyVowels: { cut: [], merged: [] }, perSystem: [], breaches: [] },
	longDashes: { entries: [], runs: [] },
	letterRepairs: [],
});

/** The tally of a page, begun from its layout. */
export function startTally(layout: PageLayout) {
	const stats = noStats(layout.systems.length);
	for (const system of layout.systems) {
		if (system.hasBand) stats.banded++;
		for (const n of system.notes) {
			if (n.skip) stats.skippedNotes[n.skip]++;
			else if (n.wouldSkip) stats.skippedNotes.wouldSkip[n.wouldSkip]++;
		}
	}
	return {
		stats,
		/** The tokens that bear on a printed extender; the notes marked are counted only where they are taken (`seated`). */
		extenders(counts: ExtenderCounts): void {
			for (const k of ['extender', 'joint', 'longDash'] as const) stats.extenders[k] += counts[k];
		},
		/** A row read: Russian, sewn into words by the dictionary, or neither (null). */
		row(tokens: readonly Token[], as: 'russian' | 'sewn' | null, words: readonly string[], isWord: (word: string) => boolean): void {
			stats.rows++;
			stats.tokens += tokens.length;
			if (as === 'sewn') stats.fallback++;
			if (as !== 'russian') return;
			stats.russianRows++;
			for (const w of words) {
				const known = wordKnown(w, isWord);
				if (known === null) continue;
				stats.words++;
				if (known) stats.known++;
			}
		},
		/** The letters put right in a row: words set apart and close letters (`underlay-close-set.ts`), then vowels (`misread-vowels.ts`). */
		letters(system: number, mended: readonly { from: string; to: string }[], vowels: { repairs: readonly { from: string; to: string }[]; sewn: readonly string[] }): void {
			stats.letterRepairs.push(
				...mended.map((x) => ({ system, ...x })),
				...vowels.repairs.map((x) => ({ system, from: x.from, to: x.to })),
				...vowels.sewn.map((to) => ({ system, from: 'two halves', to })),
			);
		},
		seated(row: SeatedRow): void {
			const { system, placed, units, seatFree } = row;
			const { extender, ...reading } = row.reading;
			for (const boxes of row.boxes) for (const k of ['placed', 'fallbackNoMatch', 'fallbackNoVowel'] as const) stats.vowelBoxes[k] += boxes[k];
			for (const k of ['cut', 'whole', 'mismatched'] as const) stats.cuts[k] += row.cuts[k];
			stats.counted.perSystem.push({ system, ...reading, ...(extender ? { extender } : {}) });
			if (extender) stats.extenders.marked += row.marked;
			if (row.clitics) {
				stats.clitics.folded += row.clitics.folded;
				stats.clitics.left += row.clitics.left;
				stats.clitics.ownNote += row.clitics.ownNote.length;
				stats.counted.ownNote.push(...row.clitics.ownNote.map((o) => ({ ...o, system, row: row.row })));
			}
			for (const r of row.refused) stats.dropped[r.why]++;
			stats.units += units.length;
			stats.seated += placed.filter((p) => p.kind === 'syllable' && p.note !== null).length;
			stats.unseated += placed.filter((p) => p.unseated).length;
			stats.counted.manyVowels.cut.push(...manyVowelsInUnits(units, seatFree));
			stats.counted.manyVowels.merged.push(...manyVowelsMerged(units, placed, seatFree));
			stats.longDashes.entries.push(...row.dashes.entries);
			if (!extender) stats.longDashes.runs.push(...row.dashes.refusedRuns);
		},
		/** A system done: `sewn` where its words came from a row that was not Russian as read. */
		system(number: number, system: SystemLayout, written: boolean, sewn: boolean): void {
			if (written && !sewn) stats.systemsRussian++;
			if (system.hasBand) stats.inkBands.push({ system: number, written, inkShare: system.inkShare ?? null, textLines: system.textLines ?? null, rows: system.rows.length });
		},
		breaches(found: Breach[]): void {
			stats.counted.breaches = found;
		},
	};
}
