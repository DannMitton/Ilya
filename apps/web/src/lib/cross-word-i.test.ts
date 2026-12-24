/**
 * Lane 159: ⟨и⟩ is [ɨ] at the start of a word after a hard final across a crossed word boundary (Grayson 2012, pp. 38,
 * 102-103, 131, 135; `cross-word-i.ts` in @ilya/phonology), and the conjunction и is unstressed (pp. 103, 254). Read off
 * processText with the real data loaded. The pins are Grayson's examples: к Ивану /k‿ɨ ˈvɑ nu/ and брат и сестра
 * /ˌbrɑt ɨ sʲɪ ˈstrɑ/ (p. 103), kept under reconstitution (p. 129). A break stops it (pp. 254-255, «меж нас и видел»).
 * WHEN IT FAILS: к Ивану prints [ki], or брать и, брат, и, or a placed break print [ɨ].
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary } from '@ilya/dictionary';
import { composeBlurb, setBlurbData } from '@ilya/blurb';
import { processText } from '$lib/pipeline';

const DATA = join(__dirname, '../../static/data');

beforeAll(() => {
	const dictionary: Record<string, any> = {};
	for (const f of ['dictionary.39ef7113-a.json', 'dictionary.39ef7113-b.json'])
		for (const line of readFileSync(join(DATA, f), 'utf8').split(/\r?\n/)) {
			if (!line.trim()) continue;
			try {
				const [w, e] = JSON.parse(line);
				if (e.e !== undefined || e.f !== undefined) e.g = { en: e.e || '', fr: e.f || '' };
				dictionary[w] = e;
			} catch {
				/* a malformed line is skipped, as the loader skips it */
			}
		}
	setStressDictionary(dictionary);
	setGlossDictionary(dictionary);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA, 'singer-supplement.json'), 'utf8')));
	setBlurbData(JSON.parse(readFileSync(join(DATA, 'blurb-composer.json'), 'utf8')));
}, 60_000);

const ipa = (text: string, options = {}) => processText(text, options)[0].words.map((w) => w.ipaDisplay).join(' ');

describe('и after a hard final, across the word boundary', () => {
	it.each([
		['к Ивану', '→ kɨ ˈvɑ nu'],
		['от Ивана', '→ ɑt ɨ ˈvɑ nɑ'],
		['в игре', '→ vɨɡ ˈrʲɛ'],
		['с Иваном', '→ sɨ ˈvɑ nʌm'],
		['из Италии', '→ iz ɨ ˈtɑ lʲi ji'],
		['в Италии', '→ vɨ ˈtɑ lʲi ji'],
		['с Ильёй', '→ sɨ ˈlʲjoj'],
		['уж и', 'ˈuʃ ɨ'],
		['кот ищет', 'ˈkot ˈɨ ʃʲʃʲɪt'],
	])('%s', (text, expected) => {
		expect(ipa(text)).toBe(expected);
	});

	it('брат и сестра: the conjunction is [ɨ] and unstressed (p. 103)', () => {
		expect(ipa('брат и сестра')).toBe('ˈbrɑt ɨ sʲɪst ˈrɑ');
	});
});

describe('where и stays [i]', () => {
	it.each([
		['брать и сестра', 'a soft final', 'ˈbrɑtʲ i sʲɪst ˈrɑ'],
		['брат, и сестра', 'punctuation', 'ˈbrɑt i sʲɪst ˈrɑ'],
		['брат # и сестра', 'a placed break (the page shows the #)', 'ˈbrɑt# i sʲɪst ˈrɑ'],
		['мой Иван', 'a final [j]', 'ˈmoj i ˈvɑn'],
		['вода и', 'a final vowel', 'vɑ ˈdɑ i'],
	])('%s (%s)', (text, _why, expected) => {
		expect(ipa(text)).toBe(expected);
	});

	it('a line end the music does not cross', () => {
		expect(processText('брат\nи сестра')[1].words[0].ipaDisplay).toBe('i');
	});
});

describe('the conjunction и', () => {
	it('is unstressed alone', () => {
		expect(ipa('и')).toBe('i');
	});
	it('keeps the stress the singer gives it', () => {
		const userStressOverrides = new Map([['0-1', { stressIndex: 0, stressSource: 'user-tap' }]]);
		expect(ipa('брат и сестра', { userStressOverrides })).toBe('ˈbrɑt ˈɨ sʲɪst ˈrɑ');
	});
});

describe('what the word card reads', () => {
	it('keeps [ɨ] under reconstitution (p. 129) and logs the ⟨и⟩ as the cross-word rule', () => {
		const w = processText('к Ивану')[0].words.find((x) => x.cleanWord === 'Ивану')!;
		expect(w.ipaReconstituted).toContain('ɨ');
		const entry = w.result.transcriptionLog.find((e: any) => e.char.toLowerCase() === 'и')!;
		expect(entry.ipa).toBe('ɨ');
		const blurb = composeBlurb(entry as any)!.blurb as { en: string; fr: string };
		expect(blurb.en).toContain('joins the next word in legato');
		expect(blurb.fr).toContain('s’enchaîne legato');
	});
	it('marks nothing on a final consonant that did not change (кот из дома: из takes [ɨ] and keeps its [z])', () => {
		const w = processText('кот из дома')[0].words[1];
		expect(w.ipaContent).toBe('ɨz');
		expect(w.result.transcriptionLog.find((e: any) => e.char === 'з')!.ipa).toBe('z');
	});
});
