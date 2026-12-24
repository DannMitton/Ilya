/**
 * THE WORD CARD AND THE PRINTED LINE SAY THE SAME THING (lane 202). Every word of every library poem goes through `processText`;
 * the letters on its card, read together, must be the sounds on its line, and no Cyrillic letter may stand inside the IPA.
 *
 * Before lane 202, 129 words of the library failed it: ⟨х⟩ read [x] on the card and [ɣ] on the line before a voiced consonant
 * (знакомых бояр; Grayson 2012, p. 257), ⟨г⟩ read [x] and [xʲ] in лёгкие (p. 240), ⟨с⟩ read [s] and [z] in сгустится, and с/з kept a
 * sound of its own where the line had merged it into the next word (без жалоб; p. 236). In each kind the line was right.
 *
 * WHEN IT FAILS: the message names the poem, the word, its card, and its line. Settle which is right from Grayson, then find the
 * step that changed one and not the other: `log-assimilation.ts` (inside a word) or `voicing-log.ts` (across words).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary } from '@ilya/dictionary';
import { lookupBlurb, setBlurbData } from '@ilya/blurb';
import { processText } from '$lib/pipeline';
import type { WordStackData } from '$lib/types';

const DATA_DIR = join(__dirname, '../../static/data');
const json = (file: string) => JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8'));

beforeAll(() => {
	const dictionary: Record<string, any> = {};
	for (const file of json('dictionary-manifest.json').files)
		for (const line of readFileSync(join(DATA_DIR, file), 'utf8').split(/\r?\n/)) {
			if (!line.trim()) continue;
			try {
				const [word, entry] = JSON.parse(line);
				dictionary[word] = entry;
			} catch {
				/* skipped, as loader.ts skips it */
			}
		}
	setStressDictionary(dictionary);
	setGlossDictionary(dictionary);
	setSingerSupplement(json('singer-supplement.json'));
	setBlurbData(json('blurb-composer.json'));
});

const card = (w: WordStackData) => w.displayLog.map((e) => e.ipa ?? '').join('');
const line = (w: WordStackData) => (w.ipaContent ?? '').replace(/[ˈ ]/g, '');
const words = (text: string) => processText(text).flatMap((l) => l.words);
const letters = (w: WordStackData) => w.displayLog.map((e) => `${e.char}:${e.ipa ?? ''}`).join(' ');

describe('the word card agrees with the printed line', () => {
	it('in every word of the poem library', () => {
		const faults: string[] = [];
		let count = 0;
		for (const poem of json(json('dictionary-manifest.json').poemFiles[0]).entries)
			for (const w of words(poem.textModern)) {
				count++;
				if (card(w) !== line(w) || /[\u0400-\u04FF]/.test(line(w))) faults.push(`${poem.id} ${w.cyrillic} | ${letters(w)} | ${w.ipaContent}`);
			}
		expect(count).toBeGreaterThan(30_000);
		expect(faults).toEqual([]);
	}, 60_000);

	it('takes the line’s sound where the two used to differ', () => {
		expect(letters(words('знакомых бояр')[0])).toBe('з:z н:n а:ɑ к:k о:o м:m ы:ɨ х:ɣ');
		expect(letters(words('лёгкие')[0])).toBe('л:lʲ ё:o г:xʲ к:kʲ и:i е:jɪ');
		expect(letters(words('сгустится')[0])).toMatch(/^с:z г:ɡ у:u с:sʲ/);
		expect(letters(words('сорвавшись')[0])).toBe('с:s о:ɑ р:r в:v а:ɑ в:f ш:ʃ и:ɨ с:sʲ ь:');
	});

	it('gives a merged с or з no sound of its own, and names the cluster', () => {
		const [bez, zhalob] = words('без жалоб');
		expect(letters(bez)).toBe('б:bʲ е:ɪ з:');
		expect(letters(zhalob)).toMatch(/^ж:ʒː а:ɑ/);
		expect((lookupBlurb(bez.displayLog[2] as any).blurb as { en: string }).en).toContain('⟨зж⟩ merges into one long');
	});

	it('leaves the ⟨д⟩ of жду voiced after a merged с', () => {
		const zhdu = words('здесь жду')[1];
		expect(letters(zhdu)).toBe('ж:ʒː д:d у:u');
		expect(zhdu.displayLog[1].features.finalDevoicing).toBeUndefined();
	});

	it('prints no Cyrillic for a doubled refrain word, joined or hyphenated', () => {
		for (const text of ['Лёлилёли', 'Лёли-лёли']) for (const w of words(text)) expect(line(w)).not.toMatch(/[\u0400-\u04FF]/);
	});
});
