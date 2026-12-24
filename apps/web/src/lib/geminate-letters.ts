/**
 * LONG CONSONANTS, LETTER BY LETTER: what the Inspector's consonant chips carry, and where the page divides a long consonant by
 * default (lane 161).
 *
 * Dann's rulings, 2026-12-16 (project chat, UTC):
 *  - 04:07 the page keeps both halves of a long consonant in the later syllable by default: ванна [ˈvɑ nnɑ], отдать [ɑ ˈddɑtʲ],
 *    as Grayson prints them (отдать /ɑ ˈdːɑtʲ/, p. 227; аббат /ɑ ˈbːɑt/, p. 228). The Cyrillic division is unchanged.
 *  - 04:08 the drag-and-drop consonants follow the geminate toggle.
 *  - 04:10 each letter carries one half and drags on its own in BOTH notations; a pair split across a boundary prints as two
 *    symbols, "because a length mark can't straddle a boundary" (`@ilya/phonology` geminate-notation.ts).
 *  - 04:11 dragging the half back restores the length mark: the notation is worked out from where the halves sit, never stored.
 *
 * The engine's log does not always give each letter its own sound: бесшумно logs ⟨с⟩ silent and ⟨ш⟩ [ʃː], младший logs ⟨дш⟩
 * [tʃː] as one entry, and a soft sign is logged inside -ться's ⟨тьс⟩ and again on its own. `lettersOf` lines the log up with the
 * word's letters and gives each half of a long consonant to its own letter (с [ʃ], ш [ʃ]; д [tʃ], ш [ʃ]; т [t], ц [ts]). Its
 * output is display only: the engine's log, syllables, and IPA are untouched, so MELODY and INSIGHTS read what they read before.
 *
 * MELODY follows (Dann, 04:33 UTC: "a single document underneath that exhibits the same information from different POVs"):
 * the default sits in `reslicedSyllables`, the one rule the page and the score's notes share (N.159), so ванна's second note
 * carries [nnɑ] or [nːɑ]. The Cyrillic under the notes is the score's own and does not move.
 *
 * WHEN IT FAILS: a chip shows [ʃː] with the toggle on doubled, or the paper shows [ˈvɑn nɑ] for ванна with no drag, or dragging
 * one half of бесшумно changes nothing. `geminate-letters.test.ts` pins these.
 */
import { isModernVowelLetter } from '@ilya/dictionary';
import { isLongPair, renderGeminates, splitLong, type GeminateNotation } from '@ilya/phonology';
import type { SyllableData } from '@ilya/phonology';

export interface Letter {
	char: string;
	/** This letter's share of the sound; each half of a long consonant in its doubled form. */
	ipa: string;
	/** The engine log entry this letter came from. */
	logIndex: number;
	/** The other half's letter index, where this letter is half of a long consonant. */
	pairWith?: number;
}

interface LoggedWord {
	cleanWord?: string;
	displayLog: ReadonlyArray<{ char: string; ipa?: string }>;
}

const SIGN = /^[ьъ]$/i;

/** The word's letters, each with its share of the IPA; null where the log does not line up with the letters (numbers, symbols). */
export function lettersOf(word: LoggedWord): Letter[] | null {
	if (!word.cleanWord || !word.displayLog?.length) return null;
	const text = Array.from(word.cleanWord.toLowerCase());
	const out: Letter[] = [];
	for (let li = 0; li < word.displayLog.length; li++) {
		const chars = Array.from((word.displayLog[li].char ?? '').toLowerCase());
		if (chars.length === 0) continue;
		if (chars.join('') !== text.slice(out.length, out.length + chars.length).join('')) {
			if (chars.length === 1 && SIGN.test(chars[0])) continue; // -ться logs its ь twice
			return null;
		}
		const ipa = word.displayLog[li].ipa ?? '';
		const halves = chars.length > 1 ? splitLong(ipa) : null;
		const first = out.length;
		chars.forEach((char, k) => {
			const last = k === chars.length - 1;
			if (halves) out.push({ char, ipa: k === 0 ? halves[0] : last ? halves[1] : '', logIndex: li, ...(k === 0 ? { pairWith: first + chars.length - 1 } : last ? { pairWith: first } : {}) });
			else out.push({ char, ipa: k === 0 ? ipa : '', logIndex: li }); // ль: the sign is silent and drags with its host
		});
	}
	if (out.length !== text.length) return null;
	for (let i = 0; i + 1 < out.length; i++) {
		const [a, b] = [out[i], out[i + 1]];
		if (a.pairWith !== undefined || b.pairWith !== undefined || a.logIndex === b.logIndex) continue;
		const halves = a.ipa === '' && !SIGN.test(a.char) && !isModernVowelLetter(a.char) ? splitLong(b.ipa) : null;
		if (halves) [a.ipa, b.ipa] = halves; // бесшумно: ⟨с⟩ silent, ⟨ш⟩ [ʃː]
		if (halves || isLongPair(a.ipa, b.ipa)) [a.pairWith, b.pairWith] = [i + 1, i];
	}
	return out;
}

/** What a letter's chip shows: an unsplit pair writes its length mark once, on the second letter; everything else its own share. */
export function chipIpa(letters: readonly Letter[], i: number, notation: GeminateNotation, sameSyllable: (a: number, b: number) => boolean): string {
	const l = letters[i];
	if (notation === 'mark' && l.pairWith !== undefined && sameSyllable(i, l.pairWith)) {
		return l.pairWith > i ? '' : renderGeminates(letters[l.pairWith].ipa + l.ipa, 'mark');
	}
	return renderGeminates(l.ipa, notation);
}

/**
 * The page's default division: a long consonant the engine split across two syllables (ван|на) moves whole into the later one
 * (ва|нна). A boundary the singer typed stays (row 106). Returns undefined where nothing moves.
 */
export function geminateOnset(syllables: readonly SyllableData[], letters: readonly Letter[] | null, typedBreaks?: readonly number[]): SyllableData[] | undefined {
	if (!letters || syllables.length <= 1) return undefined;
	const typed = new Set(typedBreaks ?? []);
	const out = syllables.map((s) => ({ ...s }));
	let edge = 0, moved = false;
	for (let i = 0; i + 1 < out.length; i++) {
		edge += Array.from(syllables[i].cyrillic ?? '').length;
		const last = letters[edge - 1];
		if (typed.has(edge) || last?.pairWith !== edge) continue;
		// The letter always moves; its sound moves with it where the engine left it behind (ван|на), and is already there where
		// a cluster's IPA went to the later syllable (бес|шум [bʲɪ ˈʃːum], млад|ший [ˈmɫɑ tʃːɨj])
		const cy = Array.from(out[i].cyrillic ?? '');
		const ipaMoves = !!last.ipa && !!out[i].ipa?.endsWith(last.ipa);
		out[i] = { ...out[i], cyrillic: cy.slice(0, -1).join(''), ipa: ipaMoves ? out[i].ipa.slice(0, -last.ipa.length) : out[i].ipa };
		out[i + 1] = { ...out[i + 1], cyrillic: cy[cy.length - 1] + (out[i + 1].cyrillic ?? ''), ipa: (ipaMoves ? last.ipa : '') + (out[i + 1].ipa ?? '') };
		moved = true;
	}
	return moved ? out : undefined;
}

/** Each letter's share of the IPA, for a division the singer dragged (`applySyllableOverride`); the log's own entries where the
 *  letters do not line up. */
export function letterIpas(word: LoggedWord): string[] {
	return lettersOf(word)?.map((l) => l.ipa) ?? word.displayLog.map((e) => e.ipa ?? '');
}

/** One Inspector chip per letter: its log entry, its index in the word (what a syllable division and a ё toggle count), and what
 *  it shows. Falls back to one chip per log entry where the letters do not line up. */
export function ribbonCells<E extends { char: string; ipa?: string }>(
	word: { cleanWord?: string; displayLog: readonly E[] },
	notation: GeminateNotation,
	syllables: readonly SyllableData[] | undefined,
): Array<{ entry: E; logIndex: number; charIndex: number; ipa: string }> {
	const letters = lettersOf(word);
	if (!letters) return word.displayLog.map((entry, i) => ({ entry, logIndex: i, charIndex: i, ipa: entry.ipa ?? '' }));
	const sylOf: number[] = [];
	(syllables ?? []).forEach((s, si) => Array.from(s.cyrillic ?? '').forEach(() => sylOf.push(si)));
	const same = (a: number, b: number) => sylOf[a] === sylOf[b];
	const chars = Array.from(word.cleanWord ?? '');
	return letters.map((l, i) => ({ entry: { ...word.displayLog[l.logIndex], char: chars[i] }, logIndex: l.logIndex, charIndex: i, ipa: chipIpa(letters, i, notation, same) }));
}
