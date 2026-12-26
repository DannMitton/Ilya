import { describe, expect, it } from 'vitest';
import { stackActions } from './undo-actions';

describe('Undo and Redo in the Loupe’s header', () => {
	it('draws neither on empty stacks, and only the one that has something', () => {
		expect(stackActions(null, null, 'en')).toEqual([]);
		expect(stackActions(null, null, 'fr')).toEqual([]);
		expect(stackActions('syllable placed', null, 'en')).toEqual([
			{ kind: 'undo', verb: 'Undo', sentence: 'Undo: syllable placed' },
		]);
		expect(stackActions(null, 'syllable placed', 'en')).toEqual([
			{ kind: 'redo', verb: 'Redo', sentence: 'Redo: syllable placed' },
		]);
		expect(stackActions('F3 → G3', 'syllable placed', 'en').map((a) => a.kind)).toEqual([
			'undo',
			'redo',
		]);
		/* The French verb keeps the non-breaking space out of the word: the
		   ratified string is « Annuler : %s ». */
		expect(stackActions('syllable placed', null, 'fr')[0].verb).toBe('Annuler');
	});
});
