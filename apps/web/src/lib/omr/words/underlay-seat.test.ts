/**
 * seatTokens: the rule Ilya took from the first harness (4.4), on tokens and
 * notes made by hand. Note ids are 10, 11, 12, ... so a test cannot pass by
 * confusing an id with a position.
 */
import { describe, expect, it } from 'vitest';
import { freeNoteXs } from './underlay-counts';
import { FAR_FACTOR, isContinuation, kindOf, medianGap, seatTokens, type NotePlace, type Token } from './underlay-seat';

/** A token whose box is 40 px wide and centred on x. */
const tok = (text: string, x: number, width = 40): Token => ({ text, x0: x - width / 2, x1: x + width / 2 });

/** Notes in bar 1 at the given x, ids from 10. */
const bar1 = (...xs: number[]): NotePlace[] => xs.map((x, i) => ({ id: 10 + i, x, bar: 1 }));

/** The note id each syllable token sits on, in x order. */
const noteIds = (tokens: Token[], notes: NotePlace[]) =>
	seatTokens(tokens, notes)
		.filter((s) => s.kind === 'syllable')
		.map((s) => s.note);

describe('seatTokens, equal counts', () => {
	const notes = bar1(100, 200, 300, 400, 500);
	const tokens = [tok('Ком', 100), tok('нат', 200), tok('ка', 300), tok('тес', 400), tok('ная', 500)];

	it('seats each token under its own note', () => {
		expect(noteIds(tokens, notes)).toEqual([10, 11, 12, 13, 14]);
	});

	it('gives the token\'s centre less the note\'s x as the offset', () => {
		const seats = seatTokens([tok('a', 112), tok('b', 195)], bar1(100, 200));
		expect(seats.map((s) => s.offset)).toEqual([12, -5]);
	});

	it('returns tokens in x order with their own index, whatever order they came in', () => {
		const seats = seatTokens([tok('b', 200), tok('a', 100)], bar1(100, 200));
		expect(seats.map((s) => [s.token, s.text, s.note])).toEqual([[1, 'a', 10], [0, 'b', 11]]);
	});

	it('does not need the notes in x order', () => {
		const notes = [{ id: 12, x: 300, bar: 1 }, { id: 10, x: 100, bar: 1 }, { id: 11, x: 200, bar: 1 }];
		expect(noteIds([tok('a', 100), tok('b', 200), tok('c', 300)], notes)).toEqual([10, 11, 12]);
	});

	it('seats a token midway between two notes on the right one', () => {
		expect(noteIds([tok('a', 150)], bar1(100, 200))).toEqual([11]);
	});
});

describe('seatTokens, one melisma', () => {
	// Five notes; the third is tied into, so four syllables stand under five notes.
	const notes: NotePlace[] = [
		{ id: 10, x: 100, bar: 1 },
		{ id: 11, x: 200, bar: 1 },
		{ id: 12, x: 300, bar: 1, tiedInto: true },
		{ id: 13, x: 400, bar: 1 },
		{ id: 14, x: 500, bar: 1 },
	];
	const tokens = [tok('Ком', 100), tok('нат', 200), tok('ка', 400), tok('тес', 500)];

	it('leaves the tied note without a token', () => {
		expect(noteIds(tokens, notes)).toEqual([10, 11, 13, 14]);
	});

	it('leaves the tied note without a token: a syllable printed 10 px past the tie\'s head goes to the next free note', () => {
		const drifted = [tok('Ком', 100), tok('нат', 200), tok('ка', 310)];
		const withTie: NotePlace[] = [...notes.slice(0, 2), notes[2], { id: 13, x: 400, bar: 1 }];
		expect(noteIds(drifted, withTie)).toEqual([10, 11, 13]);
	});

	it('leaves a note under an extender without a token too', () => {
		const under: NotePlace[] = [{ id: 10, x: 100, bar: 1 }, { id: 11, x: 200, bar: 1, underExtender: true }, { id: 12, x: 300, bar: 1 }];
		expect(noteIds([tok('a', 100), tok('b', 205)], under)).toEqual([10, 12]);
	});

	it('leaves every syllable unseated where every note is tied into', () => {
		const allTied = notes.map((n) => ({ ...n, tiedInto: true }));
		const seats = seatTokens(tokens, allTied);
		expect(seats.map((s) => [s.note, s.unseated, s.offset])).toEqual(tokens.map(() => [null, true, null]));
	});
});

describe('seatTokens, a token offset by a head and a half', () => {
	// A head is about 36 px; 54 px is a head and a half. Notes 100 apart.
	const notes = bar1(100, 200, 300);
	const tokens = [tok('Ком', 100), tok('нат', 254), tok('ка', 330)];

	it('keeps it on its own note', () => {
		const seats = seatTokens(tokens, notes);
		expect(seats.map((s) => s.note)).toEqual([10, 11, 12]);
		expect(seats[1].offset).toBe(54);
	});
});

describe('seatTokens, the alignment', () => {
	it('keeps order and lets a note go without a token', () => {
		const seats = seatTokens([tok('a', 95), tok('b', 405), tok('c', 495)], bar1(100, 200, 300, 400, 500));
		expect(seats.map((s) => s.note)).toEqual([10, 13, 14]);
	});

	it('never lets two tokens share a note, though both are nearest to it', () => {
		const tokens = [tok('a', 190), tok('b', 210)];
		expect(noteIds(tokens, bar1(100, 200, 300))).toEqual([11, 12]);
	});

	it('seats the in-order subset of least cost where tokens outnumber notes, and returns the rest unseated with their index', () => {
		// Four tokens for two notes (100, 200): the cheapest in-order pair is b@105 and c@195.
		const tokens = [tok('a', 60), tok('b', 105), tok('c', 195), tok('d', 260)];
		const seats = seatTokens(tokens, bar1(100, 200));
		expect(seats.map((s) => [s.token, s.text, s.note, s.unseated])).toEqual([
			[0, 'a', null, true],
			[1, 'b', 10, false],
			[2, 'c', 11, false],
			[3, 'd', null, true],
		]);
		expect(seats.filter((s) => s.unseated).every((s) => s.offset === null)).toBe(true);
	});

	it('keeps order in the surplus case: a cheaper pair that crosses is not taken', () => {
		// Tokens are taken in x order: b on 100, a on 200, and c, the farthest, is left over.
		const seats = seatTokens([tok('a', 190), tok('b', 110), tok('c', 400)], bar1(100, 200));
		expect(seats.map((s) => [s.text, s.note])).toEqual([['b', 10], ['a', 11], ['c', null]]);
	});

	it('leaves the surplus token at the end of the row unseated', () => {
		const seats = seatTokens([tok('a', 100), tok('b', 200), tok('c', 300)], bar1(100, 200));
		expect(seats.map((s) => [s.token, s.note, s.unseated])).toEqual([[0, 10, false], [1, 11, false], [2, null, true]]);
	});

	it('leaves the surplus token in the middle of the row unseated, and seats the ones around it', () => {
		const seats = seatTokens([tok('a', 100), tok('b', 150), tok('c', 200)], bar1(100, 200));
		expect(seats.map((s) => [s.token, s.note, s.unseated])).toEqual([[0, 10, false], [1, null, true], [2, 11, false]]);
	});

	it('leaves the surplus token at the start of the row unseated', () => {
		const seats = seatTokens([tok('a', 40), tok('b', 100), tok('c', 200)], bar1(100, 200));
		expect(seats.map((s) => [s.token, s.note, s.unseated])).toEqual([[0, null, true], [1, 10, false], [2, 11, false]]);
	});

	it('does not fold a surplus token onto a neighbour: no note holds two', () => {
		const seats = seatTokens([tok('a', 100), tok('b', 102), tok('c', 104), tok('d', 200)], bar1(100, 200));
		const seated = seats.filter((s) => s.note !== null);
		expect(new Set(seated.map((s) => s.note)).size).toBe(seated.length);
		expect(seated).toHaveLength(2);
		expect(seats.filter((s) => s.unseated).map((s) => s.token).sort()).toEqual([1, 2]);
	});

	it('leaves no token unseated, and no note without one, at equal counts', () => {
		const seats = seatTokens([tok('a', 100), tok('b', 200)], bar1(100, 200));
		expect(seats.map((s) => s.unseated)).toEqual([false, false]);
	});

	it('does not mark a hyphen, an extender, or a mark unseated', () => {
		const seats = seatTokens([tok('a', 100), tok('-', 150, 10), tok('b', 200), tok('c', 300)], bar1(100, 200));
		expect(seats.map((s) => [s.text, s.unseated])).toEqual([['a', false], ['-', false], ['b', false], ['c', true]]);
	});

	it('takes the alignment of least total distance', () => {
		const seats = seatTokens([tok('a', 180), tok('b', 260)], bar1(150, 200, 270));
		expect(seats.map((s) => s.note)).toEqual([11, 12]);
	});
});

describe('seatTokens, two syllables run together', () => {
	it('seats a token holding «су-е» on one note, whole, and reports it', () => {
		// One box 100 px wide over two notes at 100 and 160, its centre (140) nearer the second.
		const run: Token = { text: 'су-е', x0: 90, x1: 190 };
		const seats = seatTokens([run, tok('ты,', 300)], bar1(100, 160, 300));
		expect(seats).toHaveLength(2);
		expect(seats[0]).toMatchObject({ text: 'су-е', note: 11, runTogether: true });
		expect(seats[1]).toMatchObject({ text: 'ты,', note: 12, runTogether: false });
	});

	it('does not split it, and leaves the other note without a token', () => {
		const run: Token = { text: 'Ком.нат', x0: 80, x1: 180 };
		const seats = seatTokens([run], bar1(100, 160));
		expect(seats).toHaveLength(1);
		expect(seats[0].runTogether).toBe(true);
		expect(seats[0].text).toBe('Ком.нат');
	});

	it('does not call a mark at the end of a syllable a run together', () => {
		const seats = seatTokens([tok('ты,', 100), tok('читъ!', 200), tok('-ры', 300), tok('ма-', 400)], bar1(100, 200, 300, 400));
		expect(seats.map((s) => s.runTogether)).toEqual([false, false, false, false]);
	});

	it('does not call two tokens whose boxes overlap one token', () => {
		const seats = seatTokens([{ text: 'су-', x0: 80, x1: 140 }, { text: 'е', x0: 120, x1: 180 }], bar1(100, 160));
		expect(seats.map((s) => [s.text, s.note, s.runTogether])).toEqual([['су-', 10, false], ['е', 11, false]]);
	});
});

describe('seatTokens, tokens that are not syllables', () => {
	const tokens = [tok('Ком', 100), tok('-', 150, 10), tok('нат', 200), tok('___', 260, 80), tok('.', 330, 6)];

	it('returns a lone hyphen, an extender, and a mark in their place, seated on nothing', () => {
		const seats = seatTokens(tokens, bar1(100, 200));
		expect(seats.map((s) => [s.text, s.kind, s.note, s.offset])).toEqual([
			['Ком', 'syllable', 10, 0],
			['-', 'joint', null, null],
			['нат', 'syllable', 11, 0],
			['___', 'extender', null, null],
			['.', 'mark', null, null],
		]);
	});

	it('does not count them against the notes: a hyphen standing on a head takes no seat from the syllable beside it', () => {
		const seats = seatTokens([tok('Ком', 100), tok('-', 200, 10), tok('нат', 205)], bar1(100, 200));
		expect(seats.filter((s) => s.kind === 'syllable').map((s) => [s.text, s.note, s.unseated])).toEqual([
			['Ком', 10, false],
			['нат', 11, false],
		]);
	});

	it.each([
		['Ком', 'syllable'],
		['ты,', 'syllable'],
		['ѣ', 'syllable'],
		['-', 'joint'],
		['–', 'joint'],
		['--', 'joint'],
		['_', 'extender'],
		['____', 'extender'],
		['.', 'mark'],
		[',', 'mark'],
		['', 'mark'],
		['1', 'mark'],
	] as const)('reads «%s» as %s', (text, kind) => {
		expect(kindOf(text)).toBe(kind);
	});
});

describe('seatTokens, nothing to seat', () => {
	it('seats no token where the row has no notes', () => {
		const seats = seatTokens([tok('Ком', 100)], []);
		expect(seats).toHaveLength(1);
		expect(seats[0]).toMatchObject({ kind: 'syllable', note: null, offset: null, unseated: true });
	});

	it('returns nothing for no tokens', () => {
		expect(seatTokens([], bar1(100, 200))).toEqual([]);
	});
});

describe('seatTokens, a token far from every free note (rule 2, FAR_FACTOR)', () => {
	/** The seat of each syllable token, in x order: the note id, or null with `unseated`. */
	const seatsOf = (tokens: Token[], notes: NotePlace[]) =>
		seatTokens(tokens, notes)
			.filter((s) => s.kind === 'syllable')
			.map((s) => ({ text: s.text, note: s.note, unseated: s.unseated }));

	it('is 2 times the median gap', () => {
		expect(FAR_FACTOR).toBe(2);
		expect(medianGap([100, 200, 300, 600])).toBe(100);
		expect(medianGap([100])).toBe(0);
	});

	it('leaves a cue over the piano unseated while the voice rests, and the lyric keeps its notes (mutant: without the rule the cue takes note 10 and the lyric slides)', () => {
		// Free notes at 300, 400, 500: median gap 100, reach 200. The cue at 50 is 250 away.
		const seats = seatsOf([tok('Дудка', 50), tok('мир', 300), tok('ты', 400)], bar1(300, 400, 500));
		expect(seats).toEqual([
			{ text: 'Дудка', note: null, unseated: true },
			{ text: 'мир', note: 10, unseated: false },
			{ text: 'ты', note: 11, unseated: false },
		]);
	});

	it('seats a token at exactly the reach: only a distance beyond 2 times the median gap is far', () => {
		const seats = seatsOf([tok('а', 100), tok('б', 300)], bar1(300, 400, 500));
		expect(seats.map((s) => s.unseated)).toEqual([false, false]);
		expect(seats.map((s) => s.note)).toEqual([10, 11]);
	});

	it('still seats the token under a long note followed by a wide gap, and the text printed beyond it', () => {
		// Free notes 100, 200, 300, 600: gaps 100, 100, 300, median 100, reach 200. The long note at 300 sings text printed to 450.
		const seats = seatsOf([tok('а', 100), tok('б', 200), tok('вы-', 330), tok('ла', 600)], bar1(100, 200, 300, 600));
		expect(seats.map((s) => [s.note, s.unseated])).toEqual([[10, false], [11, false], [12, false], [13, false]]);
		const wide = seatsOf([tok('а', 100), tok('б', 200), tok('вы-', 450)], bar1(100, 200, 300, 600));
		expect(wide.map((s) => s.unseated)).toEqual([false, false, false]);
	});

	describe('a syllable under a tie\'s second note', () => {
		// Free notes 100, 300, 500 (the tied-into note at 700 sings no new syllable): median gap 200, reach 400.
		const notes: NotePlace[] = [...bar1(100, 300, 500), { id: 13, x: 700, bar: 1, tiedInto: true }];

		it('still seats where its nearest free note is within 2 times the median gap', () => {
			const seats = seatsOf([tok('а', 100), tok('б', 300), tok('в', 700)], notes);
			expect(seats.map((s) => [s.note, s.unseated])).toEqual([[10, false], [11, false], [12, false]]);
		});

		it('is unseated where it is beyond 2 times the median gap', () => {
			const seats = seatsOf([tok('а', 100), tok('б', 300), tok('в', 1000)], notes);
			expect(seats).toEqual([
				{ text: 'а', note: 10, unseated: false },
				{ text: 'б', note: 11, unseated: false },
				{ text: 'в', note: null, unseated: true },
			]);
		});
	});

	it('does not apply with fewer than two free notes: a lone free note seats a token however far', () => {
		const seats = seatsOf([tok('а', 900)], bar1(100));
		expect(seats).toEqual([{ text: 'а', note: 10, unseated: false }]);
	});

	it('measures the free notes only: a tied-into note does not shorten the median gap, and freeNoteXs lists the same notes', () => {
		// Free notes 100, 200, 300; tied-into notes at 150 and 250 sing nothing. Free gaps 100 (reach 200); all-note gaps 50 (reach 100).
		const notes: NotePlace[] = [
			{ id: 10, x: 100, bar: 1 },
			{ id: 11, x: 150, bar: 1, tiedInto: true },
			{ id: 12, x: 200, bar: 1 },
			{ id: 13, x: 250, bar: 1, tiedInto: true },
			{ id: 14, x: 300, bar: 1 },
		];
		expect(freeNoteXs(notes)).toEqual([100, 200, 300]);
		expect(medianGap(freeNoteXs(notes))).toBe(100);
		// 150 from the last free note: within the free reach (200), beyond the all-note reach (100).
		expect(seatsOf([tok('а', 450)], notes)).toEqual([{ text: 'а', note: 14, unseated: false }]);
	});
});

describe('a slur\'s melisma is a continuation at every site (row 177 step 3)', () => {
	// Free by ties alone: 100, 150, 200, 1000. Notes 150 and 200 are in a slur, so under the slur reading the free notes are 100 and 1000.
	const slurred = (inSlur: boolean): NotePlace[] => [
		{ id: 10, x: 100, bar: 1 },
		{ id: 11, x: 150, bar: 1, inSlur },
		{ id: 12, x: 200, bar: 1, inSlur },
		{ id: 13, x: 1000, bar: 1 },
	];

	it('isContinuation is true for a tie, an extender, or a slur, and false for a plain note', () => {
		expect(isContinuation({ id: 0, x: 0, bar: 1 })).toBe(false);
		expect([{ tiedInto: true }, { underExtender: true }, { inSlur: true }].map((f) => isContinuation({ id: 0, x: 0, bar: 1, ...f }))).toEqual([true, true, true]);
		expect(isContinuation({ id: 0, x: 0, bar: 1, inSlur: false })).toBe(false);
	});

	it('freeNoteXs lists the notes seatTokens seats on, with and without the slur reading, and with all three flags at once', () => {
		const all: NotePlace[] = [
			{ id: 10, x: 100, bar: 1 },
			{ id: 11, x: 200, bar: 1, tiedInto: true },
			{ id: 12, x: 300, bar: 1, underExtender: true },
			{ id: 13, x: 400, bar: 1, inSlur: true },
			{ id: 14, x: 500, bar: 1, tiedInto: true, inSlur: true },
			{ id: 15, x: 600, bar: 1 },
		];
		for (const notes of [all, all.map((n) => ({ ...n, inSlur: false })), slurred(true), slurred(false)]) {
			// A token under every note: the notes that take one are the free notes, and freeNoteXs lists their x.
			const seated = seatTokens(notes.map((n) => tok('а', n.x, 10)), notes).map((s) => s.note);
			const taken = new Set(seated);
			expect(freeNoteXs(notes)).toEqual(notes.filter((n) => taken.has(n.id)).map((n) => n.x));
			expect(freeNoteXs(notes)).toEqual(notes.filter((n) => !isContinuation(n)).map((n) => n.x));
		}
	});

	it('seats no token on a slur\'s melisma note, and the free note after it takes the next one', () => {
		const notes = bar1(100, 200, 300);
		notes[1] = { ...notes[1], inSlur: true };
		expect(noteIds([tok('ка', 100), tok('мир', 210)], notes)).toEqual([10, 12]);
	});

	it('pins the FAR reach under both readings: a token far under the ties-only reading is near under the slur reading', () => {
		// Ties-only free gaps are 50, 50, 800: median 50, reach 2 * 50 = 100. A token at 600 is 400 from the nearest free note: unseated.
		// Slur reading: free notes 100 and 1000, one gap of 900, reach 1800: the token is 400 from the nearest free note and is seated.
		const token = [tok('ка', 100), tok('мир', 600)];
		const ties = seatTokens(token, slurred(false)).map((s) => [s.text, s.note, s.unseated]);
		const slur = seatTokens(token, slurred(true)).map((s) => [s.text, s.note, s.unseated]);
		expect(medianGap(freeNoteXs(slurred(false)))).toBe(50);
		expect(medianGap(freeNoteXs(slurred(true)))).toBe(900);
		expect(ties).toEqual([['ка', 10, false], ['мир', null, true]]);
		expect(slur).toEqual([['ка', 10, false], ['мир', 13, false]]);
	});
});

describe('seatTokens, a token that crowds its neighbours', () => {
	const SPACE = 20;
	/** [text, note id or null] of each syllable. */
	const seated = (tokens: Token[], notes: NotePlace[], space = SPACE) =>
		seatTokens(tokens, notes, space)
			.filter((s) => s.kind === 'syllable')
			.map((s) => [s.text, s.note]);

	it('leaves out the first piece of a syllable read as two, and moves no neighbour («ся» read as «е» and «я», the Varangian Guest, bar 6)', () => {
		const tokens = [tok('е-', 190, 20), tok('я', 212, 20), tok('рё', 300), tok('вом', 400), tok('вол', 500)];
		expect(seated(tokens, bar1(200, 300, 400, 500, 600))).toEqual([['е-', null], ['я', 10], ['рё', 11], ['вом', 12], ['вол', 13]]);
	});

	it.each([
		['ка', 'ю', 1],
		['о', 'ѣ', 1],
		['ші', 'ло', 1],
		['ны', 'и', 0],
		['жи', 'я', 0],
		['О', 'бед', 1],
		['тво', 'я', 0],
		['же', 'е', 0],
		['ет', 'раш', 1],
	])('of «%s» and «%s» under one note keeps the true one', (a, b, kept) => {
		const got = seated([tok(`${a}-`, 188, 20), tok(b, 212, 20), tok('да', 300)], bar1(200, 300, 420));
		expect(got).toEqual([[`${a}-`, kept === 0 ? 10 : null], [b, kept === 1 ? 10 : null], ['да', 11]]);
	});

	it('keeps the first of several pieces that stand on one spot', () => {
		expect(seated([tok('О-', 200), tok('фѣ-', 200), tok('о', 200), tok('ска', 300)], bar1(200, 300, 400))).toEqual([['О-', 10], ['фѣ-', null], ['о', null], ['ска', 11]]);
	});

	it('keeps a word of one vowel after another word («кровью я», Ippolitov-Ivanov op. 28 no. 4)', () => {
		expect(seated([tok('кро-', 104), tok('вью', 180), tok('я', 212, 20), tok('изъ', 300)], bar1(100, 150, 205, 300))).toEqual([['кро-', 10], ['вью', 11], ['я', 12], ['изъ', 13]]);
	});

	it('keeps two whole syllables that stand near one note, each on a note of its own («прежде», Artsybushev op. 5 no. 1)', () => {
		expect(seated([tok('преж', 240), tok('де', 306)], bar1(200, 274, 420))).toEqual([['преж', 10], ['де', 11]]);
	});

	it('keeps a token that crowds nobody, however far it stands from its note', () => {
		expect(seated([tok('ка', 100), tok('та', 180), tok('ла', 400)], bar1(100, 250, 400))).toEqual([['ка', 10], ['та', 11], ['ла', 12]]);
	});

	it('gives the syllable to the voice\'s own note, not to a cue note or a second voice\'s that stands nearer', () => {
		const notes = bar1(200, 216, 300);
		expect(seated([tok('де', 212), tok('нья', 300)], [notes[0], { ...notes[1], small: true }, notes[2]])).toEqual([['де', 10], ['нья', 12]]);
		expect(seated([tok('де', 212), tok('нья', 300)], [notes[0], { ...notes[1], wouldSkip: 'voice2' }, notes[2]])).toEqual([['де', 10], ['нья', 12]]);
		expect(seated([tok('де', 212), tok('нья', 300)], notes)).toEqual([['де', 11], ['нья', 12]]);
	});

	it('without a staff space, leaves a token out only where the notes run out', () => {
		expect(seated([tok('е', 190, 20), tok('я', 212, 20), tok('рё', 300)], bar1(200, 300, 400), Infinity)).toEqual([['е', 10], ['я', 11], ['рё', 12]]);
	});

	it('gives the syllable to the note a slur starts on, not to a later one that stands nearer (Gurilyov op. 6, «забудь»)', () => {
		const notes = bar1(100, 200, 245, 290, 400);
		const row = [tok('за-', 100), tok('будь', 236), tok('про-', 400)];
		expect(seated(row, notes)).toEqual([['за-', 10], ['будь', 12], ['про-', 14]]);
		expect(seated(row, notes.map((n, i) => (i === 2 || i === 3 ? { ...n, afterSlurStart: true } : n)))).toEqual([['за-', 10], ['будь', 11], ['про-', 14]]);
	});

	it('gives the syllables after a melisma to the notes that no beam joins to the one before (Mussorgsky, «Где ты, звёздочка», bar 5)', () => {
		// A melisma under one beam, two flagged notes, and two beamed pairs; the letters are crowded to the left of their notes.
		const notes = bar1(100, 130, 160, 190, 250, 290, 330, 360, 400, 430);
		const beamed = notes.map((n, i) => ([1, 2, 3, 7, 9].includes(i) ? { ...n, beamed: true as const } : n));
		const row = [tok('доч-', 100, 20), tok('ка', 219, 10), tok('Ахъ', 269, 10), tok('гдѣ', 346, 10), tok('ты', 417, 10)];
		expect(seated(row, notes)).toEqual([['доч-', 10], ['ка', 13], ['Ахъ', 14], ['гдѣ', 17], ['ты', 19]]);
		expect(seated(row, beamed)).toEqual([['доч-', 10], ['ка', 14], ['Ахъ', 15], ['гдѣ', 16], ['ты', 18]]);
	});

	it('keeps those places where the letters are boxed a few pixels to one side, as they are on a page drawn half a pixel lower', () => {
		// The heads and the boxes of the scan, in pixels of the page; a staff space is 27.75.
		const notes = bar1(2553, 2666, 2716, 2766, 2810, 2857, 2902, 2953, 2997, 3087, 3165, 3203, 3261, 3308);
		const beamed = notes.map((n, i) => ([2, 3, 4, 5, 6, 7, 11, 13].includes(i) ? { ...n, beamed: true as const } : n));
		for (const off of [-18, -12, -6, 0, 6, 12]) {
			const row = [tok('звѣз-', 2535, 60), tok('доч-', 2685, 40), tok('ка', 2951, 74), tok('Ахъ,', 3013 + off, 46), tok('гдѣ', 3251 + off, 126), tok('ты,', 3297, 88)];
			expect(seated(row, beamed, 27.75).map(([, n]) => n), `${off}`).toEqual([10, 11, 18, 19, 20, 22]);
		}
	});

	it('drops no syllable for a beam: one that stands on each note of a beam keeps its note', () => {
		const notes = bar1(100, 200, 300).map((n, i) => (i > 0 ? { ...n, beamed: true as const } : n));
		expect(seated([tok('ка', 100), tok('ко', 200), tok('ты', 300)], notes).map(([, n]) => n)).toEqual([10, 11, 12]);
	});

	it('still seats a syllable on each note of a slur where the print has one for each', () => {
		const notes = bar1(100, 200, 300).map((n, i) => (i > 0 ? { ...n, afterSlurStart: true as const } : n));
		expect(seated([tok('за', 100), tok('ме', 200), tok('на', 300)], notes)).toEqual([['за', 10], ['ме', 11], ['на', 12]]);
	});

	it('judges a wide syllable from its left edge: it starts under its first note (Tchaikovsky op. 38 no. 5, «огнемъ!»)', () => {
		expect(seated([tok('ог', 100), tok('немъ!', 236, 90), tok('да', 400)], bar1(100, 200, 250, 400))).toEqual([['ог', 10], ['немъ!', 11], ['да', 13]]);
	});
});
