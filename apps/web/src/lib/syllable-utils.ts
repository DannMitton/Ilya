/**
 * Open syllabification utilities for Ilya.
 *
 * Pure functions for re-slicing syllable data (moving inter-vocalic
 * consonants rightward to maximize open syllables) and recomputing
 * IPA display strings. These are display-time transforms that do
 * not re-run the pipeline.
 *
 * Scholarly context: open syllabification for singing is a vocal
 * pedagogy convention (Vaccai, LaBouff, Grayson Appendices B-C),
 * not a phonological rule. No phonotactic validation is applied.
 */

import { geminateOnset, letterIpas, lettersOf } from './geminate-letters';
import { seatPrefixes } from './prefix-seat';
import type { SyllableData } from '@ilya/phonology';
import type { LineData, WordStackData, SyllableOverride } from './types';
import { isModernVowelLetter, VOWEL_LETTER as VOWEL } from '@ilya/dictionary';
import { isIpaVowel } from '@ilya/phonology';
import { applyReconstitution } from './reconstitution';
import { SYNTACTIC_BREAK } from './syntactic-break';

function lastVowelIndex(chars: string | undefined, isVowel: (ch: string) => boolean): number {
	if (!chars) return -1;
	for (let i = chars.length - 1; i >= 0; i--) {
		if (isVowel(chars[i])) return i;
	}
	return -1;
}

// ── Core re-slicing ─────────────────────────────────────────────

/**
 * Re-slice syllable data to maximize open syllables. All inter-vocalic
 * consonants migrate rightward to the following syllable's onset.
 *
 * Word-final consonants stay with their syllable (no rightward migration
 * at word end). Stress assignment is preserved: the same syllable ordinal
 * stays stressed.
 *
 * Returns a new array; does not mutate the original.
 */
export function openSyllabify(syllables: SyllableData[], typedBreaks?: readonly number[]): SyllableData[] {
	if (!syllables || syllables.length <= 1) return syllables;

	// Row 106: a boundary the singer typed (a letter offset, as `WordStackData.typedBreaks`
	// holds it) is left where it is; only the boundaries Ilya supplied open.
	const typed = new Set(typedBreaks ?? []);
	let offset = 0;

	// Deep copy to avoid mutating engine data
	const result: SyllableData[] = syllables.map(s => ({ ...s }));

	for (let i = 0; i < result.length - 1; i++) {
		const left = result[i];
		const right = result[i + 1];
		offset += syllables[i]?.cyrillic?.length ?? 0;
		if (typed.has(offset)) continue;

		if (!left || !right || !left.cyrillic || !right.cyrillic) continue;

		// Find the last Cyrillic vowel in the left syllable
		const cyVowelPos = lastVowelIndex(left.cyrillic, isModernVowelLetter);
		if (cyVowelPos < 0) continue;              // No vowel (shouldn't happen)
		if (cyVowelPos === left.cyrillic.length - 1) continue; // Already ends with vowel

		// Cyrillic: move everything after the last vowel, except a ⟨й⟩ right after it while a consonant still follows:
		// Grayson's open syllable ends "in a vowel or /j/" (2012, p. 207), so здравствуйте divides здра|ствуй|те.
		// A ⟨й⟩ with only a vowel after it still moves on, as the next syllable's onset.
		const nextIsVowel = isModernVowelLetter(right.cyrillic[0]);
		const keepsJ = left.cyrillic[cyVowelPos + 1] === 'й' && (cyVowelPos + 2 < left.cyrillic.length || !nextIsVowel);
		const cyCut = cyVowelPos + 1 + (keepsJ ? 1 : 0);
		if (cyCut === left.cyrillic.length) continue; // only the ⟨й⟩ followed the vowel: nothing moves
		const cyTail = left.cyrillic.slice(cyCut);
		left.cyrillic = left.cyrillic.slice(0, cyCut);
		right.cyrillic = cyTail + right.cyrillic;

		// IPA: find the corresponding split point (after the last IPA vowel, and its /j/ where the ⟨й⟩ stayed)
		if (left.ipa) {
			const ipaVowelPos = lastVowelIndex(left.ipa, isIpaVowel);
			if (ipaVowelPos >= 0) {
				const ipaCut = ipaVowelPos + 1 + (keepsJ && left.ipa[ipaVowelPos + 1] === 'j' ? 1 : 0);
				const ipaTail = left.ipa.slice(ipaCut);
				left.ipa = left.ipa.slice(0, ipaCut);
				right.ipa = ipaTail + (right.ipa ?? '');
			}
		}
	}

	return result;
}

// ── Boundary extraction and override application ────────────────

/**
 * Extract syllable boundary indices from syllable data.
 *
 * Returns an array where boundaries[i] = the 0-based character index
 * of the last character in syllable i. For K syllables, the array
 * has K-1 entries.
 *
 * Example: [{cyrillic:"мос"}, {cyrillic:"ква"}] → [2]
 *   (characters 0-2 in syllable 0, characters 3-5 in syllable 1)
 *
 * Example: [{cyrillic:"мо"}, {cyrillic:"ск"}, {cyrillic:"ва"}] → [1, 3]
 */
export function computeBoundaries(syllables: SyllableData[]): number[] {
	if (!syllables || syllables.length <= 1) return [];
	const boundaries: number[] = [];
	let charIdx = -1;
	for (let i = 0; i < syllables.length - 1; i++) {
		charIdx += syllables[i]?.cyrillic?.length ?? 0;
		boundaries.push(charIdx);
	}
	return boundaries;
}

/**
 * Re-slice syllable data according to custom boundary positions.
 *
 * boundaries[i] = the 0-based character index of the last character
 * in syllable i. charIpas[j] = the IPA string produced by character j
 * (extracted from displayLog entries).
 *
 * Stress is preserved: the new syllable containing the originally
 * stressed vowel receives isStressed = true.
 *
 * Returns a new array; does not mutate the original.
 */
export function applySyllableOverride(
	syllables: SyllableData[],
	charIpas: string[],
	override: SyllableOverride
): SyllableData[] {
	if (!syllables || syllables.length === 0) return syllables;
	const { boundaries } = override;
	if (!boundaries || boundaries.length === 0) return syllables;

	// Concatenate all Cyrillic
	const allCy = syllables.map(s => s.cyrillic ?? '').join('');
	const totalChars = allCy.length;

	if (totalChars === 0) return syllables;

	// Find the absolute character index of the stressed vowel
	let stressedCharIdx = -1;
	let charOffset = 0;
	for (const syl of syllables) {
		if (syl.isStressed && syl.cyrillic) {
			for (let ci = 0; ci < syl.cyrillic.length; ci++) {
				if (isModernVowelLetter(syl.cyrillic[ci])) {
					stressedCharIdx = charOffset + ci;
					break;
				}
			}
			if (stressedCharIdx >= 0) break;
		}
		charOffset += syl.cyrillic?.length ?? 0;
	}

	// Build new syllables from boundaries
	const numSyllables = boundaries.length + 1;
	const result: SyllableData[] = [];
	let startIdx = 0;

	for (let si = 0; si < numSyllables; si++) {
		const endIdx = si < boundaries.length ? boundaries[si] + 1 : totalChars;

		const cy = allCy.slice(startIdx, endIdx);
		const ipa = charIpas.slice(startIdx, endIdx).join('');
		const isStressed = stressedCharIdx >= 0
			&& stressedCharIdx >= startIdx
			&& stressedCharIdx < endIdx;

		result.push({ cyrillic: cy, ipa, isStressed });
		startIdx = endIdx;
	}

	return result;
}

// ── IPA rebuilding ──────────────────────────────────────────────

/**
 * Rebuild an IPA display string from syllable data, with stress markers
 * and inter-syllabic spaces.
 */
export function rebuildIpaFromSyllables(syllables: SyllableData[]): string {
	if (!syllables || syllables.length === 0) return '';
	return syllables
		.map(s => (s.isStressed ? 'ˈ' + (s.ipa ?? '') : (s.ipa ?? '')))
		.join(' ');
}

// ── Syllable index remapping (for Ribbon re-grouping) ───────────

/**
 * Build a character-index to syllable-index map from syllable data.
 * Returns a Map where key = character index (0-based position in
 * the concatenated cyrillic fields, which matches cleanWord character indices),
 * value = syllable index in the provided syllables array.
 */
export function buildCharToSyllableMap(syllables: SyllableData[]): Map<number, number> {
	const map = new Map<number, number>();
	if (!syllables) return map;
	let charIdx = 0;
	for (let si = 0; si < syllables.length; si++) {
		const len = syllables[si]?.cyrillic?.length ?? 0;
		for (let ci = 0; ci < len; ci++) {
			map.set(charIdx, si);
			charIdx++;
		}
	}
	return map;
}

// ── Line-level IPA display transform ────────────────────────────

/**
 * Apply syllable transforms to all lines, returning new LineData[]
 * with updated ipaDisplay on each non-clitic word. Clitic words keep
 * their directional arrows. Host words get clitic material re-merged
 * onto the re-sliced IPA.
 *
 * When globalOpenSyllabification is true (default), all non-overridden
 * words receive global open syllabification. When false, only words
 * with per-word overrides are transformed.
 *
 * When syllableOverrides is provided, per-word overrides take precedence
 * over the global open syllabification for the affected words.
 *
 * Does not mutate the input. Does not re-run the pipeline.
 */
export function applyOpenSyllabificationToLines(
	lines: LineData[],
	syllableOverrides?: Map<string, SyllableOverride>,
	globalOpenSyllabification: boolean = true
): LineData[] {
	if (!lines || lines.length === 0) return lines;
	return lines.map(line => {
		if (!line.words || line.words.length === 0) return line;
		return {
			...line,
			words: applyOpenSyllabificationToLineWords(line.words, syllableOverrides, globalOpenSyllabification),
		};
	});
}

/**
 * A word's syllables as the singer's division switches cut them, or
 * `undefined` where they leave the engine's division alone.
 *
 * N.159: THE ONE RULE FOR WHICH WORD IS RE-CUT AND HOW. Transcription's
 * display transform below and the score's drawing step (`drawPairings`,
 * `score/pairings.ts`) both call it, so the two pages cannot disagree about
 * a word's division. A per-word override outranks the global switch; a
 * clitic and a word of one syllable are never re-cut.
 *
 * Does not mutate the word.
 */
/**
 * ONE VOWEL PER NOTE (`CONTRACT.md` §0.1), on a stored division. A recut is used only where it moves no vowel: the same
 * number of syllables as the engine's, and in each place the same count of vowel letters (`VOWEL`, «й» a consonant).
 * A boundary list can come from storage or a binder, not only from the Inspector's drag, so it is not trusted.
 */
export function keepsEveryVowel(engine: readonly SyllableData[], recut: readonly SyllableData[]): boolean {
	if (recut.length !== engine.length) return false;
	return engine.every((s, i) => vowelLetters(s.cyrillic ?? '') === vowelLetters(recut[i].cyrillic ?? ''));
}

const vowelLetters = (text: string): number => Array.from(text).filter((c) => VOWEL.test(c)).length;

/**
 * The same refusal on the letters alone, for a stored row read before any transcription: the boundaries must be whole,
 * strictly rising, inside the word, and cut it into pieces of exactly one vowel letter each (what an engine syllable of a
 * word of this many vowels holds).
 */
export function boundariesKeepOneVowel(word: string, boundaries: readonly number[]): boolean {
	const letters = Array.from(word);
	const vowels = letters.filter((c) => VOWEL.test(c)).length;
	if (boundaries.length + 1 !== vowels) return false;
	let start = 0;
	for (const edge of [...boundaries, letters.length - 1]) {
		if (!Number.isInteger(edge) || edge < start || edge > letters.length - 1) return false;
		if (vowelLetters(letters.slice(start, edge + 1).join('')) !== 1) return false;
		start = edge + 1;
	}
	return true;
}

export function reslicedSyllables(
	word: WordStackData,
	syllableOverrides?: ReadonlyMap<string, SyllableOverride>,
	globalOpenSyllabification: boolean = true
): SyllableData[] | undefined {
	// Skip clitics (they show arrows, no syllable re-spacing needed)
	if (word.isProclitic || word.isEnclitic) return undefined;

	// Skip words with no syllable data or single syllable
	if (!word.syllables || word.syllables.length <= 1) return undefined;

	// Check for per-word override
	const overrideKey = `${word.lineIndex}-${word.wordIndex}`;
	const override = syllableOverrides?.get(overrideKey);

	if (override) {
		// Per-word override: use custom boundaries with displayLog IPA, but only where the recut moves no vowel
		// (CONTRACT §0.1, one vowel per note). A division read from storage or a binder may be anything.
		const charIpas = letterIpas(word);
		const recut = applySyllableOverride(word.syllables, charIpas, override);
		if (keepsEveryVowel(word.syllables, recut)) return recut;
		// Ignored: fall through to the global rule, as a word with no override would.
	}
	// `undefined` where nothing moves keeps the engine's division
	return pageDivision(word, globalOpenSyllabification);
}

/**
 * The page's division of a word the singer has not dragged, on the page, in the word card, and on MELODY's notes alike (Dann,
 * 2026-12-16: one document seen from two sides). "Open syllables" sends consonants on; the default keeps a long consonant whole
 * in the later syllable (lane 161). In both, a prefix that Grayson prints whole keeps its consonant (prefix-seat.ts).
 * `undefined` where the engine's division stands.
 */
export function pageDivision(word: WordStackData, open: boolean): SyllableData[] | undefined {
	if (!word.syllables || word.syllables.length <= 1) return undefined;
	const letters = lettersOf(word);
	const cut = open ? openSyllabify(word.syllables, word.typedBreaks) : geminateOnset(word.syllables, letters, word.typedBreaks);
	return seatPrefixes(cut ?? word.syllables, letters, word.typedBreaks) ?? cut;
}

function applyOpenSyllabificationToLineWords(
	words: WordStackData[],
	syllableOverrides?: Map<string, SyllableOverride>,
	globalOpenSyllabification: boolean = true
): WordStackData[] {
	return words.map((word, idx) => {
		try {
			const resliced = reslicedSyllables(word, syllableOverrides, globalOpenSyllabification);
			if (!resliced) return word;

			let ipa = rebuildIpaFromSyllables(resliced);

			// Rebuild reconstituted IPA from re-sliced syllables.
			// Reconstitution changes vowel values; open syllabification moves
			// consonant boundaries. These transforms are independent, so we
			// apply reconstitution to the re-sliced IPA string. The vowel
			// sequence is unchanged by re-slicing, so positional matching
			// against the transcription log remains correct.
			let ipaRecon = ipa;
			try {
				if (word.result?.transcriptionLog) {
					ipaRecon = applyReconstitution(ipa, word.result.transcriptionLog);
				}
			} catch {
				// Fallback: use the un-reconstituted re-sliced IPA
				ipaRecon = ipa;
			}
			// Row 139: the rebuilt strings come from the syllables, which carry no #.
			if (word.syntacticBreak) {
				ipa += SYNTACTIC_BREAK;
				ipaRecon += SYNTACTIC_BREAK;
			}
			const ipaOwnRecon = ipaRecon;

			// Re-merge clitic material from adjacent words in the line.
			// Both ipaDisplay and ipaReconstituted are merged in parallel
			// so reconstitution composes correctly with open syllabification.
			//
			// Scan leftward for proclitics (closest to host first, then prepend outward).
			for (let j = idx - 1; j >= 0; j--) {
				const p = words[j];
				if (!p || !p.isProclitic) break;
				const cliticIpa = p.ipaContent ?? '';
				const cliticRecon = p.ipaOwnReconstituted ?? cliticIpa;
				if (!cliticIpa) continue;
				if (p.isVowellessClitic) {
					// Vowelless proclitic: tuck into host's stressed syllable
					if (ipa.startsWith('ˈ')) {
						ipa = 'ˈ' + cliticIpa + ipa.slice(1);
					} else {
						ipa = cliticIpa + ipa;
					}
					if (ipaRecon.startsWith('ˈ')) {
						ipaRecon = 'ˈ' + cliticRecon + ipaRecon.slice(1);
					} else {
						ipaRecon = cliticRecon + ipaRecon;
					}
				} else {
					// Vowel-bearing proclitic: separate with space
					ipa = cliticIpa + ' ' + ipa;
					ipaRecon = cliticRecon + ' ' + ipaRecon;
				}
			}

			// Scan rightward for enclitics.
			for (let j = idx + 1; j < words.length; j++) {
				const e = words[j];
				if (!e || !e.isEnclitic) break;
				const cliticIpa = e.ipaContent ?? '';
				const cliticRecon = e.ipaOwnReconstituted ?? cliticIpa;
				if (!cliticIpa) continue;
				if (e.isVowellessClitic) {
					ipa = ipa + cliticIpa;
					ipaRecon = ipaRecon + cliticRecon;
				} else {
					ipa = ipa + ' ' + cliticIpa;
					ipaRecon = ipaRecon + ' ' + cliticRecon;
				}
			}

			return {
				...word,
				ipaDisplay: ipa,
				ipaReconstituted: ipaRecon,
				ipaOwnReconstituted: ipaOwnRecon,
			};
		} catch (err) {
			console.error('[Ilya] openSyllabify error on word:', word.cleanWord, err);
			return word;
		}
	});
}
