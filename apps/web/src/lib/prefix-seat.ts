/**
 * WHERE A PREFIX KEEPS ITS LAST CONSONANT on the page (LEARN against TEXT, 2026-12-25).
 *
 * The engine divides by letters alone, and "Open syllables" sends every consonant on to the next vowel. Both cut inside a prefix
 * that Grayson (2012) prints whole. This file names the seams he prints, and nothing else:
 *
 *  - ⟨ъ⟩: the syllable ends before the [j] that the sign separates. объять /ɑb ˈjatʲ/, подъём /pɑd ˈjom/, объедать /ɑb jɪ ˈdɑtʲ/,
 *    разъярять /rʌz ji ˈrʲatʲ/ (p. 194), объект /ɑb ˈjɛkt/ (p. 117), отъезд /ɑt ˈjɛst/ (p. 201). His объект shows that the sign
 *    decides, not the prefix's origin, so адъютант, конъюнктура, and сверхъестественный follow. A prefix with no vowel of its own
 *    (с, в, вз) stays with its root, as his съесть does: несъеденный, киносъёмка, межсъездовский, невзъерошенный.
 *
 * A DISPLAY SEAT, like `geminateOnset`: the engine's syllables, sounds, and softness are untouched, and so are the score's own
 * hyphens. TEXT, the word card, and MELODY's notes share it through `pageDivision` (syllable-utils.ts). A break the singer typed
 * or dragged wins. Each syllable keeps its one vowel, because a seam is used only between the two vowels it stands between.
 *
 * WHEN IT FAILS: объять prints [ɑ ˈbjatʲ], or a word with no such seam moves. `prefix-seat.test.ts` pins both.
 */
import { isModernVowelLetter } from '@ilya/dictionary';
import type { SyllableData } from '@ilya/phonology';
import type { Letter } from './geminate-letters';

/** The letters after which a syllable ends, given as the index of the next syllable's first letter. */
export function prefixSeams(word: string): number[] {
	const w = word.toLowerCase();
	const seams: number[] = [];
	for (let at = w.indexOf('ъ'); at > 0; at = w.indexOf('ъ', at + 1)) {
		const before = w.slice(0, at);
		// с, в, вз have no vowel to end a syllable on; транс- and дис- do
		if (/(?:^|[^н])с$|в$|вз$/.test(before) && !/(?:транс|дис)$/.test(before)) continue;
		seams.push(at + 1);
	}
	return seams;
}

/** `syllables` with each boundary moved to the seam between its two vowels, or undefined where none moves. */
export function seatPrefixes(syllables: readonly SyllableData[], letters: readonly Letter[] | null, typedBreaks?: readonly number[]): SyllableData[] | undefined {
	if (!letters || syllables.length <= 1) return undefined;
	const seams = prefixSeams(letters.map((l) => l.char).join(''));
	if (seams.length === 0) return undefined;
	const typed = new Set(typedBreaks ?? []);
	const out = syllables.map((s) => ({ ...s }));
	const soundOf = (from: number, to: number) => letters.slice(from, to).map((l) => l.ipa).join('');
	let edge = 0, moved = false;
	for (let i = 0; i + 1 < out.length; i++) {
		const left = out[i], right = out[i + 1];
		edge += Array.from(left.cyrillic).length;
		if (typed.has(edge)) continue;
		const seam = seams.find((s) => s !== edge && !letters.slice(Math.min(s, edge), Math.max(s, edge)).some((l) => isModernVowelLetter(l.char)));
		if (seam === undefined) continue;
		const [cyL, cyR] = [Array.from(left.cyrillic), Array.from(right.cyrillic)];
		if (seam > edge) {
			const sound = soundOf(edge, seam);
			if (!right.ipa.startsWith(sound)) continue; // the sounds do not line up with the letters: leave the engine's division
			out[i] = { ...left, cyrillic: left.cyrillic + cyR.slice(0, seam - edge).join(''), ipa: left.ipa + sound };
			out[i + 1] = { ...right, cyrillic: cyR.slice(seam - edge).join(''), ipa: right.ipa.slice(sound.length) };
		} else {
			const sound = soundOf(seam, edge);
			if (!left.ipa.endsWith(sound)) continue;
			out[i] = { ...left, cyrillic: cyL.slice(0, seam - edge).join(''), ipa: left.ipa.slice(0, left.ipa.length - sound.length) };
			out[i + 1] = { ...right, cyrillic: cyL.slice(seam - edge).join('') + right.cyrillic, ipa: sound + right.ipa };
		}
		edge = seam;
		moved = true;
	}
	return moved ? out : undefined;
}
