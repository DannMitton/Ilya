/**
 * Lane 160, with the REAL compact dictionary the app loads: Ilya restores ⟨ё⟩
 * in words the dictionary also lists in a stressless е-spelling (ещё, чёрный,
 * зелёный, берёза, идёт, ёлка), and leaves true homographs (все/всё, небо/нёбо,
 * совершенный/совершённый) on their printed spelling.
 * Rule: packages/phonology/src/yo-restoration.ts.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary, CompactDictionary, compactDictionaryRecord } from '@ilya/dictionary';
import { processText } from '$lib/pipeline';
import type { YoToggle } from '$lib/types';

const DATA = join(__dirname, '../../static/data');
let reader: CompactDictionary;

beforeAll(() => {
	const manifest = JSON.parse(readFileSync(join(DATA, 'dictionary-manifest.json'), 'utf8'));
	const buf = readFileSync(join(DATA, manifest.compact.core.file));
	reader = CompactDictionary.open(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength));
	const dict = compactDictionaryRecord(reader);
	setStressDictionary(dict);
	setGlossDictionary(dict);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA, 'singer-supplement.json'), 'utf8')));
});
afterAll(() => {
	setStressDictionary({});
	setGlossDictionary({});
	setSingerSupplement({});
});

function word(text: string) {
	return processText(text)[0].words[0];
}

describe('ё restored over a stressless е-entry', () => {
	it.each([
		['еще', 'ещё', 'ji ˈʃʲʃʲo'],
		['черный', 'чёрный', 'ˈtʃʲor nɨj'],
		['зеленый', 'зелёный', 'zʲi ˈlʲo nɨj'],
		['береза', 'берёза', 'bʲi ˈrʲo zɑ'],
		['идет', 'идёт', 'i ˈdʲot'],
		['елка', 'ёлка', 'ˈjoɫ kɑ'],
	])('%s reads as %s', (printed, restored, ipa) => {
		const w = word(printed);
		expect(w.cyrillic).toBe(restored);
		expect(w.stressSource).toBe('yo-restored');
		expect(w.originalInput).toBe(printed);
		expect(w.yoAlternateForm).toBe(printed);
		expect(w.ipaDisplay).toBe(ipa);
	});

	it('the ⟨ё⟩ toggle on the restored letter switches it back to е', () => {
		const toggles = new Map<string, YoToggle>([['0-0-2', { source: 'user-override' } as YoToggle]]);
		const w = processText('еще', { yoToggles: toggles })[0].words[0];
		expect(w.cyrillic).toBe('еще');
		expect(w.stressSource).not.toBe('yo-restored');
	});

	it.each([
		['мед', 'мёд', 'ˈmʲot'],
		['лед', 'лёд', 'ˈlʲot'],
		['шел', 'шёл', 'ˈʃoɫ'],
		['днем', 'днём', 'ˈdʲɲom'],
		['клен', 'клён', 'ˈklʲon'],
		['звезд', 'звёзд', 'ˈzʲvʲost'], // the whole final cluster devoices (въезд /vjɛst/, Grayson p. 194)
		['шелковые', 'шёлковые', 'ˈʃoɫ kʌ vɨ jɪ'],
	])('%s, a Wiktionary alternative spelling, reads as %s', (printed, restored, ipa) => {
		const w = word(printed);
		expect(w.cyrillic).toBe(restored);
		expect(w.stressSource).toBe('yo-restored');
		expect(w.ipaDisplay).toBe(ipa);
	});

	it('keeps the case of a capitalized word', () => {
		expect(word('Еще').cyrillic).toBe('Ещё');
	});
});

describe('true homographs keep their printed spelling', () => {
	// The switch is the ⟨ё⟩ sigil on each ⟨е⟩ in the card's row of letters
	// (InspectorPanel.svelte, shouldShowYoSigil), so a word that keeps its ⟨е⟩
	// keeps its switch. все comes from the singer supplement.
	it.each(['все', 'небо', 'совершенный', 'всё', 'нёбо', 'слезы', 'звезды', 'сестры', 'ведро', 'берет', 'полет'])('%s stays as printed', (printed) => {
		const w = word(printed);
		expect(w.cyrillic).toBe(printed);
		expect(w.stressSource).not.toBe('yo-restored');
		expect(w.originalInput).toBeNull();
	});
});

describe('се stays се, glossed as the Church Slavonic «behold»', () => {
	it('keeps its spelling and its gloss', () => {
		const w = word('се');
		expect(w.cyrillic).toBe('се');
		expect(w.stressSource).not.toBe('yo-restored');
		expect(w.gloss).toBe('behold (Church Slavonic)');
		expect(processText('се', { language: 'fr' })[0].words[0].gloss).toBe('voici (slavon d’Église)');
	});
});

describe('the dictionary data behind the rule', () => {
	it('holds 676 stressless е-spellings that yield to a stressed ё-spelling', () => {
		// Measured 2026-12-16 on dictionary.core.70cf5a44.bin. A rebuilt
		// dictionary may move this number; check the new list, then update it.
		let n = 0;
		for (const key of reader.keys()) {
			if (!key.includes('ё')) continue;
			const i = key.indexOf('ё');
			if (key.indexOf('ё', i + 1) !== -1) continue;
			const e = reader.get(key.slice(0, i) + 'е' + key.slice(i + 1)) as { s?: number } | undefined;
			const y = reader.get(key) as { s?: number } | undefined;
			if (e && !Array.isArray(e) && e.s === -1 && y && !Array.isArray(y) && y.s !== -1) n++;
		}
		expect(n).toBe(676);
	});
});
