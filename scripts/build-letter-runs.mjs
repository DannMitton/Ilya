/**
 * Writes `apps/web/src/lib/omr/words/letter-runs.json`: the three-letter runs of Russian spelling, counted over every word of the dictionary
 * (`data/dictionary.*-a.json` and `-b.json`, one JSON pair to a line). `^` is a word's start, and `$` its end; ё is counted as е.
 *
 * `misread-vowels.ts` asks it one question: is this run one that Russian words have? A run in 15 words or fewer of the 943,106 is
 * taken as one they do not have. MEASURED 2026-12-24: the misread letters of 14 test scans stand in runs of 0 to 14 words
 * («быющемся» 0, «сльшу» 14); the right but rare words of the 327 library poems that one changed letter would make another word stand
 * in runs of 22 and up («темь» 22, «крепь» 35), but for one name, «Паоло».
 *
 * The runs are a bit each, in the order of `LETTERS`, in base 64. Run it again when the dictionary changes: node scripts/build-letter-runs.mjs
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const LETTERS = '^$абвгдежзийклмнопрстуфхцчшщъыьэюя';
const MOST = 15;
const root = new URL('../', import.meta.url);
const words = new Set();
for (const file of readdirSync(new URL('data/', root)).filter((f) => /^dictionary\.[0-9a-f]+-[ab]\.json$/.test(f))) {
	for (const line of readFileSync(new URL(`data/${file}`, root), 'utf8').split('\n')) {
		if (!line.startsWith('["')) continue;
		const word = line.slice(2, line.indexOf('"', 2)).toLowerCase().replaceAll('ё', 'е');
		if (/^[а-я]+$/.test(word)) words.add(word);
	}
}
const count = new Uint32Array(LETTERS.length ** 3);
for (const word of words) {
	const at = [...`^${word}$`].map((c) => LETTERS.indexOf(c));
	const runs = new Set();
	for (let i = 0; i + 2 < at.length; i++) runs.add((at[i] * LETTERS.length + at[i + 1]) * LETTERS.length + at[i + 2]);
	for (const r of runs) count[r]++;
}
const bits = Buffer.alloc(Math.ceil(count.length / 8));
count.forEach((n, r) => {
	if (n > MOST) bits[r >> 3] |= 1 << (r & 7);
});
writeFileSync(new URL('apps/web/src/lib/omr/words/letter-runs.json', root), `${JSON.stringify({ letters: LETTERS, runs: bits.toString('base64') })}\n`);
console.log(`${words.size} words, ${count.filter((n) => n > MOST).length} runs`);
