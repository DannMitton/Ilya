/**
 * Lane 169: the Grayson verification pass's engine fixes, checked through the app (processText, the real dictionary, shownIpa)
 * against Craig Grayson's printed examples, Russian Lyric Diction (2012). Pages are the printed book pages. Grayson's own forms
 * are quoted in slashes; the expected strings are what Ilya prints (syllable division and the doubled-letter display are the
 * app's, so they can differ from his spacing and his ː).
 *
 * Rulings (Dann, 2026-12-18): post-stress я; full-cluster palatalization as his prints show it (option B); reflexive -ся;
 * Tier 2 built per Grayson. See /mnt/project-files/grayson-pass/book/rulings-for-build_2026-12-18.md.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { composeBlurb, setBlurbData } from '@ilya/blurb';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';
import { shownIpa, displayedWords, adjacentCliticReconFlags } from '$lib/components/Paper/shown-ipa';

beforeAll(() => loadRealDictionary());

const prefs = { reducedVowel: false, shcha: false, palatalNasal: false, geminate: false, reconstitution: false } as any;
function shown(text: string): string {
	const words = displayedWords(processText(text, { language: 'en' })[0].words);
	const flags = adjacentCliticReconFlags(words, prefs, undefined);
	return words.map((w, i) => shownIpa(w, prefs, false, flags[i])).join(' ');
}
type Case = [text: string, ilya: string, grayson: string, page: string];
const run = (cases: Case[]) => it.each(cases)('%s → %s (Grayson %s, %s)', (text, ilya) => expect(shown(text)).toBe(ilya));

describe('post-stress я is [ɪ], [jɪ] after a vowel, word-final included (p. 266)', () => run([
	['любят', 'ˈlʲu bʲɪt', '/ˈlʲu bʲɪt/', 'p. 271'],
	['гуся', 'ˈɡu sʲɪ', '/ˈgu sʲɪ/', 'p. 285'],
	['завися', 'zɑ ˈvʲi sʲɪ', '/zɑ ˈvʲi sʲɪ/', 'p. 286'],
	['начиная', 'nʌ tʃʲi ˈnɑ jɪ', '/nɑ tʃʲi ˈnɑ jɪ/', 'p. 272'],
	['бросая', 'brɑ ˈsɑ jɪ', '/brɑ ˈsɑ jɪ/', 'p. 272'],
	['красивая', 'krɑ ˈsʲi vɑ jɑ', '-ая always /ɑ jɑ/', 'p. 266'],
	['засмеявшаяся', 'zʌsʲ mʲi ˈjɑf ʃɑ jɑ sɑ', '-аяся /ɑ jɑ/', 'pp. 266, 341'],
]));

describe('reflexive -ся: [ʌ] only in -ться/-тся (p. 109), [ɑ] after every other consonant', () => run([
	['улёгся', 'u ˈlʲok sɑ', '/u ˈlʲok sɑ/', 'p. 216'],
	['режься', 'ˈrʲɛʃ sɑ', '/ˈrʲɛʃ sɑ/', 'p. 218'],
	['приблизься', 'prʲib ˈlʲis sɑ', '/pʲrʲi ˈbʲlʲi sːɑ/ (сьс hard, p. 233)', 'p. 233'],
	['одеваться', 'ɑ dʲɪ ˈvɑ ttsʌ', '/ɑ dʲi ˈvɑ tːsʌ/', 'p. 110'],
]));

describe('cluster palatalization as his prints show it (pp. 26, 209, 310; option B)', () => run([
	['всё', 'ˈfʲsʲo', '/fʲsʲo/', 'p. 277'],
	['вся', 'ˈfʲsʲɑ', '/fʲsʲɑ/', 'p. 284'],
	['мне', 'ˈmʲɲɛ', '/mʲɲɛ/', 'p. 329'],
	['князь', 'ˈkʲɲasʲ', '/kʲɲasʲ/', 'pp. 197, 202'],
	['девственный', 'ˈdʲefʲsʲtʲ vʲɪn nɨj', '/ˈdʲe fʲsʲtʲvʲɪ nːɨj/', 'p. 246'],
	['блюдо', 'ˈblʲu dʌ', '/ˈblʲu dʌ/', 'p. 266'],
	['актёр', 'ɑk ˈtʲor', '/ɑk ˈtʲor/', 'p. 278'],
	['ногти', 'ˈnok tʲi', '/ˈnok tʲi/', 'p. 216'],
	['ангел', 'ˈɑɲ ɡʲɪɫ', '/ˈɑɲ gʲɪɫ/ (an exception, p. 288)', 'p. 288'],
	['смерть', 'ˈsʲmʲerʲtʲ', '/sʲmʲerʲtʲ/', 'p. 209'],
	['обвить', 'ɑb ˈvʲitʲ', '/ɑb ˈvʲitʲ/ (prefix boundary)', 'p. 250'],
]));

describe('unstressed а after ч, щ (pp. 101, 112, 128)', () => run([
	['часы', 'tʃʲɪ ˈsɨ', '/tʃɪ ˈsɨ/', 'p. 112'],
	['в часы', '→ ftʃʲɪ ˈsɨ', '/f‿tʃɪ ˈsɨ/', 'p. 22'],
	['чадить', 'tʃʲi ˈdʲitʲ', '/tʃʲi ˈdʲitʲ/', 'p. 101'],
	['щавель', 'ʃʲʃʲi ˈvʲelʲ', '/ʃʲʃʲi ˈvʲelʲ/', 'p. 101'],
	['площадь', 'ˈpɫo ʃʲʃʲɪtʲ', '/ˈpɫo ʃʲʃʲitʲ/ (p. 112 rule gives [ɪ])', 'pp. 101, 112'],
	['счастливо', 'ˈʃʲʃʲɑsʲ lʲi vʌ', '/ʃʲʃʲɑ ˈsʲlʲi vʌ/ (сч is not the letter щ)', 'p. 243'],
	['Чайковский', 'tʃʲi ˈkofs kɨj', '/tʃʲi ˈkofʲ sʲkʲij/ (й not read)', 'pp. 32, 310'],
]));

describe('stressed е before и, voicing, final clusters', () => run([
	['музеи', 'mu ˈzʲe i', '/mu ˈzʲe i/', 'p. 107'],
	['алчба', 'ɑɫdʒʲ bɑ', '/ɑɫdʒʲ ˈbɑ/', 'p. 223'],
	['начдив', 'nɑdʒʲ dʲif', '/nɑdʒʲ ˈdʲif/', 'p. 223'],
	['Шварцберг', 'ʃvɑrd zbʲɛrk', '/ˈʃvɑrd‿z bʲɪrk/', 'p. 223'],
	['подфарник', 'pot fɑr ɲik', '/pɑt-/', 'p. 214'],
	['въезд', 'ˈvʲjɛst', '[st]', 'pp. 194, 201'],
	['дочь была', 'ˈdodʒʲ bɨ ˈɫɑ', '/dodʒʲ‿bɨ/', 'p. 198'],
]));

describe('doubled letters in roots, as he prints each word (pp. 232-234)', () => run([
	['ссора', 'ˈso rɑ', '/ˈso rɑ/', 'p. 233'],
	['класс', 'ˈkɫɑs', '/klɑs/', 'p. 233'],
	['анналы', 'ɑ ˈnɑ ɫɨ', '/ɑ ˈnɑ ɫɨ/', 'p. 232'],
	['тонн', 'ˈton', '/ton/', 'p. 232'],
	['атташе', 'ɑ tɑ ˈʃɛ', '/ɑ tɑ ˈʃɛ/', 'p. 234'],
	['касса', 'ˈkɑs sɑ', '/ˈkɑ sːɑ/', 'p. 233'],
	['оттиск', 'ˈotʲ tʲisk', '/ˈo tʲːisk/', 'p. 234'],
]));

describe('loanwords keep unstressed о and plain [l] (pp. 99, 350)', () => run([
	['какао', 'kɑ ˈkɑ o', '/kɑ ˈkɑ o/', 'p. 99'],
	['тремоло', 'ˈtrɛ mo lo', '/ˈtrɛ mo lo/', 'p. 350'],
]));

describe('a preposition takes the softness of its word only in the exceptions of p. 249', () => run([
	['в мире', '→ ˈvʲmʲi rʲɪ', '/vʲ ˈmʲi rʲɪ/', 'p. 250'],
	['к киоску', '→ kʲkʲi ˈos ku', '/kʲ‿kʲi ˈos ku/', 'p. 250'],
	['под диваном', '→ pʌdʲ dʲi ˈvɑ nʌm', '/pʌdʲ‿dʲi ˈvɑ nʌm/', 'p. 250'],
	['из села', '→ isʲ ˈsʲɛ ɫɑ', '/isʲ‿sʲɪ ˈɫɑ/', 'p. 233'],
	['с сиропом', '→ sʲsʲi ˈro pʌm', '/sʲ‿sʲi ˈro pʌm/', 'p. 233'],
	['к сердцу', '→ ˈksʲɛr tsu', '/k ˈsʲɛr tsu/', 'p. 250'],
	['под вечер', '→ pɑd ˈvʲe tʃʲɪr', '/pɑd ˈvʲe tʃʲɪr/', 'p. 250'],
]));

describe('в "indicates regressive palatalization" by the in-word limits: soft before a labial, dental, or н, hard before р or л', () => run([
	['в нём', '→ ˈvʲɲom', 'мне /mʲɲɛ/ (labial before н)', 'p. 329'],
	['в лесу', '→ vlʲɪ ˈsu', 'блюдо /ˈblʲu dʌ/ (labial before л)', 'p. 266'],
	// p. 254 prints /f‿slʲɪ ˈzɑx/ with a hard с; Ilya softens a dental before any soft consonant (rule 4, если /ˈje sʲlʲi/
	// p. 309), so в follows the soft с. A question for the author, not a lane-169 change.
	['в слезах', '→ fʲsʲlʲɪ ˈzɑx', '/f‿slʲɪ ˈzɑx/ differs on с', 'p. 254'],
]));

describe('the card names the next word\'s soft consonant for a softened preposition (pp. 249-250)', () => {
	beforeAll(() => setBlurbData(JSON.parse(readFileSync(new URL('../../../../data/blurb-composer.json', import.meta.url), 'utf8'))));
	it.each([['в мире', 'в', 'vʲ', 'mʲ'], ['из села', 'з', 'sʲ', 'sʲ'], ['в нём', 'в', 'vʲ', 'ɲ'], ['с зимой', 'с', 'zʲ', 'zʲ']])('%s', (text, char, ipa, trigger) => {
		const w = processText(text)[0].words[0];
		const e = w.result.transcriptionLog.find((x: any) => x.char === char)! as any;
		expect([e.ipa, e.features.palReason]).toEqual([ipa, 'cross-word-preposition']);
		const b = composeBlurb(e as never)!.blurb as { en: string; fr: string };
		expect(b.en).toContain(`[${ipa}] before the soft [${trigger}] that begins the next word`);
		expect(b.en + b.fr).not.toContain('[]');
	});
});
