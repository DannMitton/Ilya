/**
 * N.115, the path pass: WHAT A CLOSED BAND SAYS.
 *
 * The expectations are copied from the brief
 * (`docs/sessions/brief-path-pass_r1_2026-09-10.md` §3 and §6) and from the
 * drawing's Plates B, C and D, not read back out of `bandState.ts`, which is
 * this repository's standing condition on an acceptance test.
 *
 * THE EMPTY CASES ARE WHAT THIS FILE IS FOR. "Nothing is filled at rest" and
 * "an empty drawer opens Input alone; Piece, Text, and Score markup show their
 * band and nothing under it" are rulings about absence, and absence is the
 * thing a walk is worst at catching.
 */

import { describe, it, expect } from 'vitest';
import {
	pieceStateLine,
	inputStateLine,
	countText,
	placedLine,
	notationStateLine,
	notationDepartures,
	stackActions,
	scoreStateLine,
	NOTATION_TOGGLE_COUNT,
	type NotationToggleState,
} from './bandState';

const DEFAULTS: NotationToggleState = {
	reducedVowel: false,
	geminate: false,
	shcha: false,
	palatalNasal: false,
	reconstitution: false,
	showStressDiacritics: false,
	openSyllabification: false,
};

describe('N.115 Piece’s state line', () => {
	/* Plate C: "Without Sun, no. 1: Within Four Walls · Mussorgsky". */
	it('joins the title and the composer with a middle dot', () => {
		expect(pieceStateLine('Within Four Walls', 'Mussorgsky')).toBe(
			'Within Four Walls · Mussorgsky'
		);
	});

	/* DESK DEFAULT, named as one in the brief §3.1: with one of the two, show
	   that one. A lone middle dot would be a band reporting punctuation. */
	it('shows whichever one of the two exists, with no stray dot', () => {
		expect(pieceStateLine('Within Four Walls', '')).toBe('Within Four Walls');
		expect(pieceStateLine('', 'Mussorgsky')).toBe('Mussorgsky');
	});

	/* Lane 171: storage holds the English form; the line shows the reader's. */
	it('shows a listed composer in the reader’s own spelling', () => {
		const stored = 'Pyotr Tchaikovsky (1840–1893)';
		expect(pieceStateLine('Серенада Дон-Жуана', stored, 'fr')).toBe(
			'Серенада Дон-Жуана · Piotr Tchaïkovski (1840–1893)'
		);
		expect(pieceStateLine('Серенада Дон-Жуана', stored, 'en')).toBe(
			'Серенада Дон-Жуана · Pyotr Tchaikovsky (1840–1893)'
		);
		// A name that matches no entry passes through as typed, in both languages.
		expect(pieceStateLine('', 'Jane Composer', 'fr')).toBe('Jane Composer');
	});

	it('says nothing when neither exists', () => {
		expect(pieceStateLine('', '')).toBe('');
		expect(pieceStateLine('   ', '  ')).toBe('');
	});
});

describe('N.115 Input’s state line', () => {
	/* Plate D: "8 lines · 37 words · 37 / 94 placed". */
	it('draws all three parts when all three exist', () => {
		expect(inputStateLine(8, 37, 37, 94, true, 'en')).toBe('8 lines · 37 words · 37 / 94 placed');
	});

	/* A poem typed but not yet transcribed has lines and no words. */
	it('drops the word count before there has been a transcription', () => {
		expect(inputStateLine(8, 0, 0, 0, false, 'en')).toBe('8 lines');
	});

	/* Walk finding, 2026-09-10: `slotQueue` fills from the POEM, so a singer
	   with no score has 96 slots and nothing to place them on. The pair needs
	   the score, which is the gate the syllable line inside the open band
	   already uses. */
	it('drops the whole placed pair when there is no score', () => {
		expect(inputStateLine(8, 37, 0, 0, false, 'en')).toBe('8 lines · 37 words');
		expect(inputStateLine(8, 37, 0, 96, false, 'en')).toBe('8 lines · 37 words');
	});

	/* Plate C: everything done. Nothing placed yet is still a queue. */
	it('keeps the pair at both ends of the queue', () => {
		expect(inputStateLine(8, 37, 0, 94, true, 'en')).toBe('8 lines · 37 words · 0 / 94 placed');
		expect(inputStateLine(8, 37, 94, 94, true, 'en')).toBe('8 lines · 37 words · 94 / 94 placed');
	});

	/* Brief §3.2: "an empty song shows nothing under the band." */
	it('says nothing for an empty song', () => {
		expect(inputStateLine(0, 0, 0, 0, false, 'en')).toBe('');
	});

	/* §6, ruled with its French 2026-09-10: « 37 / 94 placées ». */
	it('takes the ruled French for the placed pair', () => {
		expect(placedLine(37, 94, 'fr')).toBe('37 / 94 placées');
	});
});

describe('N.115 Notation’s changed count', () => {
	/* Brief §4: "all default gives 0; each toggle alone gives 1." */
	it('counts no departure when all seven sit at the default', () => {
		expect(notationDepartures(DEFAULTS)).toBe(0);
	});

	it('counts each of the seven on its own', () => {
		const keys = Object.keys(DEFAULTS) as (keyof NotationToggleState)[];
		expect(keys).toHaveLength(NOTATION_TOGGLE_COUNT);
		for (const key of keys) {
			expect(notationDepartures({ ...DEFAULTS, [key]: true }), key).toBe(1);
		}
	});

	it('counts them together', () => {
		expect(
			notationDepartures({ ...DEFAULTS, shcha: true, openSyllabification: true })
		).toBe(2);
		expect(
			notationDepartures({
				reducedVowel: true,
				geminate: true,
				shcha: true,
				palatalNasal: true,
				reconstitution: true,
				showStressDiacritics: true,
				openSyllabification: true,
			})
		).toBe(NOTATION_TOGGLE_COUNT);
	});

	/* Plate C's caption: "If a Notation toggle is on, the line reads
	   '2 of 7 changed'." N.115 increment 3 moves that line from the deleted
	   Text fold to the Notation header, with the text unchanged. */
	it('reads the count once one has moved', () => {
		expect(notationStateLine({ ...DEFAULTS, shcha: true }, 'en')).toBe('1 of 7 changed');
		expect(notationStateLine({ ...DEFAULTS, shcha: true, geminate: true }, 'en')).toBe(
			'2 of 7 changed'
		);
	});

	/* §6, ruled with its French 2026-09-10. */
	it('takes the ruled French', () => {
		expect(notationStateLine({ ...DEFAULTS, shcha: true, geminate: true }, 'fr')).toBe(
			'2 sur 7 modifiés'
		);
	});

	/* N.115 increment 2, brief §2.3, RULED BY DANN 2026-09-10 21:55:
	   "Nothing at default. When one or more Notation toggles have moved, the
	   existing phrase shows." `Grayson defaults` was the old answer at rest,
	   and it is struck with its key. Increment 3's brief §3 keeps this test
	   and moves what it pins onto the Notation header. */
	it('says nothing at default and the changed phrase after one toggle', () => {
		expect(notationStateLine(DEFAULTS, 'en')).toBe('');
		expect(notationStateLine(DEFAULTS, 'fr')).toBe('');
		expect(notationStateLine({ ...DEFAULTS, reducedVowel: true }, 'en')).toBe('1 of 7 changed');
	});
});

/**
 * N.115 increment 3: UNDO AND REDO ON THE SCORE MARKUP BAND.
 *
 * The expectation is the brief's §2.3, RULED BY DANN 2026-09-10 late: "They
 * render only when the undo stack or the redo stack is non-empty", as
 * clickable text carrying "the glyph and the word".
 *
 * THE POSITIVE CONTROL IS IN THE SAME TEST, deliberately: a rule about
 * absence proves nothing on its own, because a function that always returned
 * an empty list would pass the first two lines.
 */
describe('N.115 increment 3 the pair on the Score markup band', () => {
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

describe('N.150 Voice’s state line', () => {
	it('builds the whole line from the parts that exist', () => {
		expect(scoreStateLine('Dann', 10, 10, 'en')).toBe('Voice: Dann · 10 of 10');
	});

	/* N.150, 2026-09-20: Corrections left the band, so its line no longer
	   counts them. The line is the voice alone, in either language. */
	it('does not announce corrections', () => {
		expect(scoreStateLine(undefined, 0, 10, 'en')).toBe('');
		expect(scoreStateLine(undefined, 0, 10, 'fr')).toBe('');
	});

	/* A voice with readings but no name is the pre-naming instant, and
	   `VoiceAnchor` already refuses to print an empty pair of guillemets for
	   it. This line falls out the same way. */
	it('drops the voice when it has no name', () => {
		expect(scoreStateLine('', 10, 10, 'en')).toBe('');
	});

	it('drops the count when nothing has been sampled', () => {
		expect(scoreStateLine('Dann', 0, 10, 'en')).toBe('Voice: Dann');
	});

	/* `calib.anchor.named` carries the ratified French, guillemets and all. */
	it('takes the ruled French across the whole line', () => {
		expect(scoreStateLine('Dann', 10, 10, 'fr')).toBe('Voix : « Dann » · 10 sur 10');
	});
});

describe('countText: a count takes the singular (walk finding 2026-09-24, "1 lines")', () => {
	it('English takes the singular at 1 only', () => {
		expect(countText(1, 'line', 'en')).toBe('1 line');
		expect(countText(1, 'word', 'en')).toBe('1 word');
		expect(countText(0, 'line', 'en')).toBe('0 lines');
		expect(countText(2, 'word', 'en')).toBe('2 words');
		expect(inputStateLine(1, 1, 0, 0, false, 'en')).toBe('1 line · 1 word');
	});
	it('French takes the singular at 0 and 1', () => {
		expect(countText(0, 'line', 'fr')).toBe('0 ligne');
		expect(countText(1, 'word', 'fr')).toBe('1 mot');
		expect(countText(2, 'line', 'fr')).toBe('2 lignes');
		expect(countText(8, 'word', 'fr')).toBe('8 mots');
	});
});

/**
 * N.201 step 4: REPERTOIRE's and ANALYSIS's closed lines. The strings are the
 * four Dann ratified 2026-11-14 20:38, written out here in both languages and
 * not read back from the table.
 */
import { repertoireStateLine, verifyCountLine, analysisStateLine } from './bandState';

describe('N.201 repertoireStateLine', () => {
	it('says nothing at zero, in both languages', () => {
		expect(repertoireStateLine(0, 'en')).toBe('');
		expect(repertoireStateLine(0, 'fr')).toBe('');
	});
	it('takes the singular at exactly one, digits in both languages', () => {
		expect(repertoireStateLine(1, 'en')).toBe('1 song');
		expect(repertoireStateLine(1, 'fr')).toBe('1 chant');
	});
	it('takes the plural from two', () => {
		expect(repertoireStateLine(2, 'en')).toBe('2 songs');
		expect(repertoireStateLine(16, 'en')).toBe('16 songs');
		expect(repertoireStateLine(16, 'fr')).toBe('16 chants');
	});
});

describe('N.201 verifyCountLine and analysisStateLine', () => {
	it('says nothing at zero', () => {
		expect(verifyCountLine(0, 'en')).toBe('');
		expect(analysisStateLine(null, null, 0, 'fr')).toBe('');
	});
	it('counts the words to verify', () => {
		expect(verifyCountLine(1, 'en')).toBe('1 to verify');
		expect(verifyCountLine(3, 'en')).toBe('3 to verify');
		expect(verifyCountLine(1, 'fr')).toBe('1 à vérifier');
		expect(verifyCountLine(3, 'fr')).toBe('3 à vérifier');
	});
	it('shows the chosen word and its IPA, and not the count, once a word is chosen', () => {
		expect(analysisStateLine({ cyrillic: 'шумного' }, 'ˈʃum nʌ vʌ', 5, 'en')).toBe('шумного · ˈʃum nʌ vʌ');
	});
	it('shows the chosen word alone when the stack shows no IPA', () => {
		expect(analysisStateLine({ cyrillic: 'шумного' }, null, 5, 'en')).toBe('шумного');
		expect(analysisStateLine({ cyrillic: 'шумного' }, '', 5, 'en')).toBe('шумного');
	});
	it('shows the count when no word is chosen', () => {
		expect(analysisStateLine(null, null, 2, 'en')).toBe('2 to verify');
	});
});

import { repertoireCount } from './bandState';
describe('lane 158 repertoireCount', () => {
	it('leaves out the blank, unsaved open song, so a new tab says nothing', () => {
		expect(repertoireCount(1, false, false)).toBe(0);
		expect(repertoireStateLine(repertoireCount(1, false, false), 'en')).toBe('');
		expect(repertoireCount(3, false, false)).toBe(2);
	});
	it('counts the open song once it has words, or once it is stored', () => {
		expect(repertoireCount(1, false, true)).toBe(1);
		expect(repertoireCount(1, true, false)).toBe(1);
		expect(repertoireCount(3, true, true)).toBe(3);
	});
});
