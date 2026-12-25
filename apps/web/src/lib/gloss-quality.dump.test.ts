/**
 * Lane 155 (gloss quality): dumps every poem-library word with its EN and FR page gloss, through the app's own
 * path. Runs only when DUMP_OUT is set: DUMP_OUT=/tmp/gloss-dump.tsv npx vitest run src/lib/gloss-quality.dump.test.ts
 * (DUMP_TEXT adds one extra text, poem id "dann"). Analysis scripts: scripts/gloss-quality/.
 */
import { it } from 'vitest';
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA_DIR } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';
import { loadWholeDictionary } from './shipped-dictionary.support';

it.runIf(!!process.env.DUMP_OUT)('dump every repertoire word, EN and FR page gloss', () => {
	const dict = loadWholeDictionary();
	const manifest = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8'));
	const poems = JSON.parse(readFileSync(join(DATA_DIR, manifest.poemFiles[0]), 'utf8')).entries as any[];
	const rows: string[] = [];
	const extra = process.env.DUMP_TEXT ? [{ id: 'dann', textModern: process.env.DUMP_TEXT }] : [];
	for (const poem of [...extra, ...poems]) {
		const text = poem.textModern ?? '';
		if (!text.trim()) continue;
		const en = processText(text, { language: 'en' });
		const fr = processText(text, { language: 'fr' });
		en.forEach((line, i) => line.words.forEach((w: any, j: number) => {
			const f: any = fr[i].words[j];
			const key = w.cleanWord.toLowerCase();
			const lk = w.lookupWord ?? key;
			const raw = dict[key] ?? dict[key.replace(/ё/g, 'е')];
			const one = Array.isArray(raw) ? raw[0] : raw;
			rows.push([poem.id, key, w.lemma ?? '', w.pos ?? (one?.p ?? ''), w.gloss ?? '', f.gloss ?? '', f.glossMachine ? 'T' : '', one ? (one.e ?? '') : '', one ? (one.f ?? '') : '', one ? (one.l ?? '') : '', one?.t ? 't' : '', one ? 'dict' : 'nodict', w.stressedCyrillic ?? '', w.stressSource ?? ''].map((x) => String(x).replace(/[\t\n]/g, ' ')).join('\t'));
		}));
	}
	writeFileSync(process.env.DUMP_OUT ?? '/tmp/gloss-dump.tsv', 'poem\tword\tlemma\tpos\tenPage\tfrPage\tfrT\te\tf\tl\tt\tindict\tstressed\tstressSource\n' + rows.join('\n'));
}, 300_000);
