import { describe, expect, it } from 'vitest';
import { heardSentence } from './heard-sentence';

describe('what Ilya says it heard', () => {
	it('fills one, two, or three types in both languages', () => {
		const three = { kind: 'guess', types: ['soprano', 'mezzo-soprano', 'tenor'], key: 'none>soprano' } as const;
		expect(heardSentence({ kind: 'guess', types: ['bass'], key: 'none>bass' }, undefined, 'en')).toContain('closest to a bass voice.');
		expect(heardSentence({ kind: 'guess', types: ['bass'], key: 'none>bass' }, undefined, 'fr')).toContain('d’une voix de basse.');
		expect(heardSentence(three, undefined, 'en')).toContain('a soprano, mezzo-soprano, or tenor voice.');
		expect(heardSentence(three, undefined, 'fr')).toContain('d’une voix de soprano, de mezzo-soprano ou de ténor.');
	});
	it('names the chosen type and the one heard', () => {
		const heard = { kind: 'differs', types: ['mezzo-soprano', 'tenor'], key: 'bass>tenor-mezzo' } as const;
		expect(heardSentence(heard, 'bass', 'en')).toMatch(/^You chose bass, .* a mezzo-soprano or tenor voice\./);
		expect(heardSentence(heard, 'bass', 'fr')).toMatch(/^Vous avez choisi basse, .* d’une voix de mezzo-soprano ou de ténor\./);
	});
	it('leaves no token unfilled', () => {
		for (const l of ['en', 'fr'] as const) expect(heardSentence({ kind: 'differs', types: ['bass'], key: 'soprano>bass' }, 'soprano', l)).not.toContain('{');
	});
});
