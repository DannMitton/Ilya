/**
 * A SOUND THE SINGER CHANGED. Prototype for the IPA keyboard (design thread, 2026-12-24). Not ruled, not shipped.
 *
 * The engine still writes the transcription. A singer's sound belongs to one LETTER of one word and is laid over the engine's
 * reading after the engine and the cross-word pass have finished, and before syllables are joined, clitics merged, and vowels
 * reconstituted. So TEXT, MELODY, and INSIGHTS read the same changed word, and nothing else in the line moves.
 *
 * `features.byHand` keeps the engine's own sound, so the word card can show it and offer it back.
 */
import type { SyllableData } from '@ilya/phonology';

/** Keyed "line-word-char": the first letter of the log entry the sound belongs to. */
export type SoundEdits = ReadonlyMap<string, string>;

interface EditableWord {
	lineIdx: number;
	wordIdx: number;
	cleanWord: string;
	syllables: SyllableData[];
	transcriptionLog: any[];
}

const SIGN = /^[ьъ]$/i;

/** Where each log entry starts in the word, or null where the log and the letters do not line up. */
export function entryStarts(cleanWord: string, log: ReadonlyArray<{ char: string }>): (number | null)[] | null {
	const text = Array.from(cleanWord.toLowerCase());
	const out: (number | null)[] = [];
	let at = 0;
	for (const e of log) {
		const chars = Array.from((e.char ?? '').toLowerCase());
		if (chars.join('') !== text.slice(at, at + chars.length).join('')) {
			if (chars.length === 1 && SIGN.test(chars[0])) { out.push(null); continue; } // -ться logs its ь twice
			return null;
		}
		out.push(at);
		at += chars.length;
	}
	return at === text.length ? out : null;
}

/** Lay the singer's sounds over one word, in place. */
export function applySoundEdits(tw: EditableWord, edits: SoundEdits | undefined): void {
	if (!edits?.size || !tw.syllables?.length) return;
	const prefix = `${tw.lineIdx}-${tw.wordIdx}-`;
	if (![...edits.keys()].some((k) => k.startsWith(prefix))) return;
	const starts = entryStarts(tw.cleanWord, tw.transcriptionLog);
	if (!starts) return;
	// The letters' sounds and the syllables' must be the same length, or there is no telling which characters to replace. They can
	// differ in a character: the line prints a final [ɣ] before a voiced consonant where the letter's own entry still says [x].
	const line = tw.syllables.map((s) => s.ipa).join('');
	const vowelless = tw.syllables.length === 1 && line === '' && tw.transcriptionLog.length === 1; // в, к, с: `finishLine` writes these
	if (!vowelless && tw.transcriptionLog.map((e) => e.ipa ?? '').join('').length !== line.length) return;
	const letterSyllable: number[] = [];
	tw.syllables.forEach((s, si) => Array.from(s.cyrillic ?? '').forEach(() => letterSyllable.push(si)));
	const next = tw.syllables.map((): string => '');
	const edges: number[] = [];
	let sum = 0;
	for (const s of tw.syllables) edges.push((sum += s.ipa.length));
	let pos = 0;
	tw.transcriptionLog.forEach((e, i) => {
		const was: string = e.ipa ?? '';
		const start = starts[i];
		const to = start === null ? undefined : edits.get(prefix + start);
		const syl = was ? edges.findIndex((edge) => pos < edge) : letterSyllable[start ?? 0] ?? 0;
		if (to === undefined || to === was) {
			// A long consonant can straddle two syllables: copy it character by character
			for (let k = 0; k < was.length; k++) { if (!vowelless) next[edges.findIndex((edge) => pos + k < edge)] += line[pos + k]; }
		} else {
			next[Math.max(0, syl)] += to;
			e.ipa = to;
			e.features = { ...(e.features ?? {}), byHand: was };
		}
		pos += was.length;
	});
	tw.syllables.forEach((s, i) => { s.ipa = next[i]; });
}
