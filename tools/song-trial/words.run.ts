/** Song trial: every text in TRIAL_TEXTS (JSON, id to text) through the app's own processText, dictionary and homographs loaded.
 * Writes every word's fields to TRIAL_OUT. Not a gate. Run:
 *   TRIAL_TEXTS=texts.json TRIAL_OUT=out.json pnpm --filter @ilya/web exec vitest run --config ../../tools/song-trial/vitest.config.ts */
import { test } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installHomographEntries } from '$lib/loader';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary } from '@ilya/dictionary';
import { processText } from '$lib/pipeline';
const data = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data');
test('words', () => {
	const manifest = JSON.parse(readFileSync(path.join(data, 'dictionary-manifest.json'), 'utf8'));
	const d: Record<string, any> = {};
	for (const f of manifest.files as string[])
		for (const line of readFileSync(path.join(data, f), 'utf8').split(/\r?\n/)) {
			if (!line.trim()) continue;
			const [w, e] = JSON.parse(line);
			if (e.e !== undefined || e.f !== undefined) e.g = { en: e.e || '', fr: e.f || '' };
			d[w] = e;
		}
	setStressDictionary(d);
	setGlossDictionary(d);
	setSingerSupplement(JSON.parse(readFileSync(path.join(data, 'singer-supplement.json'), 'utf8')));
	installHomographEntries(d, JSON.parse(readFileSync(path.join(data, 'homographs.json'), 'utf8')));
	const texts = JSON.parse(readFileSync(process.env.TRIAL_TEXTS!, 'utf8')) as Record<string, string>;
	const out: Record<string, unknown> = {};
	for (const [id, t] of Object.entries(texts)) {
		try { out[id] = processText(t); } catch (e) { out[id] = { fault: String((e as Error).stack) }; }
	}
	writeFileSync(process.env.TRIAL_OUT!, JSON.stringify(out, (k, v) => (v instanceof Map ? Object.fromEntries(v) : v)));
});
