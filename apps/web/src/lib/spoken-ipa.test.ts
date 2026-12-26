/**
 * Rulings file, row 60: IPA said in words. The names, the shapes the engine and the notation switches print, and the marks on
 * LEARN and the GUIDE as they render: in both languages, no IPA is left with no words, and each mark speaks its page's language.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { applyNotationPreferences } from '@ilya/phonology';
import { t, type Language } from '$lib/i18n';
import { markIpa, sayInText, sayIpa, spokenIpa, spokenRuns } from './spoken-ipa.js';
import { processText } from './pipeline';
import { loadShardDictionary } from './shipped-dictionary.support';
import SpokenIpa from './components/SpokenIpa.svelte';
import LearnContent from './components/Reading/LearnContent.svelte';
import GuideContent from './components/Reading/GuideContent.svelte';

const both = (ipa: string) => [sayIpa(ipa, 'en'), sayIpa(ipa, 'fr')];

describe('sayIpa', () => {
	it('names the ten vowels as Dann ratified them (i18n vowel.name.*)', () => {
		for (const v of 'ieɪɨɛaɑʌou') for (const l of ['en', 'fr'] as const) expect(sayIpa(v, l)).toBe(t(`vowel.name.${v}`, l));
	});
	it('says a word: sounds, syllables, and the stressed vowel', () => {
		expect(both('ˈpomʲ ɲu')).toEqual(['p, stressed Russian-o, soft m; soft n, cardinal-u', 'p, o russe accentué, m mou; n mou, u cardinal']);
		expect(both('ˈsʲɛr tsɨ')).toEqual(['soft s, stressed open-e, r; ts, velar-i', 's mou, e ouvert accentué, r; ts, i vélaire']);
		expect(both('ˈʃʲʃʲɑsʲ tʲjɪ')).toEqual(['long soft sh, stressed dark-a, soft s; soft t, yod, smallcaps-i', 'ch mou long, a sombre accentué, s mou; t mou, yod, i petite capitale']);
	});
	it('says a sound alike in either notation of CONTROLS', () => {
		for (const [a, b] of [['ʃʲʃʲ', 'ʃʲː'], ['ɲ', 'nʲ'], ['ss', 'sː'], ['tts', 'tːs'], ['tʃʃ', 'tʃː'], ['dʒʒ', 'dʒː'], ['tʲtʃʲ', 'tʲːʃʲ'], ['tʲtʲsʲ', 'tʲːsʲ']]) expect(both(a)).toEqual(both(b));
		expect(both('tts')).toEqual(['long ts', 'ts long']);
	});
	it('keeps two different consonants apart, and a long one split by a syllable as two', () => {
		expect(sayIpa('ttʲ', 'en')).toBe('t, soft t');
		expect(sayIpa('ˈvɑn nɑ', 'en')).toBe('v, stressed dark-a, n; n, dark-a');
		expect(sayIpa('ntst', 'en')).toBe('n, ts, t');
	});
	it('reads brackets, slashes, a typed #, and a lone sign', () => {
		expect(both('[ɨ]')).toEqual(['velar-i', 'i vélaire']);
		expect(both('ˈsɫux#')).toEqual(['s, hard l, stressed cardinal-u, kh; break', 's, l dur, u cardinal accentué, kh; frontière']);
		expect(both('[ʲ]')).toEqual(['superscript j', 'yod en exposant']);
	});
	it('gives back null for what is not IPA', () => {
		for (const s of ['', '→', '[sic]', '[C]', '3', 'помню']) expect(sayIpa(s, 'en')).toBeNull();
	});
	it('calls consonants alone hard or soft, and vowels alone bright or dark (Dann 2026-12-26)', () => {
		const names = (sounds: string) => [...sounds].flatMap((s) => [...both(s), ...both(`${s}ː`)]).join(' ');
		expect(names('ieɪɨɛaɑʌouəɔ')).not.toMatch(/\b(hard|soft|dure?|mou|molle)\b/);
		expect(names('bpvfdtɡkzsʒʃxɣlɫmnɲrjʎχʁh')).not.toMatch(/\b(dark|bright|sombre|clair)\b/);
		expect(both('ɫ')).toEqual(['hard l', 'l dur']);
	});
	it('never calls a vowel soft', () => {
		expect(sayIpa('ɑʲ', 'en')).toBeNull();
	});
});

describe('the engine’s own transcriptions', () => {
	const data = (f: string) => readFileSync(join(__dirname, '../../static/data', f), 'utf8');
	const manifest = JSON.parse(data('dictionary-manifest.json'));
	beforeAll(loadShardDictionary, 60_000);

	it('all have words, over the poem library, in every notation', () => {
		const unsaid = new Set<string>();
		let words = 0;
		const alt = { reducedVowel: true, shcha: true, palatalNasal: true, geminate: true } as never;
		for (const e of JSON.parse(data(manifest.poemFiles[0])).entries as { textModern: string }[])
			for (const line of processText(e.textModern))
				for (const w of line.words)
					for (const ipa of [w.ipaDisplay, w.ipaContent, w.ipaReconstituted, w.ipaOwnReconstituted]) {
						if (!ipa || /[→←]/.test(ipa)) continue;
						words++;
						if (!sayIpa(ipa, 'en') || !sayIpa(applyNotationPreferences(ipa, alt, true), 'fr')) unsaid.add(ipa);
					}
		expect(words).toBeGreaterThan(10_000);
		expect([...unsaid]).toEqual([]);
	}, 300_000);
});

describe('IPA in prose', () => {
	it('finds brackets and slashes, and leaves the rest', () => {
		expect(sayInText('Display [ə] instead', 'en')).toBe('Display schwa instead');
		expect(spokenRuns('le /o/ russe', 'fr').map((r) => r.text)).toEqual(['le ', '/o/', ' russe']);
		for (const s of ['and/or/if', 'https://a.b/o/i', '[sic]', '[1]']) expect(spokenRuns(s, 'en')).toEqual([{ text: s, said: null }]);
	});
	it('marks a <code>, a bracket, and a letter in bold; attributes, expressions, and scripts stay', () => {
		expect(markIpa('<code class="x">[ɨ]</code> [i]', 'en')).toBe('<code class="x" data-said="velar-i"><span aria-hidden="true">[ɨ]</span></code> <span data-said="cardinal-i"><span aria-hidden="true">[i]</span></span>');
		expect(markIpa('[ˈpʲ<strong>a</strong>tʲ]', 'en')).toBe('<span data-said="soft p, stressed bright-a, soft t"><span aria-hidden="true">[ˈpʲ<strong>a</strong>tʲ]</span></span>');
		for (const s of ['<img alt="[i]" />', "{x ? '[i]' : { a: '[u]' }}", '<script>const a = [i];</script>', '<!-- [i] -->']) expect(markIpa(s, 'en')).toBe(s);
	});
	it('marks LEARN’s tables: a drill, and an older sign beside today’s', () => {
		expect(markIpa('<td>iːtʲi</td>', 'en')).toContain('data-said="long cardinal-i, soft t, cardinal-i"');
		expect(markIpa('<td>ᶈ → pʲ, ᶇ → ɲ</td>', 'fr')).toContain('data-said="p à crochet, p mou; n à crochet, n mou"');
	});
	it('speaks each branch’s language', () => {
		const code = "{#if language === 'fr'}{#if x}[i]{/if}[e]{:else}[a]{/if}";
		const out = (spokenIpa(/L/).markup as (o: { content: string; filename: string }) => { code: string })({ content: code, filename: 'L' }).code;
		expect([...out.matchAll(/data-said="([^"]*)"/g)].map((m) => m[1])).toEqual(['i cardinal', 'e fermé', 'bright-a']);
	});
});

describe('SpokenIpa', () => {
	const body = (props: { text: string; language: Language; kind?: 'ipa' | 'prose' | 'line' }) => render(SpokenIpa, { props }).body.replace(/<!--.*?-->/gs, '');
	it('says the IPA of ANALYSIS’s closed line, and leaves its count of words', () => {
		expect(body({ text: 'да · ˈdɑ', language: 'en', kind: 'line' })).toBe('<span lang="ru">да</span> · <span data-said="d, stressed dark-a"><span aria-hidden="true">ˈdɑ</span></span>');
		expect(body({ text: '3 to verify', language: 'en', kind: 'line' })).toBe('3 to verify');
	});
});

describe.each([['LEARN', LearnContent], ['the GUIDE', GuideContent]] as const)('%s as it renders', (_, Content) => {
	it.each(['en', 'fr'] as const)('leaves no IPA with no words, and speaks one language (%s)', (language) => {
		const html = render(Content as never, { props: { language } as never }).body.replace(/<!--[\s\S]*?-->/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '');
		const said = [...html.matchAll(/data-said="([^"]*)"/g)].map((m) => m[1]);
		expect(said.length).toBeGreaterThan(20);
		expect(said.filter((s) => (language === 'en' ? /\bmou\b|vélaire|fermé/ : /\bsoft\b|velar|close/).test(s))).toEqual([]);
		const text = html.replace(/<(\w+)[^>]*data-said="[^"]*"[^>]*><span aria-hidden="true">[\s\S]*?<\/span><\/\1>/g, '').replace(/<[^>]*>/g, '');
		expect([...text.matchAll(/.{0,20}[ɪɨɛɑʌəɔʃʒɫɲɡʲˈ].{0,20}/g)].map((m) => m[0])).toEqual([]);
	});
});
