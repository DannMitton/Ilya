/** The word card groups its letters by syllable: the т of ничто stands with -то and the н of конечно with -но (`pair-syllables.ts`). */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';

beforeAll(() => loadRealDictionary());

/** The card's letters, a bar between syllables. */
function card(text: string): string {
	const log = processText(text, { language: 'en' })[0].words[0].displayLog;
	return log.map((e, i) => (i > 0 && e.syllableIndex !== log[i - 1].syllableIndex ? '|' : '') + e.char).join('');
}

describe('the card divides чт and чн where the word does', () => {
	it.each(['нич|то', 'ко|неч|но', 'скуч|но', 'скуч|ный', 'на|роч|но', 'я|ич|ни|ца'])('%s', (divided) => {
		expect(card(divided.replaceAll('|', ''))).toBe(divided);
	});
	it('keeps the pair together inside one syllable, and leaves the other clusters as they were', () => {
		expect(card('чтобы')).toBe('что|бы');
		expect(card('отца')).toBe('о|тца');
	});
});
