/**
 * A word's boundary and the Loupe's "Break after this word" read one unit (`text/syntactic-break-unit.ts`), so a word
 * leans on its neighbour in both or in neither (N.204, entry 3).
 */
import { describe, expect, it } from 'vitest';
import { processText } from './pipeline';

const boundaries = (text: string): (string | null)[] => processText(text)[0].words.map((w) => w.rightBoundary);

describe('which words lean on the next one', () => {
	it('the interjection «О» stands alone, and the preposition «о» leans', () => {
		expect(boundaries('О друг мой')[0]).toBe('soft');
		expect(boundaries('он пел о любви')[2]).toBe('clitic');
	});

	it('a word before an enclitic leans, and so does a host with its particle on a hyphen', () => {
		expect(boundaries('рад ли он')[0]).toBe('clitic');
		expect(boundaries('рад-ли он')[0]).toBe('clitic');
	});

	it('two whole words do not lean, and punctuation always stops the breath', () => {
		expect(boundaries('друг поёт')[0]).toBe('soft');
		expect(boundaries('друг, же он')[0]).toBe('hard');
	});
});
