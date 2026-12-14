/**
 * Lane 156: a word with a letter not read (Grayson 2012, pp. 233, 242-246; `consonant-deletion.ts` in @ilya/phonology) keeps its
 * sounds under each of the singer's divisions: the engine's (switch off), open syllables (switch on, the default, Grayson p. 207),
 * and every manual cut the Inspector allows. Open syllables give Grayson's own printing: поздно /ˈpo znʌ/, поздний /ˈpo zʲɲij/
 * (p. 243), русский /ˈru sʲkʲij/ (p. 233). A manual cut slices the display log one entry per letter; before lane 156 the
 * стн and здн words logged one entry for three letters, and a cut after the д put the vowel in the wrong syllable (позд|но read
 * /ˈpoznʌ/ and an empty second syllable). WHEN IT FAILS: a division changes a sound, or a syllable holds no vowel or two.
 */
import { describe, expect, it } from 'vitest';
import { GraysonEngine } from '@ilya/phonology';
import { buildDisplayLog } from '@ilya/blurb';
import { applySyllableOverride, openSyllabify, rebuildIpaFromSyllables } from './syllable-utils';

const IPA_VOWEL = /[aɑɛeiɪoɔuʊɨʌə]/g;
const CY_VOWEL = /[аеёиоуыэюя]/;
const flat = (s: string) => s.replace(/[ˈ\s]/g, '');

function divisions(word: string, stress: number) {
	const r = GraysonEngine.transcribe(word, stress);
	const charIpas = buildDisplayLog(r.transcriptionLog).map((e) => e.ipa ?? '');
	const letters = [...word];
	const vowels = letters.map((c, i) => (CY_VOWEL.test(c) ? i : -1)).filter((i) => i >= 0);
	const gaps = vowels.slice(0, -1).map((v, k) => Array.from({ length: vowels[k + 1] - v }, (_, j) => v + j));
	const cuts = gaps.reduce<number[][]>((acc, g) => acc.flatMap((a) => g.map((b) => [...a, b])), [[]]);
	return {
		engine: rebuildIpaFromSyllables(r.syllables),
		open: rebuildIpaFromSyllables(openSyllabify(r.syllables)),
		letters: letters.length,
		logEntries: charIpas.length,
		manual: cuts.map((boundaries) => rebuildIpaFromSyllables(applySyllableOverride(r.syllables, charIpas, { boundaries }))),
	};
}

describe('letters not read, under each division', () => {
	it.each([
		['поздно', 0, 'ˈpoz nʌ', 'ˈpo znʌ'],
		['поздний', 0, 'ˈpozʲ ɲij', 'ˈpo zʲɲij'],
		['русский', 0, 'ˈrusʲ kʲij', 'ˈru sʲkʲij'],
		['сердце', 0, 'ˈsʲɛr tsɨ', 'ˈsʲɛ rtsɨ'],
		['страстный', 0, 'ˈstrɑs nɨj', 'ˈstrɑ snɨj'],
		['чувство', 0, 'ˈtʃʲust vʌ', 'ˈtʃʲu stvʌ'],
		['праздник', 0, 'ˈprɑzʲ ɲik', 'ˈprɑ zʲɲik'],
	] as const)('%s', (word, stress, engine, open) => {
		const d = divisions(word, stress);
		expect(d.engine).toBe(engine);
		expect(d.open).toBe(open);
		expect(d.logEntries).toBe(d.letters);
		for (const shown of d.manual) {
			expect(flat(shown)).toBe(flat(engine));
			for (const syllable of shown.split(' ')) expect(syllable.match(IPA_VOWEL)?.length).toBe(1);
		}
	});
});
