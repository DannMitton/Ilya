/**
 * What the two parsers do alike once a file has been read into notes: choose the
 * vocal part, name syllables, keep every verse on a note, account for a bar's
 * length, and spell out each syllable's word. `mnx-parser.ts` and
 * `musicxml-parser.ts` held hand copies of these; a fix here reaches both
 * (N.204, entry 16).
 *
 * What the two formats do NOT share stays in each parser: how a tie is written,
 * how verses are numbered, how an elision is marked, and what an empty score holds.
 */
import { fracCompare } from './fraction';
import type { Fraction, Measure, ParsedScore, ParseWarning, SyllableInfo, VocalLineEvent } from './types';

/** The vocal part's place among the parts: the first that carries lyrics, or the first part, with the warning each case owes. */
export function chooseVocalPart(partHasLyrics: readonly boolean[], warnings: ParseWarning[]): number {
	const withLyrics = partHasLyrics.flatMap((has, i) => (has ? [i] : []));
	if (withLyrics.length === 0) {
		warnings.push({ code: 'no-lyrics-found', message: 'No part carries lyrics; using the first part as the vocal line.' });
		return 0;
	}
	if (withLyrics.length > 1) {
		warnings.push({
			code: 'multiple-vocal-parts',
			message: `${withLyrics.length} parts carry lyrics; using the first (index ${withLyrics[0]}).`,
		});
	}
	return withLyrics[0];
}

/** A score with nothing in it, for a file that cannot be read: the result carries the error beside it. */
export function emptyScore(source: ParsedScore['source']): ParsedScore {
	return {
		source,
		vocalPart: { partId: '', partName: '' },
		measures: [],
		keySignatures: [],
		clefs: [],
		timeSignatures: [],
		tempoMarkings: [],
		tempoWords: [],
		metricModulations: [],
		vocalLine: [],
	};
}

/** A fresh id for a syllable. */
export function syllableId(): string {
	try {
		if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
			return crypto.randomUUID();
		}
	} catch {
		// fall through to the fallback
	}
	return `syl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Writes every verse a note sings onto its primary syllable, in verse order; a note with one verse carries no list. */
export function keepVerses(primary: SyllableInfo, verseData: ReadonlyMap<number, { text: string; type: SyllableInfo['type'] }>): void {
	if (verseData.size < 2) return;
	const sorted = [...verseData.entries()].sort((a, b) => a[0] - b[0]);
	primary.versesInfo = sorted.map(([verseNumber, d]) => ({ verseNumber, text: d.text, type: d.type }));
	primary.verses = sorted.map(([, d]) => d.text);
}

/**
 * Duration accounting: a bar whose content does not fill its time signature is
 * the anacrusis (the first bar, short: flagged a pickup) or a source
 * inconsistency worth a warning.
 */
export function accountForLength(measure: Measure, mi: number, content: Fraction, partId: string, warnings: ParseWarning[]): void {
	const expected = measure.expectedDuration;
	const cmp = fracCompare(content, expected);
	if (cmp === 0 || content.numerator <= 0) return;
	if (mi === 0 && cmp < 0) {
		measure.isPickup = true;
		return;
	}
	warnings.push({
		code: 'measure-duration-mismatch',
		message: `Measure ${mi} content lasts ${content.numerator}/${content.denominator} whole notes against an expected ${expected.numerator}/${expected.denominator}.`,
		location: { measureIndex: mi, partId },
	});
}

/**
 * The wordContext pass: for each verse, buffer contiguous start/middle
 * syllables until the word's end syllable arrives, then assign the
 * concatenation to every syllable in the word. `whole` syllables are
 * their own word. A `start` arriving while a word is open flushes the
 * open word first (malformed source; the flush keeps every syllable
 * carrying the best available context rather than dropping any).
 */
export function assignWordContexts(vocalLine: VocalLineEvent[], warnings: ParseWarning[]): void {
	const open = new Map<number, SyllableInfo[]>();

	const flush = (verse: number, malformed: boolean): void => {
		const buffer = open.get(verse);
		if (!buffer || buffer.length === 0) return;
		const word = buffer.map((s) => s.text).join('');
		for (const s of buffer) s.wordContext = word;
		open.delete(verse);
		if (malformed) {
			warnings.push({
				code: 'unrecognised-element',
				message: `A lyric word in verse ${verse} was interrupted before its end syllable; context assigned from the partial word.`,
			});
		}
	};

	for (const event of vocalLine) {
		const s = event.syllable;
		if (!s) continue;
		switch (s.type) {
			case 'whole':
				flush(s.verseNumber, true);
				s.wordContext = s.text;
				break;
			case 'start':
				flush(s.verseNumber, true);
				open.set(s.verseNumber, [s]);
				break;
			case 'middle':
			case 'end': {
				const buffer = open.get(s.verseNumber);
				if (buffer) {
					buffer.push(s);
				} else {
					open.set(s.verseNumber, [s]);
				}
				if (s.type === 'end') flush(s.verseNumber, false);
				break;
			}
		}
	}
	for (const verse of [...open.keys()]) flush(verse, true);
}
