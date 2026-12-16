/**
 * Lane 161, through the app (processText, the real dictionary, shownIpa), both positions of the geminate toggle.
 *
 * 1. С, З, ИЗ, БЕЗ before Ш or Ж merge into one long consonant (Grayson 2012, pp. 235-236; бесшумно /bʲɪ ˈʃːum nʌ/,
 *    сжигать /ʒːɨ ˈgɑtʲ/, p. 236, read from the page image). Before lane 161 the host word's syllables slipped:
 *    с шумом printed [ˈʃu umʌm], из жизни [i ˈʒɨzʲ ʲɲi] (audit/geminate-toggle_r1_2026-12-16, Checked).
 * 2. The toggle is global (Dann, 2026-12-03 and 2026-12-16): doubled by default, a length mark when on, for EVERY long consonant.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';
import { shownIpa, displayedWords, adjacentCliticReconFlags } from '$lib/components/Paper/shown-ipa';

beforeAll(() => loadRealDictionary());

const prefs = (geminate: boolean) => ({ reducedVowel: false, shcha: geminate, palatalNasal: false, geminate, reconstitution: false }) as any;
/** The words the page shows for `text`, joined by a space; a vowelless clitic shows as its arrow. */
function shown(text: string, geminate: boolean): string {
	const words = displayedWords(processText(text, { language: 'en' })[0].words);
	const flags = adjacentCliticReconFlags(words, prefs(geminate), undefined);
	return words.map((w, i) => shownIpa(w, prefs(geminate), false, flags[i])).join(' ');
}

describe('с, з, из, без + ш, ж: one long consonant, the host word intact', () => {
	const CASES: Array<[string, string, string]> = [
		['с шумом', '→ ˈʃʃu mʌm', '→ ˈʃːu mʌm'],
		['без шума', '→ bʲɪ ˈʃʃu mɑ', '→ bʲɪ ˈʃːu mɑ'],
		['из шубы', '→ i ˈʃʃu bɨ', '→ i ˈʃːu bɨ'],
		['с жаром', '→ ˈʒʒɑ rʌm', '→ ˈʒːɑ rʌm'],
		['из жизни', '→ i ˈʒʒɨzʲ ɲi', '→ i ˈʒːɨzʲ ɲi'],
		['с жизнью', '→ ˈʒʒɨzʲ ɲju', '→ ˈʒːɨzʲ ɲju'],
		['без жалости', '→ bʲɪ ˈʒʒɑ ɫʌsʲ tʲi', '→ bʲɪ ˈʒːɑ ɫʌsʲ tʲi'],
		['голос шепчет', 'ˈɡo ɫʌ ˈʃʃɛp tʃʲɪt', 'ˈɡo ɫʌ ˈʃːɛp tʃʲɪt'],
		['нос жжёт', 'ˈno ˈʒʒot', 'ˈno ˈʒːot'],
	];
	for (const [text, doubled, mark] of CASES) {
		it(text, () => {
			expect(shown(text, false)).toBe(doubled);
			expect(shown(text, true)).toBe(mark);
		});
	}
});

describe('the toggle reaches every long consonant', () => {
	const CASES: Array<[string, string, string]> = [
		['ванна', 'ˈvɑn nɑ', 'ˈvɑ nːɑ'],
		['отдать', 'ɑd ˈdɑtʲ', 'ɑ ˈdːɑtʲ'],
		['класс', 'ˈkɫɑss', 'ˈkɫɑsː'],
		['с сыном', '→ ˈssɨ nʌm', '→ ˈsːɨ nʌm'],
		['бесшумно', 'bʲɪ ˈʃʃum nʌ', 'bʲɪ ˈʃːum nʌ'],
		['сжигать', 'ʒʒɨ ˈɡɑtʲ', 'ʒːɨ ˈɡɑtʲ'],
		['младший', 'ˈmɫɑ tʃʃɨj', 'ˈmɫɑ tʃːɨj'],
		['поджёг', 'pɑ ˈdʒʒok', 'pɑ ˈdʒːok'],
		['отца', 'ɑ ˈttsɑ', 'ɑ ˈtːsɑ'],
		['вотчина', 'ˈvotʲ tʃʲi nʌ', 'ˈvo tʲːʃʲi nʌ'],
		['от тебя', '→ ɑt tʲi ˈbʲɑ', '→ ɑt tʲi ˈbʲɑ'],
	];
	for (const [text, doubled, mark] of CASES) {
		it(text, () => {
			expect(shown(text, false)).toBe(doubled);
			expect(shown(text, true)).toBe(mark);
		});
	}
});
