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
import { composeBlurb, lookupBlurb, setBlurbData } from '@ilya/blurb';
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
	['засмеявшаяся', 'zʌsʲ mʲi ˈjɑf ʃɑ jɑ sʌ', '/zʌ sʲmʲi ˈjɑ vʃɑ jɑ sʌ/', 'pp. 266, 341'],
	['вьющийся', 'ˈvʲju ʃʲʃʲij sʌ', '/ˈvʲju ʃʲʃʲij sʌ/ (-ся far from the stress)', 'p. 197'],
]));

describe('reflexive -ся: [ʌ] in -ться/-тся (p. 109); else [ɑ] right after the stress, [ʌ] further (pp. 197, 282)', () => run([
	['улёгся', 'u ˈlʲok sɑ', '/u ˈlʲok sɑ/', 'p. 216'],
	['режься', 'ˈrʲɛʃ sɑ', '/ˈrʲɛʃ sɑ/', 'p. 218'],
	['приблизься', 'prʲib ˈlʲis sɑ', '/pʲrʲi ˈbʲlʲi sːɑ/ (сьс hard, p. 233)', 'p. 233'],
	['одеваться', 'ɑ dʲɪ ˈvɑ ttsʌ', '/ɑ dʲi ˈvɑ tːsʌ/', 'p. 110'],
]));

describe('cluster palatalization as his prints show it (pp. 26, 209, 310; option B)', () => run([
	['всё', 'ˈfʲsʲo', '/fʲsʲo/', 'p. 277'],
	['вся', 'ˈfʲsʲɑ', '/fʲsʲɑ/', 'p. 284'],
	['мне', 'ˈmʲɲɛ', '/mʲɲɛ/', 'p. 329'],
	['князь', 'ˈkɲasʲ', '/kʲɲasʲ/ (p. 209 limit 4 keeps it hard; Dann 2026-12-18, asked of the author)', 'pp. 197, 209'],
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
	['алчба', 'ɑɫdʒʲ ˈbɑ', '/ɑɫdʒʲ ˈbɑ/', 'p. 223'],
	['начдив', 'nɑdʒʲ ˈdʲif', '/nɑdʒʲ ˈdʲif/', 'p. 223'],
	['Шварцберг', 'ˈʃvɑrdz bʲɪrk', '/ˈʃvɑrd‿z bʲɪrk/', 'p. 223'],
	['подфарник', 'pɑt ˈfɑr ɲik', '/pɑt-/', 'p. 214'],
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
	['из села', '→ isʲ sʲɪ ˈɫɑ', '/isʲ‿sʲɪ ˈɫɑ/', 'p. 233'],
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

describe('dictionary words, stresses, and readings from context (B11)', () => run([
	['новее', 'nɑ ˈvʲe jɪ', '/nɑ ˈvʲe jɪ/', 'p. 269'],
	['гумми', 'ˈɡumʲ mʲi', '/ˈgum mʲi/ differs: a labial before a soft labial softens (p. 209; симметрический /mʲmʲ/ p. 211)', 'p. 145'],
	['цокот', 'ˈtso kʌt', '/ˈtso kʌt/', 'p. 167'],
	['голубята', 'ɡʌ ɫu ˈbʲɑ tɑ', '/gʌ ɫu ˈbʲɑ tɑ/', 'p. 181'],
	['тягчайший', 'tʲikʲ ˈtʃʲaj ʃɨj', '/tʲikʲ ˈtʃʲaj ʃɨj/', 'p. 241'],
	['консоме', 'kon so ˈmɛ', '/kon so ˈmɛ/', 'p. 99'],
	['грызся', 'ˈɡrɨs sɑ', '/ˈgrɨ sːɑ/', 'p. 219'],
	['украсься', 'uk ˈrɑs sɑ', '/u ˈkrɑ sːɑ/', 'p. 233'],
	['Лао Цзы', 'ɫɑ o ˈdzɨ', '/ɫɑo ˈdzɨ/', 'p. 223'],
	['полка', 'ˈpoɫ kɑ', '/ˈpoɫ kɑ/', 'p. 195'],
	['он начал', 'ˈon ˈnɑ tʃʲɪɫ', '/on ˈnɑ tʃʲɑɫ/ (ча after the stress is [ɪ] by p. 112; author question)', 'p. 271'],
	['она начала', 'ɑ ˈnɑ nʌ tʃʲɪ ˈɫɑ', '/ɑ ˈnɑ nʌ tʃʲɑ ˈɫɑ/ (same)', 'p. 271'],
	['из окна', '→ iz ɑk ˈnɑ', '/ɑk ˈnɑ/', 'p. 265'],
	['окна', 'ˈok nɑ', '/ˈok nɑ/', 'p. 265'],
]));

describe('-ться, -тся, -дься, -дся: one hard [tːs] like ц, then [ʌ] (pp. 198, 237-238, 284)', () => run([
	['Уладься', 'u ˈɫɑ ttsʌ', '/u ˈɫɑ tːsʌ/', 'p. 238'],
	['купаться', 'ku ˈpɑ ttsʌ', '/ku ˈpɑ tːsʌ/', 'p. 238'],
	['красться', 'ˈkrɑs ttsʌ', 'not printed: the ⟨с⟩ stays hard, as the [tːs] after it is not palatalized (p. 284)', 'p. 284'],
]));

describe('the card explains the reflexive [tːs] and a consonant that both voices and softens', () => {
	beforeAll(() => setBlurbData(JSON.parse(readFileSync(new URL('../../../../data/blurb-composer.json', import.meta.url), 'utf8'))));
	const note = (text: string, char: string) => {
		const e = processText(text)[0].words[0].result.transcriptionLog.find((x: any) => x.char === char)! as any;
		return { e, b: (lookupBlurb(e as never).blurb as { en: string; fr: string }) };
	};
	it.each([['красться', 'тьс'], ['кажется', 'тс'], ['Уладься', 'дьс']])('%s ⟨%s⟩', (text, char) => {
		const { b } = note(text, char);
		expect(b.en).toContain('one hard sound, like ⟨ц⟩ with a lengthened stop: [tːs]');
		expect(b.fr).toContain('comme ⟨ц⟩ avec une occlusion allongée');
	});
	it('the ⟨ь⟩ of -ться softens nothing (p. 198)', () => expect(note('купаться', 'ь').b.en).toContain('⟨ь⟩ softens nothing'));
	it('сделать ⟨с⟩ voices and softens (сделка /ˈzʲdʲɛɫ kɑ/, p. 220)', () => {
		const { e, b } = note('сделать', 'с');
		expect(e.ipa).toBe('zʲ');
		expect(b.en).toContain('It also softens, because the [dʲ] after it is soft.');
		expect(b.en).not.toContain('only the voicing changes');
	});
});

describe('cross-word voicing reaches the card and the whole final cluster (pp. 251-252, 255)', () => run([
	['любят гуся', 'ˈlʲu bʲɪd ˈɡu sʲɪ', '/ˈlʲu bʲɪd ˈɡu sʲɪ/', 'p. 285'],
	['гость бы', 'ˈɡozʲdʲ bɨ ←', '/gozʲdʲ bɨ/', 'p. 252'],
]));

describe('every letter of these words has a note on its card (desk find, 2026-12-18)', () => {
	beforeAll(() => setBlurbData(JSON.parse(readFileSync(new URL('../../../../data/blurb-composer.json', import.meta.url), 'utf8'))));
	const words = ['любят гуся', 'гость бы', 'мужчина', 'считать', 'лучше', 'двенадцать', 'отцы', 'отцветать', 'лисица', 'берёте', 'России',
		'теннис', 'сшить', 'сжечь', 'безжалостный', 'подшить', 'отжать', 'бессчётный', 'жёстче', 'атташе', 'смогу ль', 'красться', 'Уладься'];
	it.each(words)('%s', (text) => {
		for (const w of processText(text)[0].words as any[]) for (const e of w.displayLog) {
			const b = e.blurbData?.blurb as { en: string; fr: string } | string;
			expect(typeof b, `${text} ⟨${e.char}⟩`).toBe('object');
			const { en, fr } = b as { en: string; fr: string };
			expect(en, `${text} ⟨${e.char}⟩`).not.toMatch(/^.{1,6} → .{0,8}$|^⟨[^⟩]*⟩$|^$/);
			expect(fr, `${text} ⟨${e.char}⟩`).not.toMatch(/^.{1,6} → .{0,8}$|^⟨[^⟩]*⟩$|^$/);
			expect(en + fr).not.toContain('[]');
		}
	});
	it('любят ⟨т⟩ says it voices before the next word\'s [ɡ]', () => {
		const t = (processText('любят гуся')[0].words[0] as any).displayLog.find((e: any) => e.char === 'т');
		expect(t.ipa).toBe('d');
		expect(t.blurbData.blurb.en).toContain('voices to [d] before the voiced [ɡ]');
	});
	it('теннис ⟨с⟩ is word-final, not "before ⟨е⟩"', () => {
		const s = (processText('теннис')[0].words[0] as any).displayLog.find((e: any) => e.char === 'с');
		expect(s.blurbData.blurb.en).toBe('⟨с⟩ stays [s]: nothing softens it here.');
	});
});

describe('desk find 3 (2026-12-18): класс is not русский, and the гость бы chain', () => {
	beforeAll(() => setBlurbData(JSON.parse(readFileSync(new URL('../../../../data/blurb-composer.json', import.meta.url), 'utf8'))));
	const cell = (text: string, char: string, nth = 0) => ((processText(text)[0].words[0] as any).displayLog.filter((e: any) => e.char === char)[nth]);
	it.each(['класс', 'ссора', 'классический', 'кассета'])('%s ⟨сс⟩ has the root note (pp. 232-233)', (w) => {
		const silent = (processText(w)[0].words[0] as any).displayLog.find((e: any) => e.features?.geminateSimplified);
		expect(silent.blurbData.blurb.en).toContain('inside a root, a doubled letter is usually sung single');
		expect(silent.blurbData.blurb.en).not.toContain('русский and every form');
	});
	it('русский keeps its own note (p. 233)', () => {
		const silent = (processText('русский')[0].words[0] as any).displayLog.find((e: any) => e.features?.geminateSimplified);
		expect(silent.blurbData.blurb.en).toContain('In русский and every form of it');
	});
	it('гость бы ⟨с⟩ names the voiced ⟨т⟩ as its agent, which the next word voiced', () => {
		expect(cell('гость бы', 'с').blurbData.blurb.en).toBe('⟨с⟩ voices to [zʲ] before the voiced [dʲ] that follows it.');
	});
});

describe('a prefix or preposition dental softens before a soft dental, as his prints show (p. 238; Dann 2026-12-18)', () => run([
	['отсюда', 'ɑtʲ ˈsʲu dɑ', '/ɑtʲ ˈsʲu dɑ/', 'p. 238'],
	['подсевать', 'pʌtʲ sʲɪ ˈvɑtʲ', '/pɑtʲ sʲɪ ˈvɑtʲ/ (remote о is [ʌ] by p. 109)', 'p. 238'],
	['под сенью', '→ pɑtʲ ˈsʲe ɲju', '/pɑtʲ ˈsʲe ɲu/', 'p. 238'],
	['отстоять', 'ɑts tɑ ˈjatʲ', '/ɑt stɑ ˈjatʲ/', 'p. 238'],
	['подсказка', 'pɑts ˈkɑs kɑ', '/pɑt ˈskɑ skɑ/', 'p. 238'],
]));

describe('desk fixes on 415d3417 (2026-12-18)', () => {
	beforeAll(() => setBlurbData(JSON.parse(readFileSync(new URL('../../../../data/blurb-composer.json', import.meta.url), 'utf8'))));
	const entry = (text: string, w: number, char: string) => processText(text)[0].words[w].result.transcriptionLog.find((x: any) => x.char === char)! as any;
	it.each([['под сенью'], ['над землёй']])('%s: the д note cites p. 238', (text) => {
		const r = lookupBlurb(entry(text, 0, 'д') as never)!;
		expect(String(r.citation)).toContain('238');
	});
	it('поднять: the prefix note names the soft sound after it', () => {
		const r = lookupBlurb(entry('поднять', 0, 'д') as never)!;
		expect((r.blurb as { en: string }).en).toBe('⟨д⟩ stays [d] even though the [ɲ] after it is soft: this is because softening seldom crosses from a root back into its prefix.');
	});
	it.each([['отцвести'], ['отцвёл'], ['отцвела'], ['отцвели'], ['отцвело']])('%s has the soft цв cluster (p. 168)', (w) => {
		expect(processText(w)[0].words[0].result.ipa.replace('ˈ', '')).toContain('tʲːsʲvʲ');
	});
});

describe('отче joins the отец root list; отчёт and отчего stay prefixed (2026-12-18)', () => {
	const ipa = (w: string) => processText(w)[0].words[0].result.ipa.replace('ˈ', '');
	it('отче', () => expect(ipa('отче')).toBe('otʲtʃʲɪ'));
	it.each([['отчёт', 'ɑttʃʲot'], ['отчего', 'ɑttʃʲɪvo']])('%s', (w, want) => expect(ipa(w)).toBe(want));
});

/** Lane 191: the second, independent check of the engine against the examples Grayson prints (2026-12-24). */
describe('second check: чн as [ʃn] in every form of the word (p. 239, "the скучно rule"; булочную p. 294)', () => run([
	['скучный', 'ˈskuʃ nɨj', '/ˈsku ʃnɨj/', 'p. 239'],
	['скучно', 'ˈskuʃ nʌ', '/ˈsku ʃnʌ/', 'p. 239'],
	['конечно', 'kɑ ˈɲɛʃ nʌ', '/kɑ ˈɲɛ ʃnʌ/', 'p. 239'],
	['скучная', 'ˈskuʃ nɑ jɑ', 'the same adjective, declined', 'p. 239'],
	['скучны', 'skuʃ ˈnɨ', 'the same adjective, short form', 'p. 239'],
	['конечный', 'kɑ ˈɲetʃʲ nɨj', '/kɑ ˈɲɛtʃʲ nɨj/ (BUT)', 'p. 239'],
	['бесконечно', 'bʲɪs kɑ ˈɲetʃʲ nʌ', 'from конечный', 'p. 239'],
	['булочную', 'ˈbu ɫʌʃ nu ju', '/ˈbu ɫʌ ʃnu ju/', 'p. 294'],
	['ничто', 'ɲiʃ ˈto', '/ɲɪ ˈʃto/', 'p. 240'],
]));

describe("second check: a preposition's т, д before ш, ж (p. 237); other words keep two sounds (pp. 221, 254)", () => run([
	['под шапкой', '→ pɑtʃ ˈʃɑp kʌj', '/pɑtʃ‿ˈʃɑp kʌj/', 'p. 237'],
	['под жакет', '→ pʌdʒ ʒɑ ˈkʲɛt', '/pʌdʒ‿ʒɑ ˈkɛt/', 'p. 237'],
	['тот же', 'ˈtod ʒɨ ←', '/ˈtod‿ ʒɨ/', 'p. 221'],
	['уносит жениха', 'u ˈno sʲid ʒɨ ɲi ˈxɑ', '/u ˈno sʲid ʒɨ ɲi ˈxɑ/', 'p. 254'],
]));

describe('second check: words he prints with a stress, which had none here', () => run([
	['Чарльстон', 'tʃʲɑrlʲs ˈton', '/tʃɑrʲlʲ ˈston/, а not reduced', 'p. 113'],
	['дуэлист', 'du ɪ ˈlʲist', '/du ɪ ˈlʲist/', 'p. 112'],
	['отъюлить', 'ɑ tju ˈlʲitʲ', '/ɑt ju ˈlʲitʲ/', 'p. 119'],
	['подтыкать', 'pʌt tɨ ˈkɑtʲ', '/pɑ tːɨ ˈkɑtʲ/', 'p. 217'],
	['отгадка', 'ɑd ˈɡɑt kɑ', '/ɑd ˈgɑt kɑ/', 'p. 221'],
	['отзимовать', 'ɑdʲ zʲi mɑ ˈvɑtʲ', '/ɑdʲ zʲi mɑ ˈvɑtʲ/', 'p. 221'],
	['пиццикато', 'pʲit tsɨ ˈkɑ to', '/pʲi tːsɨ ˈkɑ to/', 'p. 235'],
	['громоздче', 'ɡrɑ ˈmo ʃʲʃʲɪ', '/grɑ ˈmo ʃʲʃʲɪ/', 'p. 236'],
	['разгрызть', 'rɑzɡ ˈrɨsʲtʲ', '/rɑz ˈgrɨsʲtʲ/', 'p. 338'],
	['шиньон', 'ʃɨ ˈɲon', '/ʃɨ ˈɲon/', 'p. 353'],
	['Чюмина', 'ˈtʃʲu mʲi nʌ', '/ˈtʃʲu mʲi nʌ/', 'p. 92'],
	['забвенный', 'zɑbʲ ˈvʲɛn nɨj', 'not in Grayson: a wrong stress found on the way', 'supplement'],
]));

describe('second check: what the hard с of -ся, a compound, and a noun in -ия read', () => run([
	['испёкшиеся булки', 'isʲ ˈpʲok ʃɨ jɪ sʌ ˈbuɫ kʲi', '/i ˈsʲpʲok ʃɨ jɪ sʌ ˈbuɫ kʲi/', 'p. 341'],
	['четырёхкратный', 'tʃʲɪ tɨ rʲoxk ˈrɑt nɨj', '/tʃɪ tɨ ˌrʲox ˈkrɑt nɨj/', 'p. 50'],
	['трёхколёсный', 'tʲrʲox kɑ ˈlʲos nɨj', 'the same rule', 'p. 50'],
	['элегий', 'ɪ ˈlʲe ɡʲij', 'not the adjective ending', 'pp. 301-303'],
	['стихий', 'sʲtʲi ˈxʲij', 'not the adjective ending, and stressed', 'pp. 301-303'],
	['всякий', 'ˈfʲsʲɑ kɨj', 'Dann, 2026-11-19: the hard к does not front the vowel', 'pp. 104, 301-303'],
	['яичница', 'jɪ ˈiʃ ɲi tsʌ', 'the ⟨н⟩ is soft before ⟨и⟩', 'p. 239'],
]));

describe('second check: the letter cards', () => {
	beforeAll(() => setBlurbData(JSON.parse(readFileSync(new URL('../../../../data/blurb-composer.json', import.meta.url), 'utf8'))));
	const card = (text: string, char: string) => (processText(text)[0].words[0].displayLog as any[]).find((e) => e.char === char).blurbData;
	it.each([['под шапкой', 'д', '⟨дш⟩'], ['под жакет', 'д', '⟨дж⟩'], ['от желаний', 'т', '⟨тж⟩'], ['от шума', 'т', '⟨тш⟩'], ['булочную', 'ч', '⟨чн⟩']])('%s: the %s card names %s', (text, char, cluster) => {
		expect(card(text, char).blurb.en).toContain(cluster);
	});
	it('Чарльстон cites p. 113', () => expect(String(card('Чарльстон', 'а').citation)).toContain('113'));
});
