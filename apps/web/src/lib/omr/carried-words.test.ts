/**
 * Lane 1, step 1 (`brief-code-the-words-the-reader-threw-away_r2`): the words the reader left out are reported by
 * `sewWordsAndLeftOut`, put in the song's order by `applyUnderlay`, and written into the joined MusicXML by `markCarriedWords`.
 * The reading back through `ingest.ts` is step 2's, and is tested in `carried-words-ingest.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import { countLyricWords, CARRIED_FIELD, decodeCarried, encodeCarried, markCarriedWords, type LeftOutAt } from './carried-words';
import { seatPage, type PageLayout, type RowLayout, type Seams, type SystemLayout, type UnderlayPage, type WordBox } from './underlay-page';
import type { FrameTransform } from './underlay-frame';
import { kindOf, type Seat } from './underlay-seat';
import { applyUnderlay } from './underlay-song';
import { sewWords, sewWordsAndLeftOut, writeLyrics } from './underlay-words';

/** A seat made by hand, as `underlay-words.test.ts` makes one; `far` set where the alignment left it out as FAR. */
function seat(text: string, note: number | null = null, far = false): Seat {
	const kind = kindOf(text);
	return {
		token: 0,
		kind,
		text,
		x: 0,
		note: kind === 'syllable' ? note : null,
		offset: kind === 'syllable' && note !== null ? 0 : null,
		by: kind === 'syllable' && note !== null ? 'monotone' : null,
		unseated: kind === 'syllable' && note === null,
		runTogether: false,
		shared: false,
		...(far ? { far: true as const } : {}),
	};
}

describe('sewWordsAndLeftOut: exactly the syllable tokens no word takes', () => {
	it('reports a whole unseated word between two words, with the number of words before it', () => {
		const out = sewWordsAndLeftOut([seat('Средь', 0), seat('и', null), seat('шум', 1)]);
		expect(out.leftOut).toEqual([{ text: 'и', at: 1, far: false }]);
	});

	it('reports a held run that ends on an unseated token, joined as the hyphens join it and without the hyphens', () => {
		const out = sewWordsAndLeftOut([seat('ты', 0), seat('ны-', null), seat('е', null), seat('мир', 1)]);
		expect(out.leftOut).toEqual([{ text: 'ные', at: 1, far: false }]);
	});

	it('reports a token still held when the walk ends, which `flush` does not carry', () => {
		expect(sewWordsAndLeftOut([seat('ты', 0), seat('ны-', null)]).leftOut).toEqual([{ text: 'ны', at: 1, far: false }]);
	});

	it('reports a held run of three tokens as one word', () => {
		const out = sewWordsAndLeftOut([seat('ты', 0), seat('ны-', null), seat('-', null), seat('ха', null), seat('он', 1)]);
		expect(out.leftOut).toEqual([{ text: 'ныха', at: 1, far: false }]);
	});

	it('does NOT report a token the fold takes: its letters are already in a lyric', () => {
		// «ны-» held, then the seated «е» takes it: «ные» is a word of the page.
		expect(sewWordsAndLeftOut([seat('ты', 0), seat('ны-', null), seat('е', 1)]).leftOut).toEqual([]);
		// A token inside an open word, joined into its last syllable, and one carried through `pending`.
		expect(sewWordsAndLeftOut([seat('пе-', 0), seat('чаль', null), seat('ные', 1)]).leftOut).toEqual([]);
		expect(sewWordsAndLeftOut([seat('пе-', 0), seat('чаль-', null), seat('ные', 1)]).leftOut).toEqual([]);
		expect(sewWordsAndLeftOut([seat('ты', 0), seat('-', null), seat('ха-', null)]).leftOut).toEqual([]);
	});

	it('reports a far word as far only where every token of it was far, and a mark with no letter as nothing', () => {
		expect(sewWordsAndLeftOut([seat('Дудка', null, true), seat('мир', 0)]).leftOut).toEqual([{ text: 'Дудка', at: 0, far: true }]);
		expect(sewWordsAndLeftOut([seat('ны-', null, true), seat('е', null), seat('мир', 0)]).leftOut).toEqual([{ text: 'ные', at: 0, far: false }]);
		expect(sewWordsAndLeftOut([seat('ты', 0), seat('.', null)]).leftOut).toEqual([]);
	});

	it('leaves the words sewWords gives exactly as they were, and sewWords is the same function', () => {
		const seats = [seat('Средь', 0), seat('и', null), seat('шум', 1), seat('ны-', null)];
		expect(sewWords(seats)).toEqual(sewWordsAndLeftOut(seats).words);
		expect(sewWords([seat('Средь', 0), seat('и', null), seat('шум', 1)]).map((w) => w.syllables.map((s) => s.text))).toEqual([['Средь'], ['шум']]);
	});
});

// ── seatPage layouts that leave a token out (`underlay-page.test.ts`) ──
const known = new Set(['шумного', 'бала', 'средь', 'и', 'грустно', 'ты', 'мир']);
const pieces: Record<string, string[]> = { шумного: ['шум', 'но', 'го'], бала: ['ба', 'ла'], грустно: ['груст', 'но'] };
const seams: Seams = { isWord: (w) => known.has(w), cut: (w) => pieces[w.toLowerCase()] ?? [w.toLowerCase()] };
const transform = (): FrameTransform => ({ scale: 1, pad: 16, angle: 0, width: 1200, height: 42 });
const row = (id: number): RowLayout => ({ id, transform: transform(), offsetX: 0, offsetY: 265 });
const box = (text: string, x0: number, x1: number): WordBox => ({ text, x0: x0 + 16, x1: x1 + 16, y0: 16, y1: 48 });
const notes = (...xs: number[]) => xs.map((x, i) => ({ id: i, x, bar: 1 }));
const system = (n: ReturnType<typeof notes>, rows: RowLayout[]): SystemLayout => ({ staffSpace: 30, notes: n, hasBand: true, rows });
const layout = (...systems: SystemLayout[]): PageLayout => ({ width: 1200, height: 1100, systems, unfound: 0 });

describe('seatPage records the words it leaves out', () => {
	it('a surplus token: three tokens for two notes', () => {
		const page = seatPage(layout(system(notes(100, 300), [row(0)])), [[box('мир', 90, 110), box('и', 190, 210), box('ты', 290, 310)]], seams);
		expect(page.carried).toEqual([{ text: 'и', at: 1, far: false }]);
		expect(page.stats.unseated).toBe(1);
	});

	it('a FAR token: a cue printed over the piano while the voice rests', () => {
		const page = seatPage(layout(system(notes(300, 400, 500), [row(0)])), [[box('Дудка', 30, 70), box('мир', 290, 310), box('ты', 390, 410)]], seams);
		expect(page.carried).toEqual([{ text: 'Дудка', at: 0, far: true }]);
	});

	it('a surplus word after the last note, and a system with no free note', () => {
		const tail = seatPage(layout(system(notes(100), [row(0)])), [[box('мир', 90, 110), box('ты', 190, 210)]], seams);
		expect(tail.carried).toEqual([{ text: 'ты', at: 1, far: false }]);
		const onlyTied = [{ id: 0, x: 100, bar: 1, tiedInto: true }];
		const tied = seatPage(layout(system(onlyTied, [row(0)])), [[box('мир', 90, 110)]], seams);
		expect(tied.carried).toEqual([{ text: 'мир', at: 0, far: false }]);
	});

	it('NOTHING where the fold takes the token: «но» of «шумного» joined the next syllable of its word', () => {
		const page = seatPage(layout(system(notes(100, 200, 300, 400, 500), [row(0)])), [[box('Средь', 90, 110), box('шумного', 180, 320), box('бала', 380, 520)]], seams);
		expect(page.stats.unseated).toBe(1);
		expect(page.carried).toBeUndefined();
		expect('carried' in page).toBe(false);
	});

	it('nothing where no token is left out: the record of a page with none has no carried field', () => {
		const page = seatPage(layout(system(notes(100, 200), [row(0)])), [[box('Грустно,', 80, 220)]], seams);
		expect('carried' in page).toBe(false);
	});
});

// ── applyUnderlay puts them in the song's order ──
const xml = (bars: number) => `<score-partwise><part id="P1">${Array.from({ length: bars }, (_, i) => `<measure number="${i + 1}"><note><pitch/></note><note><pitch/></note></measure>`).join('')}</part></score-partwise>`;
const pianoAlone = (bars: number) => `<score-partwise><part id="P1"><staves>2</staves>${Array.from({ length: bars }, (_, i) => `<measure number="${i + 1}"><note><pitch/><staff>2</staff></note></measure>`).join('')}</part></score-partwise>`;
const withPiano = (bars: number) => `<score-partwise><part id="P1">${Array.from({ length: bars }, (_, i) => `<measure number="${i + 1}"><note><pitch/></note></measure>`).join('')}</part><part id="P2"><staves>2</staves><measure number="1"><note><pitch/><staff>2</staff></note></measure></part></score-partwise>`;
const statsOf = (): UnderlayPage['stats'] => ({ systems: 1, banded: 1, rows: 1, russianRows: 1, systemsRussian: 1, fallback: 0, tokens: 1, units: 1, cuts: { cut: 0, whole: 1, mismatched: 0 }, seated: 1, unseated: 0, words: 1, known: 1, clitics: { folded: 0, left: 0, ownNote: 0 }, dropped: { vowelless: 0, stray: 0 }, extenders: { extender: 0, joint: 0, longDash: 0, marked: 0 }, inkBands: [], skippedNotes: { grace: 0, chord: 0, wouldSkip: { cue: 0, voice2: 0 } }, vowelBoxes: { placed: 0, fallbackNoMatch: 0, fallbackNoVowel: 0 }, counted: { ownNote: [], manyVowels: { cut: [], merged: [] }, perSystem: [], breaches: [] }, letterRepairs: [] });
const pageOf = (texts: string[], carried?: UnderlayPage['carried']): UnderlayPage => ({
	systems: [{ written: true, bars: [1, 2], why: null }],
	words: texts.map((text, i) => ({ syllables: [{ note: i, text, syllabic: 'single' as const, sustained: false }] })),
	...(carried ? { carried } : {}),
	stats: statsOf(),
	ms: { prepare: 0, read: 0, seat: 0 },
});

describe('applyUnderlay hands the left-out words on in the song\'s order', () => {
	it('offsets a later page by the words of the pages before it', () => {
		const out = applyUnderlay([xml(2), xml(2)], [pageOf(['а', 'б'], [{ text: 'и', at: 1, far: false }]), pageOf(['в'], [{ text: 'Дудка', at: 0, far: true }])]);
		expect(out.carried).toEqual({ given: 3, words: [{ at: 1, text: 'и', far: false }, { at: 2, text: 'Дудка', far: true }] });
	});

	it('counts no word of a page of the piano alone, which the join takes the notes from, and carries none it left out', () => {
		const out = applyUnderlay([withPiano(2), pianoAlone(3), withPiano(2)], [pageOf(['а']), pageOf(['х', 'у'], [{ text: 'ы', at: 0, far: false }]), pageOf(['б'], [{ text: 'и', at: 1, far: false }])]);
		expect(out.carried).toEqual({ given: 2, words: [{ at: 2, text: 'и', far: false }] });
	});

	it('counts no word of a page not read', () => {
		const out = applyUnderlay([xml(2), xml(2)], [null, pageOf(['а'], [{ text: 'и', at: 1, far: false }])]);
		expect(out.carried).toEqual({ given: 1, words: [{ at: 1, text: 'и', far: false }] });
	});

	it('has no carried field where nothing was left out, so the record is what it was', () => {
		const out = applyUnderlay([xml(2)], [pageOf(['а'])]);
		expect('carried' in out).toBe(false);
	});
});

// ── the field in the text ──
describe('the field\'s encoding', () => {
	const words: LeftOutAt[] = [
		{ at: 0, text: 'Дудка', far: true },
		{ at: 12, text: 'a&b<c>d|e:f%g', far: false },
		{ at: 3, text: 'с\nх\u0001', far: false },
	];

	it('holds no `<`, no `&`, no control character, and nothing the separators could split', () => {
		const value = encodeCarried(words);
		expect(value).not.toContain('<');
		expect(value).not.toContain('&');
		expect(value).not.toMatch(/[\u0000-\u001f]/);
		expect(value.split('|')).toHaveLength(3);
		for (const entry of value.split('|')) expect(entry.split(':')).toHaveLength(3);
	});

	it('leaves Cyrillic as it is', () => {
		expect(encodeCarried([{ at: 4, text: 'ѣхалъ,', far: false }])).toBe('4:u:ѣхалъ,');
	});

	it('reads back what it wrote, the separators, the `&`, the `<`, and the percent included', () => {
		expect(decodeCarried(encodeCarried(words))).toEqual(words);
	});

	it('reads nothing from a value that is not one', () => {
		for (const bad of ['', 'x', '1:u:', '1:z:а', ':u:а', '1:u:а|', '1;u;а']) expect(decodeCarried(bad)).toEqual([]);
	});
});

const joined = (words: string[]): string => {
	const notes = words.map((w, i) => `<note><pitch/><lyric number="1"><syllabic>single</syllabic><text>${w}</text></lyric></note>`).join('');
	return `<score-partwise><identification><encoding/></identification><part-list/><part id="P1"><measure number="1">${notes}</measure></part></score-partwise>`;
};

describe('markCarriedWords', () => {
	const carried = { given: 2, words: [{ at: 1, text: 'и', far: false }] };

	it('counts the words in a text\'s lyrics: a single or a begin starts one', () => {
		const two = `<lyric number="1"><syllabic>begin</syllabic><text>а</text></lyric><lyric number="1"><syllabic>end</syllabic><text>б</text></lyric><lyric number="1"><syllabic>single</syllabic><text>в</text></lyric>`;
		expect(countLyricWords(two)).toBe(2);
		expect(countLyricWords('<score-partwise/>')).toBe(0);
	});

	it('writes the field into <identification> where the count of words agrees', () => {
		const out = markCarriedWords(joined(['а', 'б']), carried);
		expect(out.line).toBe('1 unseated word carried in the file');
		expect(out.xml).toContain(`<miscellaneous-field name="${CARRIED_FIELD}">1:u:и</miscellaneous-field>`);
		expect(out.xml.replace(/<miscellaneous>.*?<\/miscellaneous>/, '')).toBe(joined(['а', 'б']));
	});

	it('writes nothing, and says why, where the joined text\'s count is not the pages\'', () => {
		const text = joined(['а']);
		const out = markCarriedWords(text, carried);
		expect(out.xml).toBe(text);
		expect(out.line).toBe('1 unseated word not carried: the joined text holds 1 word and the pages gave 2');
	});

	it('writes nothing, and no line, where there is nothing to carry', () => {
		const text = joined(['а']);
		expect(markCarriedWords(text, undefined)).toEqual({ xml: text, line: null });
		expect(markCarriedWords(text, { given: 1, words: [] })).toEqual({ xml: text, line: null });
	});

	it('survives a count of writeLyrics: a syllable it leaves unwritten makes the counts differ and nothing is carried', () => {
		const pages = '<score-partwise><part id="P1"><measure number="1"><note><pitch/></note><note><rest/></note></measure></part></score-partwise>';
		const words = [{ syllables: [{ note: 0, text: 'а', syllabic: 'single' as const, sustained: false }] }, { syllables: [{ note: 1, text: 'б', syllabic: 'single' as const, sustained: false }] }];
		const written = writeLyrics(pages, words);
		expect(countLyricWords(written)).toBe(1);
		expect(markCarriedWords(written, { given: 2, words: [{ at: 2, text: 'и', far: false }] }).xml).toBe(written);
	});
});
