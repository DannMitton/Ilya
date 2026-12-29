/** withOwnSyllables: a melisma ends where the next printed syllable starts, even under one curve (Dann, 2026-12-28). */
import { describe, expect, it } from 'vitest';
import { withOwnSyllables } from './note-reading';
import type { NotePlace, Token } from './underlay-seat';

const SPACE = 10;
/** Notes 40 pixels apart; `~` is a later note of a slur. */
const notes = (marks: string): NotePlace[] => [...marks].map((m, id) => ({ id, x: id * 40, bar: 1, tiedInto: false, inSlur: m === '~' }) as NotePlace);
const under = (text: string, note: number): Token => ({ text, x0: note * 40 - 8, x1: note * 40 + 8 });
const slurred = (marks: string, tokens: Token[]) => withOwnSyllables(notes(marks), tokens, SPACE).map((n) => (n.inSlur ? '~' : 'o')).join('');

describe('withOwnSyllables', () => {
	it('gives each slurred note its own syllable where each has one: the curve is phrasing', () => {
		expect(slurred('o~~', [under('зем', 0), under('ля', 1), under('хлад', 2)])).toBe('ooo');
	});

	it('starts a new syllable in the middle of a curve, and the melisma goes on around it', () => {
		expect(slurred('o~~~', [under('встре', 0), under('пе', 2)])).toBe('o~o~');
	});

	it('leaves the melisma whole where its one syllable stands nearer a later note', () => {
		expect(slurred('oo~~', [under('ты', 0), under('мо', 2)])).toBe('oo~~');
	});

	it('asks for a syllable under the same slur, not under the one before', () => {
		expect(slurred('o~o~', [under('да', 0), under('ты', 3)])).toBe('o~o~');
	});

	it('takes no hyphen for a syllable, and no syllable that stands far from the note', () => {
		expect(slurred('o~', [under('да', 0), under('-', 1)])).toBe('o~');
		expect(slurred('o~', [under('да', 0), { text: 'ты', x0: 57, x1: 61 }])).toBe('o~');
	});
});
