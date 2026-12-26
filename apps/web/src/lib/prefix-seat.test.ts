/**
 * A prefix that Grayson (2012) prints whole keeps its last consonant on the page (prefix-seat.ts). Each expected form of his is
 * cited; the rest are the words the rule must leave alone. The strings are the page's: `processText`, then the division switch.
 * WHEN IT FAILS: a word is cut inside its prefix, or a word with no seam has moved.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { applyNotationPreferences, type NotationPreferences } from '@ilya/phonology';
import { lettersOf } from './geminate-letters';
import { buildSlotQueue, drawPairings, firstPass } from './score/pairings';
import { processText } from './pipeline';
import { prefixSeams } from './prefix-seat';
import { loadShardDictionary } from './shipped-dictionary.support';
import { applyOpenSyllabificationToLines, pageDivision } from './syllable-utils';
import type { SyllableOverride } from './types';

beforeAll(() => loadShardDictionary());

const shown = (word: string, open = false, overrides?: Map<string, SyllableOverride>) =>
	applyOpenSyllabificationToLines(processText(word), overrides, open)[0].words[0].ipaDisplay;
const cyrillic = (word: string, open = false) => {
	const w = processText(word)[0].words[0];
	return (pageDivision(w, open) ?? w.syllables).map((s) => s.cyrillic).join('|');
};

describe('the syllable ends at the sign ⟨ъ⟩ (Grayson pp. 116-119, 194, 201)', () => {
	it.each([
		['объять', 'ɑb ˈjatʲ', 'ɑb ˈjatʲ'], // p. 194
		['подъём', 'pɑd ˈjom', 'pɑd ˈjom'], // p. 194
		['объект', 'ɑb ˈjɛkt', 'ɑb ˈjɛkt'], // p. 117
		['объём', 'ɑb ˈjom', 'ɑb ˈjom'], // p. 118
		['отъезд', 'ɑt ˈjɛst', 'ɑt ˈjɛst'], // p. 201
		['объедать', 'ɑb jɪ ˈdɑtʲ', 'ɑb jɪ ˈdɑtʲ'], // p. 194
		['подъезжая', 'pʌd jɪ ˈʒːɑ jɪ', 'pʌd jɪ ˈʒːɑ jɪ'],
	])('%s', (word, page, open) => {
		expect(shown(word)).toBe(page);
		expect(shown(word, true)).toBe(open);
	});
	it.each([
		['объемлющий', 'объ|ем|лю|щий', 'объ|е|млю|щий'],
		['сверхъестественный', 'сверхъ|ес|тест|ве|нный', 'сверхъ|е|сте|стве|нный'],
		['неотъемлемый', 'не|отъ|ем|ле|мый', 'не|отъ|е|мле|мый'],
	])('%s: only the seam at the sign is set, the other cuts are the mode’s own', (word, page, open) => {
		expect(cyrillic(word)).toBe(page);
		expect(cyrillic(word, true)).toBe(open);
	});
	it('a prefix with no vowel of its own stays with its root', () => {
		for (const w of ['несъеденный', 'киносъёмка', 'межсъездовский', 'невзъерошенный', 'съесть', 'въезд']) expect(prefixSeams(w)).toEqual([]);
		expect(prefixSeams('трансъевропейский')).toEqual([6]);
	});
});

describe('the long consonant of отцвет- opens the later syllable (Grayson p. 238)', () => {
	it.each([
		['отцветать', 'о|тцве|тать', 'ɑ tʲːsʲvʲɪ ˈtɑtʲ'], // p. 238
		['отцвёл', 'о|тцвёл', 'ɑ ˈtʲːsʲvʲoɫ'],
		['отца', 'о|тца', 'ɑ ˈtːsɑ'], // p. 238, seated by `geminateOnset`
	])('%s', (word, letters, page) => {
		for (const open of [false, true]) {
			expect(cyrillic(word, open)).toBe(letters);
			expect(applyNotationPreferences(shown(word, open), { geminate: true } as NotationPreferences, true)).toBe(page);
		}
	});
});

describe('[t] and [s] stay two sounds at a prefix (Grayson p. 238, “/t–s/”)', () => {
	it.each([
		['отстоять', 'ɑt stɑ ˈjatʲ', 'ɑt stɑ ˈjatʲ'], // p. 238
		['подсказка', 'pɑt ˈskɑs kɑ', 'pɑt ˈskɑ skɑ'], // p. 238, as open syllables give it
		['отсюда', 'ɑtʲ ˈsʲu dɑ', 'ɑtʲ ˈsʲu dɑ'], // p. 238
		['подсевать', 'pʌtʲ sʲɪ ˈvɑtʲ', 'pʌtʲ sʲɪ ˈvɑtʲ'], // p. 238
		['предсмертный', 'prʲitʲ ˈsʲmʲɛrt nɨj', 'prʲitʲ ˈsʲmʲɛ rtnɨj'],
		['неотступный', 'ɲɪ ɑt ˈstup nɨj', 'ɲɪ ɑt ˈstu pnɨj'],
	])('%s', (word, page, open) => {
		expect(shown(word)).toBe(page);
		expect(shown(word, true)).toBe(open);
	});
	it.each([['спецпредставитель', 8], ['сопредседатель', 6], ['зампредседателя', 7]] as const)('%s: пред- behind a first part', (word, seam) => {
		expect(prefixSeams(word)).toEqual([seam]);
	});
	it.each(['людской', 'богатство', 'детский', 'боится', 'ботсвана', 'охотск', 'господство'])('%s has [t] and [s], and no prefix', (word) => {
		expect(prefixSeams(word)).toEqual([]);
	});
});

describe('a prefix before two or more consonants ends its syllable (Grayson pp. 168, 244, 292, 338, 341, 342)', () => {
	it.each([
		['открытая', 'ɑt ˈkrɨ tɑ jɑ', 'ɑt ˈkrɨ tɑ jɑ'], // p. 342
		['открываемая', 'ɑt krɨ ˈvɑ jɪ mɑ jɑ', 'ɑt krɨ ˈvɑ jɪ mɑ jɑ'], // p. 341
		['разгрызть', 'rɑz ˈɡrɨsʲtʲ', 'rɑz ˈɡrɨsʲtʲ'], // p. 338
		['воскрес', 'vɑs ˈkrʲɛs', 'vɑs ˈkrʲɛs'], // p. 292
		['расцвёл', 'rɑsʲ ˈtʲsʲvʲoɫ', 'rɑsʲ ˈtʲsʲvʲoɫ'], // p. 168
		['бездна', 'ˈbʲɛz dnɑ', 'ˈbʲɛz dnɑ'], // p. 244
		['невозвратно', 'ɲɪ vɑz ˈvrɑt nʌ', 'ɲɪ vɑz ˈvrɑ tnʌ'],
	])('%s', (word, page, open) => {
		expect(shown(word)).toBe(page);
		expect(shown(word, true)).toBe(open);
	});
	it('several prefixes, several seams', () => {
		expect(cyrillic('безмездный')).toBe('без|мез|дный'); // p. 244
		expect(cyrillic('безвозмездный')).toBe('без|воз|мез|дный'); // p. 244
		expect(prefixSeams('воспроизвёл')).toEqual([3]); // one consonant after the second
	});
	it.each(['обрадовать', 'облегчать', 'изменять', 'разум', 'возить', 'история'])('%s: one consonant, or none, sets no seam', (word) => {
		expect(prefixSeams(word)).toEqual([]);
	});
	it.each(['искренний', 'искра', 'искрились', 'вострый', 'навострю', 'бестселлер', 'общность', 'сообщник', 'ростка', 'подростка', 'ростбиф', 'возрастной', 'расистка', 'подвиг'])('%s only looks prefixed', (word) => {
		expect(prefixSeams(word)).toEqual([]);
	});
	it.each([['искривить', 2], ['искромсать', 2], ['востребовать', 3], ['распря', 3], ['подвластный', 3]] as const)('%s is prefixed', (word, seam) => {
		expect(prefixSeams(word)).toEqual([seam]);
	});
});

describe('a long consonant at a prefix (Grayson pp. 227, 233, 236, 238; Dann, 2026-12-26)', () => {
	const marked = (word: string, open: boolean) => applyNotationPreferences(shown(word, open), { geminate: true } as NotationPreferences, true);
	it.each([
		['воззрение', 'vɑ ˈzʲːrʲe ɲi jɪ'], // p. 227
		['рассмешить', 'rʌ sʲːmʲɪ ˈʃɨtʲ'], // p. 233
		['рассчитывать', 'rɑ ˈʃʲʃʲi tɨ vʌtʲ'], // p. 236: nothing sounds after it
		['отцветать', 'ɑ tʲːsʲvʲɪ ˈtɑtʲ'], // p. 238
		['рассвет', 'rɑ ˈsʲːvʲɛt'],
		['восстать', 'vɑ ˈsːtɑtʲ'],
	])('%s: with one consonant after it, or none, it opens the later syllable', (word, page) => {
		for (const open of [false, true]) expect(marked(word, open)).toBe(page);
	});
	it.each([
		['беззлобие', 'бе|ззло|би|е'], // p. 227
		['расчленить', 'ра|счле|нить'],
		['подтвердить', 'по|дтвер|дить'],
	])('%s: the letters follow', (word, letters) => {
		expect(cyrillic(word)).toBe(letters);
	});
	it.each([
		['бесстрашие', 'bʲɪsː ˈtrɑ ʃɨ jɪ', 'бесс|тра|ши|е'], // p. 233
		['расспросить', 'rʌsː prɑ ˈsʲitʲ', 'расс|про|сить'],
		['расстрелять', 'rʌsʲː tʲrʲi ˈlʲatʲ', 'расс|тре|лять'],
	])('%s: with two after it, it closes the earlier syllable', (word, page, letters) => {
		for (const open of [false, true]) {
			expect(marked(word, open)).toBe(page);
			expect(cyrillic(word, open)).toBe(letters);
		}
	});
	it('a division the singer dragged or typed wins', () => {
		expect(shown('рассвет', false, new Map([['0-0', { boundaries: [3] }]]))).toBe('rɑsʲsʲ ˈvʲɛt');
		expect(pageDivision({ ...processText('рассвет')[0].words[0], typedBreaks: [4] }, false)).toBeUndefined();
	});
	it('a long consonant with no prefix before it sets no seam', () => {
		for (const w of ['искусство', 'русский', 'программный']) expect(prefixSeams(w, lettersOf(processText(w)[0].words[0])!)).toEqual([]);
	});
});

describe('what the seat leaves alone', () => {
	it.each(['весна', 'обедать', 'семья', 'письмо', 'ванна', 'обвить', 'любовь'])('%s has no seam', (word) => {
		expect(prefixSeams(word)).toEqual([]);
	});
	it('a division the singer dragged wins', () => {
		expect(shown('объять', false, new Map([['0-0', { boundaries: [0] }]]))).toBe('ɑ ˈbjatʲ');
	});
	it('a break the singer typed wins', () => {
		const w = { ...processText('объять')[0].words[0], typedBreaks: [1] };
		expect(pageDivision(w, false)).toBeUndefined();
	});
	it('MELODY’s notes carry the same syllables as the page', () => {
		const lines = processText('объять');
		const queue = buildSlotQueue(lines);
		const map = firstPass(queue.map((_, i) => `e${i}`), queue);
		for (const openSyllabification of [false, true]) {
			const drawn = drawPairings(map, lines, { openSyllabification, reconstitution: false });
			expect(['e0', 'e1'].map((id) => drawn[id].ipa)).toEqual(['ɑb', 'ˈjatʲ']);
		}
	});
});
