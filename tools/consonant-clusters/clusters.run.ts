/**
 * HOW OFTEN THE CLUSTER NOTE FIRES, AND THE RESEARCH COLUMN (lane 197). Reads poems of `tools/poems/library.json` through *Ilya*'s own pipeline
 * and `insights/clusters.ts`, prints how many clusters a poem holds at three, four, and five consonants, and writes one row per cluster to
 * `out/clusters.csv`.
 *
 * THE MEASURE IS UNVALIDATED AND PRINTS NOWHERE IN THE APP (Dann's evening of 2026-10-26: a silent column until it passes a test against known
 * answers). For each pair of neighbours it takes the distance between their places of articulation and counts each change between hard and soft.
 * Places: Orzechowska and Dziubalska-Kołaczyk 2022, Table 1 (bilabial 1.0, labiodental 1.5, alveolar 2.0, post-alveolar 2.5, palatal 3.0,
 * velar 3.3). Dental and alveolar share 2.0 here, which is this lane's simplification, not the authors'.
 *
 * Run from the repository root:
 *   pnpm --filter @ilya/web exec vitest run --config ../../tools/consonant-clusters/vitest.config.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { loadShippedDictionary } from '$lib/shipped-dictionary.support';
import { processText } from '$lib/pipeline';
import { buildSlotQueue } from '$lib/score/pairings';
import { consonantClusters } from '$lib/insights/clusters';
import type { SungSyllable } from '$lib/analysis/sung-syllables';

const here = path.dirname(fileURLToPath(import.meta.url));
/** The library is sampled evenly, down to no fewer than this many poems. */
const SAMPLE = 164;

const PLACE: Record<string, number> = { p: 1, b: 1, m: 1, f: 1.5, v: 1.5, t: 2, d: 2, s: 2, z: 2, n: 2, l: 2, 'ɫ': 2, r: 2, 'ʃ': 2.5, 'ʒ': 2.5, j: 3, 'ɲ': 3, k: 3.3, 'ɡ': 3.3, x: 3.3, 'ɣ': 3.3 };
const place = (sound: string) => PLACE[sound.replace(/[ʲː͡]/gu, '').slice(-1)];
const soft = (sound: string) => /[ʲɲj]/u.test(sound);

function measure(sounds: readonly string[]): { travel: number; softChanges: number } {
	let travel = 0;
	let softChanges = 0;
	for (let k = 1; k < sounds.length; k++) {
		travel += Math.abs(place(sounds[k]) - place(sounds[k - 1]));
		if (soft(sounds[k]) !== soft(sounds[k - 1])) softChanges++;
	}
	return { travel, softChanges };
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

it('measures the poem library', () => {
	loadShippedDictionary();
	const library = JSON.parse(readFileSync(path.join(here, '../poems/library.json'), 'utf8')) as { entries: Record<string, { title: string; textEdition?: string }> };
	const all = Object.values(library.entries).filter((e) => e.textEdition);
	const step = Math.max(1, Math.floor(all.length / SAMPLE));
	const poems = all.filter((_, k) => k % step === 0);
	const rows = ['title,words,ipa,consonants,place travel (unvalidated),hard-soft changes'];
	const counts: Record<number, number[]> = { 3: [], 4: [], 5: [] };
	const syllables: number[] = [];
	for (const poem of poems) {
		const queue = buildSlotQueue(processText(poem.textEdition!));
		const words = new Map<string, { text: string }>();
		const sung: SungSyllable[] = queue.map((s, k) => {
			const key = `${s.origin.lineIndex}-${s.origin.wordIndex}`;
			if (!words.has(key)) words.set(key, { text: s.origin.word });
			const next = queue[k + 1];
			return { eventId: String(k), measureIndex: s.origin.lineIndex, order: k, ipa: s.ipa || null, word: words.get(key)!, breakAfter: /[.,;:!?…–—()«»„“”"]/u.test(s.cyrillic) || next?.origin.lineIndex !== s.origin.lineIndex };
		});
		syllables.push(sung.length);
		for (const min of [3, 4, 5]) counts[min].push(consonantClusters(sung, min).length);
		for (const c of consonantClusters(sung)) {
			const m = measure(c.sounds);
			expect(Number.isFinite(m.travel), c.ipa).toBe(true);
			rows.push([`"${poem.title.replaceAll('"', '""')}"`, c.words.join(' '), c.ipa, c.sounds.length, m.travel.toFixed(1), m.softChanges].join(','));
		}
	}
	mkdirSync(path.join(here, 'out'), { recursive: true });
	writeFileSync(path.join(here, 'out/clusters.csv'), rows.join('\n') + '\n');
	const lines = [`${poems.length} poems, median ${median(syllables)} syllables`];
	for (const min of [3, 4, 5]) lines.push(`${min} or more: median ${median(counts[min])}, most ${Math.max(...counts[min])}, none in ${counts[min].filter((n) => n === 0).length}`);
	writeFileSync(path.join(here, 'out/summary.txt'), lines.join('\n') + '\n');
});
