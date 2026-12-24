/** The IPA keyboard prototype: a singer's sound changes one letter and nothing else (design thread, 2026-12-24). */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA_DIR, loadRealDictionary } from '../french-gloss-repertoire.measure';
import { processText } from '../pipeline';
import { EXAMPLES, LETTER_SOUNDS } from './keys';

const read = (text: string, edits: [string, string][] = []) => processText(text, { language: 'en', soundEdits: new Map(edits) })[0].words;

describe('a sound the singer changed', { timeout: 60_000 }, () => {
	beforeAll(() => loadRealDictionary(), 60_000);

	it('changes one letter of one word, and keeps the engine’s own sound beside it', () => {
		const [, w, next] = read('Средь шумного бала', [['0-1-6', 'ɑ']]);
		expect(w.ipaDisplay).toBe('ˈʃum nʌ vɑ');
		expect((w.displayLog[6].features as any).byHand).toBe('ʌ');
		expect(next.ipaDisplay).toBe('ˈbɑ ɫɑ');
	});

	it('gives a silent letter a sound, and a sounded letter silence', () => {
		expect(read('солнце', [['0-0-2', 'ɫ']])[0].ipaDisplay).toBe('ˈsoɫn tsɨ');
		expect(read('поэт', [['0-0-0', '']])[0].ipaDisplay).not.toContain('p');
	});

	it('is left alone by reconstitution, which still opens the vowels the singer did not touch', () => {
		const w = read('шумного', [['0-0-4', 'ʌ'], ['0-0-6', 'o']])[0];
		expect(w.ipaReconstituted).toBe('ˈʃum nɑ vo');
	});

	it('every example word carries its sound at the letter the keys point to', () => {
		for (const [sound, [word, at]] of Object.entries(EXAMPLES)) expect([word, read(word)[0].displayLog[at]?.ipa]).toEqual([word, sound]);
	});

	it('every letter’s keys hold what the engine writes for it, over the poem library, and an edit lands', () => {
		const man = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8'));
		const poems = JSON.parse(readFileSync(join(DATA_DIR, man.poemFiles[0]), 'utf8')).entries as { textModern?: string }[];
		const missing = new Map<string, string>();
		let letters = 0, landed = 0;
		const failed = new Map<string, number>();
		for (const p of poems.filter((_, i) => i % 5 === 0)) {
			const base = processText(p.textModern ?? '', { language: 'en' });
			// one edit per word: a letter picked by the word's place, given a sound no letter has
			const edits = new Map<string, string>();
			for (const l of base) for (const w of l.words) {
				if (w.latin || !w.displayLog?.length) continue;
				for (const e of w.displayLog) if (Array.from(e.char).length === 1 && !(LETTER_SOUNDS[e.char.toLowerCase()] ?? []).includes((e.ipa ?? '').replace(/^–$/, ''))) missing.set(`${e.char}→${e.ipa}`, w.cleanWord);
				const n = Math.floor(((l.lineNumber * 7 + w.wordIndex * 3) % 97) / 97 * w.displayLog.length);
				edits.set(`${w.lineIndex}-${w.wordIndex}-${w.displayLog.slice(0, n).reduce((a, e) => a + Array.from(e.char).length, 0)}`, 'ŋ');
			}
			const after = processText(p.textModern ?? '', { language: 'en', soundEdits: edits });
			for (const k of edits.keys()) {
				const [li, wi] = k.split('-').map(Number);
				letters++;
				if (after[li].words[wi].ipaContent.includes('ŋ')) landed++;
				else failed.set(after[li].words[wi].cleanWord, 1);
			}
		}
		expect([...missing.keys()].filter((k) => !/ё$|^г→h|^и→ʌ/.test(k))).toEqual([]);
		expect(landed / letters).toBeGreaterThan(0.95);
	}, 120000);
});
