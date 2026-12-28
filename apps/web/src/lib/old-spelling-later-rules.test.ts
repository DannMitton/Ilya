/**
 * Old spellings whose modern form is no headword of the dictionary, and which one of Ilya's later rules reads (found by the desk on the live
 * site, 2026-12-28). Until then «видѣнье» printed with no stress and no meaning, though «виденье» had both.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from './pipeline';
import { refreshPairings, buildSlotQueue, pairingFromSlot, type PairingMap } from './score/slot-queue';
import { loadShardDictionary } from './shipped-dictionary.support';
import { cardReading } from './text/card-meanings';
import { glossesStillAt, isSameWord } from './text/gloss-survival';
import { glossaryKey, parseGlossary } from './text/glossary';

beforeAll(() => void loadShardDictionary(), 60_000);

const word = (text: string, language: 'en' | 'fr' = 'en') => processText(text, { language })[0].words[0];

/** Printed, modern, the stressed syllable from 0, and the meanings. The dictionary has none for «печальней», in either spelling. */
const WORDS: [string, string, number, string, string][] = [
	['видѣнье', 'виденье', 1, 'apparition, vision', 'apparition, vision'],
	['сомнѣнье', 'сомненье', 1, 'doubt', 'doute'],
	['терпѣнье', 'терпенье', 1, 'patience, endurance', 'patience, endurance'],
	['владѣнье', 'владенье', 1, 'possession', 'propriété'],
	['волненьемъ', 'волненьем', 1, 'agitation, emotion', 'émoi, agitation'],
	['желаньемъ', 'желаньем', 1, 'wish, desire', 'désir, souhait'],
	['любовію', 'любовию', 1, 'love', 'amour'],
	['печальнѣй', 'печальней', 1, '', ''],
	['нѣжнѣй', 'нежней', 1, 'more tender', 'plus tendre'],
	['тоскѣ-кручинѣ', 'тоске-кручине', 3, 'melancholy, sorrow', 'mélancolie, chagrin'],
];

describe('an old spelling reads as its modern form does', () => {
	it.each(WORDS)('«%s» reads as «%s»', (printed, modern, stress, en, fr) => {
		for (const [language, meaning] of [['en', en], ['fr', fr]] as const) {
			const old = word(printed, language);
			const now = word(modern, language);
			expect(old.cyrillic).toBe(modern);
			expect(old.stressIndex).toBe(stress);
			expect(old.stressSource).toBe(now.stressSource);
			expect(old.ipaDisplay).toBe(now.ipaDisplay);
			expect(old.gloss).toEqual(now.gloss);
			expect(old.gloss).toBe(meaning);
			expect(old.preReformSource).toBe(printed);
		}
	});

	it.each([
		['«Сомнѣнье,', 'Сомненье'], ['смѣялася', 'смеялася'], ['счастіемъ', 'счастием'], ['смертію', 'смертию'], ['онъ-то', 'он-то'],
		['Поэтъ-мужчина', 'Поэт-мужчина'], ['зацѣлуетъ', 'зацелует'], ['ви-дѣ-нье', 'ви-де-нье'], ['видѣ́нье', 'виденье'],
	])('so does «%s»', (printed, modern) => {
		const old = word(printed);
		expect(old.cyrillic.replace(/[«,]/g, '').replace(/\u0301/g, '')).toBe(modern);
		expect(old.stressIndex).toBe(word(modern).stressIndex);
		expect(old.stressIndex).toBeGreaterThanOrEqual(0);
		expect(old.ipaDisplay).toBe(word(modern).ipaDisplay);
	});

	it('an accent printed on, or after, a ѣ marks its own syllable', () => {
		expect(word('дѣвица́').stressIndex).toBe(2);
		expect(word('вѣ́тры').stressIndex).toBe(0);
	});

	it('«Божія» and «Божіей» print the reviewed meaning of «божья», as do the forms beside them', () => {
		for (const w of ['Божія', 'божия', 'божья', 'Божіей', 'божией', 'божиим', 'божиих']) expect([word(w).gloss, word(w, 'fr').gloss], w).toEqual(['God’s, divine', 'de Dieu, divin']);
	});

	it('the card for «божья» offers no « maladie », and names each meaning once', () => {
		const card = (language: 'en' | 'fr') => word('божья', language).allDictEntries!.map((e) => cardReading(word('божья', language), e, language).parts.map((p) => p.text));
		expect(card('fr')).toEqual([['de Dieu, divin', 'divin']]);
		expect(card('en')).toEqual([["God's, divine"]]);
	});

	it('«бъ» and «жъ» after a hyphen are the particles «б» and «ж»', () => {
		for (const [printed, modern] of [['охотно-бъ', 'охотно-б'], ['видѣнье-жъ', 'виденье-ж']]) {
			const show = (text: string) => processText(text)[0].words.map((w) => [w.cyrillic, w.stressIndex, w.ipaDisplay]);
			expect(show(printed)).toEqual(show(modern));
		}
	});

	it('a word nobody knows keeps its printed letters, and so does one with only a ё or an accent to go by', () => {
		for (const w of ['сѣрень', 'брякѣлъ', 'мѣкрёлъ', 'большія']) expect(word(w).cyrillic).toBe(w);
		expect(word('сѣре́нь').preReformSource ?? null).toBeNull();
	});
});

describe('what a singer saved while «видѣнье» was kept as printed', () => {
	it('her own meaning stays on the word, and in her glossary', () => {
		const glosses = new Map([['0-0', 'a dream']]);
		expect(glossesStillAt(glosses, new Map([['0-0', 'видѣнье']]), () => word('видѣнье').cleanWord)).toBeNull();
		const stored = JSON.stringify({ version: 1, entries: [['form', 'печальнѣй', 'en', 'sadder']] });
		expect(parseGlossary(stored).get(glossaryKey(word('печальнѣй').lemma ?? '', word('печальнѣй').cleanWord, 'en'))).toBe('sadder');
	});

	it('its syllables stay on their notes, and gain the stress', () => {
		const queue = buildSlotQueue(processText('видѣнье'));
		const saved: PairingMap = Object.fromEntries(queue.map((s, i) => [`n${i}`, pairingFromSlot({ ...s, ipa: 'x', origin: { ...s.origin, word: 'видѣнье' } })]));
		expect(refreshPairings(saved, queue)).toEqual(Object.fromEntries(queue.map((s, i) => [`n${i}`, pairingFromSlot(s)])));
	});

	it('two words are still two words', () => {
		expect(isSameWord('онъто', 'онто')).toBe(true);
		expect(isSameWord('съел', 'сел')).toBe(false);
		expect(isSameWord('видѣнье', 'виденья')).toBe(false);
	});
});
