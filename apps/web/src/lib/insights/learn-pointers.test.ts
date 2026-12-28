/** The pointers from INSIGHTS to LEARN (lane 197): the headings are LEARN's own, each passage is named once, and the link opens it. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { VOWELS } from '$lib/voice/engine/types';
import { runsText } from './acoustic-event-text';
import { learnPointers, PASSAGES, VOWEL_PASSAGE } from './learn-pointers';
import SingerBlock from './SingerBlock.svelte';

const learn = readFileSync('src/lib/components/Reading/LearnContent.svelte', 'utf8');

describe('the passages', () => {
	it('carry LEARN\'s own headings, French then English, word for word', () => {
		for (const [id, heading] of Object.entries(PASSAGES)) {
			const printed = [...learn.matchAll(new RegExp(`<h[2-5] id="${id}"[^>]*>(.*?)</h[2-5]>`, 'g'))].map((m) => m[1].replace(/<[^>]+>/g, ''));
			expect(printed, id).toEqual([heading.fr, heading.en]);
		}
	});
	it('serve all ten vowels', () => {
		expect(VOWELS.filter((v) => !VOWEL_PASSAGE[v])).toEqual([]);
	});
});

describe('the pointers', () => {
	it('name each passage once a song, with the vowels it serves', () => {
		const p = learnPointers('en');
		expect(runsText(p.forVowels(['i', 'o', 'u'])!)).toBe('For more on [i] and [u], see “Stressed Vowels” in LEARN.');
		expect(p.forVowels(['ɛ'])).toBeNull();
		expect(runsText(p.forVowels(['i', 'o'])!)).toBe('For more on [o], see “A note on [o]” in LEARN.');
		expect(runsText(p.forCluster()!)).toBe('For more on soft consonants in clusters, see “Regressive Palatalization in Clusters” in LEARN.');
		expect(p.forCluster()).toBeNull();
	});
	it('drop the heading\'s full stop inside the sentence, and keep the French spaces', () => {
		expect(runsText(learnPointers('fr').forVowels(['ɪ'])!)).toBe('Pour en savoir plus sur [ɪ], voyez «\u00a0⟨е⟩ et ⟨я⟩ se réduisent vers [ɪ]\u00a0» dans les LEÇONS.');
	});
	it('are drawn as a link on the heading alone, to its anchor', () => {
		const block = { kind: 'event', paragraphs: [learnPointers('en').forVowels(['o'])!] };
		const html = render(SingerBlock, { props: { block, language: 'en', width: 600 } as never }).body;
		expect(html).toMatch(/<a class="learn-link[^"]*" href="#learn-u3-note-o">.*?A note on .*?\[o\].*?<\/a>/);
		expect(html.match(/<a /g)).toHaveLength(1);
	});
});
