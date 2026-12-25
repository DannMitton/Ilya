import { describe, expect, it } from 'vitest';
import type { GuessedType } from './engine/type-guess';
import { heardSentence } from './heard-sentence';

const NAMES = { en: { soprano: 'soprano', 'mezzo-soprano': 'mezzo-soprano', contralto: 'contralto', tenor: 'tenor', baritone: 'baritone', 'bass-baritone': 'bass-baritone', bass: 'bass' }, fr: { soprano: 'soprano', 'mezzo-soprano': 'mezzo-soprano', contralto: 'contralto', tenor: 'ténor', baritone: 'baryton', 'bass-baritone': 'baryton-basse', bass: 'basse' } } as const;

describe('what Ilya says it heard (ratified by Dann 2026-12-25, 04:18 and 04:19 UTC)', () => {
	it('the guess, for one, two, and three types', () => {
		const say = (types: GuessedType[], l: 'en' | 'fr') => heardSentence({ kind: 'guess', types, key: 'k' }, undefined, l);
		expect(say(['bass'], 'en')).toBe('It looks like your resonances sit closest to a bass voice. You can declare a voice type anytime, or simply carry on without one.');
		expect(say(['bass'], 'fr')).toBe('Il semble que vos résonances se rapprochent le plus d’une voix de basse. Vous pouvez déclarer un type de voix en tout temps, ou simplement continuer sans en déclarer un.');
		expect(say(['baritone', 'bass'], 'en')).toContain('closest to a baritone or bass voice.');
		expect(say(['baritone', 'bass'], 'fr')).toContain('d’une voix de baryton ou de basse.');
		expect(say(['soprano', 'mezzo-soprano', 'tenor'], 'en')).toContain('a soprano, mezzo-soprano, or tenor voice.');
		expect(say(['soprano', 'mezzo-soprano', 'tenor'], 'fr')).toContain('d’une voix de soprano, de mezzo-soprano ou de ténor.');
	});
	it('the response, word for word', () => {
		const heard = { kind: 'differs', types: ['bass'], key: 'k' } as const;
		expect(heardSentence(heard, 'tenor', 'en')).toBe('It looks like your resonances sit closer to a bass voice than to the tenor you chose earlier. Range and timbre also shape a voice type, so please take this as friendly information to consider and discuss with your teacher.');
		expect(heardSentence(heard, 'tenor', 'fr')).toBe('Il semble que vos résonances se rapprochent davantage d’une voix de basse que de la voix de ténor que vous avez choisie plus tôt. L’étendue et le timbre façonnent aussi le type de voix\u00a0: voyez-y donc une information amicale, à considérer et à aborder lors de vos cours de chant.');
	});
	it('the response, for every type it can name as chosen, with two types heard', () => {
		const heard = { kind: 'differs', types: ['mezzo-soprano', 'tenor'], key: 'k' } as const;
		for (const [id, name] of Object.entries(NAMES.en)) expect(heardSentence(heard, id, 'en')).toContain(`a mezzo-soprano or tenor voice than to the ${name} you chose earlier.`);
		for (const [id, name] of Object.entries(NAMES.fr)) expect(heardSentence(heard, id, 'fr')).toContain(`d’une voix de mezzo-soprano ou de ténor que de la voix de ${name} que vous avez choisie plus tôt.`);
	});
});
