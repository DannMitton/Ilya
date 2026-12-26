/**
 * Brackets for everything Ilya prints or asks a singer to sing; slashes only where the text quotes Grayson's own form
 * (Dann, 2026-12-18 02:39 UTC). WHEN IT FAILS: a new line of IPA wears slashes. Write it in square brackets, unless the
 * sentence names the form as Grayson's; then add it to GRAYSON below.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
/** What a singer reads: no comments, script, style, or tags. */
const prose = (path: string): string =>
	read(path)
		.replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')
		.replace(/<[^>]+>/g, ' ');
/** Every slash form made of IPA letters, never a path. */
const slashed = (text: string): string[] =>
	[...text.matchAll(/(?<![\p{L}\p{M}\d./:])\/([a-zɑɛɪɨʌɔɡɣɫɲʃʒʲχːˈ ‿–]{1,40})\/(?![\p{L}/])/gu)].map((m) => m[1]);

/** Grayson's own forms in LEARN, in reading order, in each language. */
const GRAYSON = [
	'o', // "he writes /o/ in all transcriptions"
	'o', // his Appendix K, "The Story of /o/"
	'o', 'ɔ', // "Grayson transcribes this phoneme as /o/ rather than /ɔ/"
	'ɔ', // "Grayson explicitly excludes /ɔ/ as a notation option"
	'ˈtrɛ mo lo', // p. 350
	'lʲ', 'lʲ', // the passage quoted from p. 184
	// The consonant-deletion table, as pp. 243 and 246 print it. The silent letters are letters, ⟨т⟩, and wear no slashes.
	'sn', 'sʲnʲ', 'ˈstrɑ snɨj',
	'zn', 'zʲɲ', 'ˈpo znʌ',
	'sʲlʲ', 'ʃʲʃʲɑ ˈsʲlʲi vʌ',
	'sts', 'is ˈtsɑ',
	'nts', 'ɡɑ ˈɫɑn tsɨ',
	'rts', 'ˈsʲɛr tsɨ',
	'sʲːkʲ', 'mʌrk ˈsʲi sʲːkʲij',
	'ɲsʲkʲ', 'ɡɑ ˈɫɑɲ sʲkʲij',
	'nts', 'ˈson tsɨ',
	'stv', 'sʲtʲvʲ', 'ˈzdrɑ stvuj tʲɪ', // his чувство, /ˈtʃu stvʌ/, leaves out the ʲ he gives every other ⟨ч⟩
	'sʲkʲij', // the ruled line under the table: "The table ends голландский in /sʲkʲij/"
	'ˈru sʲkʲij', // p. 233
	'si ˈtʃʲɑs', 'se ˈtʃʲɑs', // p. 288
];

describe('brackets for Ilya, slashes for Grayson', () => {
	it('LEARN: every slash form is one the text gives as Grayson’s, in French and in English', () => {
		const learn = prose('./components/Reading/LearnContent.svelte');
		const english = learn.indexOf('{:else}');
		expect(english).toBeGreaterThan(0);
		const french = slashed(learn.slice(0, english));
		expect(slashed(learn.slice(english))).toEqual(GRAYSON);
		// French gives the passage from p. 184 twice: in Grayson's English, then translated.
		const quoted = GRAYSON.indexOf('lʲ');
		expect(french).toEqual([...GRAYSON.slice(0, quoted), 'lʲ', 'lʲ', ...GRAYSON.slice(quoted)]);
	});

	it.each(['./components/Reading/GuideContent.svelte', './components/Reading/LearnStressMap.svelte'])('%s has no slash form', (path) => {
		expect(slashed(prose(path))).toEqual([]);
	});

	it('the word card’s notes have no slash form', () => {
		const notes = [...read('../../../../data/blurb-composer.json').matchAll(/"template": "(.*)"/g)].map((m) => m[1]);
		expect(notes.length).toBeGreaterThan(100);
		expect(notes.flatMap(slashed)).toEqual([]);
		const inCode = read('../../../../packages/blurb/src/composer.ts').split('\n').filter((line) => /blurb: [`']/.test(line));
		expect(inCode.flatMap(slashed)).toEqual([]);
	});
});
