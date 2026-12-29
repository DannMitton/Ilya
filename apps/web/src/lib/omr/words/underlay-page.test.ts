/**
 * seatPage: the reader's answer for each row, back on the page, judged, cut,
 * seated, and sewn. The dictionary and the engine are stubs (`Seams`).
 */
import { describe, expect, it } from 'vitest';
import { pageTokens, seatPage, type PageLayout, type RowLayout, type Seams, type SystemLayout, type WordBox } from './underlay-page';
import type { FrameTransform } from './underlay-frame';
import { applyUnderlay } from './underlay-song';

const known = new Set(['шумного', 'бала', 'средь', 'и', 'грустно', 'ты', 'мир']);
const pieces: Record<string, string[]> = { шумного: ['шум', 'но', 'го'], бала: ['ба', 'ла'], грустно: ['груст', 'но'] };
const seams: Seams = { isWord: (w) => known.has(w), cut: (w) => pieces[w.toLowerCase()] ?? [w.toLowerCase()] };

const transform = (scale = 1): FrameTransform => ({ scale, pad: 16, angle: 0, width: 1200, height: 42 });
const row = (id: number, scale = 1, offsetY = 265): RowLayout => ({ id, transform: transform(scale), offsetX: 0, offsetY });
/** A word box in a framed row, from page x to page x. */
const box = (text: string, x0: number, x1: number, scale = 1): WordBox => ({ text, x0: x0 * scale + 16, x1: x1 * scale + 16, y0: 16, y1: 48 });
const notes = (...xs: number[]) => xs.map((x, i) => ({ id: i, x, bar: 1 }));
/** Notes numbered from `first`, as the notes of a later system are in a page. */
const notesFrom = (first: number, ...xs: number[]) => xs.map((x, i) => ({ id: first + i, x, bar: 2 }));
const system = (n: ReturnType<typeof notes>, rows: RowLayout[], hasBand = true): SystemLayout => ({ staffSpace: 30, notes: n, hasBand, rows });
/** The foot of every row these tests make: offsetY 265 plus the framed height, over the page's 1100 (lane A step 2, `rowsFoot`). */
const FOOT = Math.round(((265 + transform(1).height) / 1100) * 1e5) / 1e5;
const layout = (...systems: SystemLayout[]): PageLayout => ({ width: 1200, height: 1100, systems, unfound: 0 });
const shape = (p: ReturnType<typeof seatPage>) => p.words.map((w) => w.syllables.map((s) => [s.text, s.syllabic, s.note]));

describe('pageTokens', () => {
	it('takes a framed box back to page pixels: the padding and the scale removed, the crop\'s offset added', () => {
		const t = pageTokens({ ...row(0, 2), offsetX: 100 }, [box('ты', 50, 90, 2)]);
		expect(t).toEqual([{ text: 'ты', x0: 150, x1: 190 }]);
	});

	it('splits a word at a mark inside it', () => {
		expect(pageTokens(row(0), [box('су-е', 0, 90)]).map((t) => t.text)).toEqual(['су-', 'е']);
	});

	/* Row 181 B0 step 1: the letter boxes are taken back to the page as the word's box is, and a word without them gives a token
	   without `syms`, exactly as before. If the offset were not added, a vowel would be placed a crop's width from its note. */
	it('takes a word\'s letter boxes back to page pixels as it does the word\'s box, and a word without them gives a token without syms', () => {
		const word = { ...box('ты', 50, 90, 2), symbols: [{ text: 'т', x0: 116, y0: 16, x1: 136, y1: 48 }, { text: 'ы', x0: 136, y0: 16, x1: 156, y1: 48 }] };
		const [withSyms] = pageTokens({ ...row(0, 2), offsetX: 100 }, [word]);
		expect(withSyms.syms).toEqual([{ c: 'т', x0: 150, x1: 160 }, { c: 'ы', x0: 160, x1: 170 }]);
		const [without] = pageTokens({ ...row(0, 2), offsetX: 100 }, [box('ты', 50, 90, 2)]);
		expect('syms' in without).toBe(false);
	});
});

describe('pageTokens, the dash that is the print\'s line', () => {
	// A dash 20 page-pixels wide. The row's ink is 32 framed px high: 32 page px at scale 1, 16 at scale 2, 64 at scale 0.5.
	const dash = (scale: number) => pageTokens(row(0, scale), [box('—', 100, 120, scale)]).map((t) => t.text);

	/* Integration step 7c: a long dash is an empty mark that keeps its flag, so the row's words end at it (`underlay-tokens.ts`). The page's
	   words join across it only where `seatPage`'s join test passes. A dash not wider than half the ink height stays a hyphen, a
	   joint. If this changes, the row's words sew across a dash and the seats move, or a word splits at a hyphen it should cross. */
	it('is an empty mark flagged long where it is wider than half the ink height on the page, and a joint where it is not (row 181 step 7c)', () => {
		const long = (scale: number) => pageTokens(row(0, scale), [box('—', 100, 120, scale)]).map((t) => [t.text, t.longDash === true]);
		expect(long(1)).toEqual([['', true]]);
		expect(long(2)).toEqual([['', true]]);
		expect(long(0.5)).toEqual([['—', false]]);
		expect(dash(1)).toEqual(['']);
	});
});

describe('seatPage', () => {
	it('seats the words of a row under the notes of its system, a word the engine cuts across several', () => {
		const page = seatPage(layout(system(notes(100, 200, 300, 400, 500), [row(0)])), [[box('Средь', 90, 110), box('шумного', 180, 320), box('бала', 380, 520)]], seams);
		expect(page.systems).toEqual([{ written: true, bars: [1, 1], why: null, foot: FOOT, line: 0 }]);
		// Six units for five notes: «но» is the one the least-cost alignment leaves out, and the word keeps it with no note.
		expect(shape(page)).toEqual([
			[['Средь', 'single', 0]],
			[['шум', 'begin', 1], ['го', 'end', 2]],
			[['ба', 'begin', 3], ['ла', 'end', 4]],
		]);
		expect(page.words[1].noteless).toEqual([{ before: 1, text: 'но' }]);
		expect(page.stats).toMatchObject({ systems: 1, banded: 1, rows: 1, russianRows: 1, systemsRussian: 1, tokens: 3, seated: 5, unseated: 1 });
	});

	it('keeps the capital and the mark of the print on the syllable', () => {
		const page = seatPage(layout(system(notes(100, 200), [row(0)])), [[box('Грустно,', 80, 220)]], seams);
		expect(shape(page)).toEqual([[['Груст', 'begin', 0], ['но,', 'end', 1]]]);
	});

	it('does not seat a row that is not Russian, and says the system took no words', () => {
		const page = seatPage(layout(system(notes(100, 200), [row(0)])), [[box('Wohl', 80, 120), box('dem', 180, 220)]], seams);
		expect(page.systems).toEqual([{ written: false, bars: [1, 1], why: 'no Russian row', foot: FOOT }]);
		expect(page.words).toEqual([]);
		expect(page.stats).toMatchObject({ russianRows: 0, systemsRussian: 0 });
	});

	it('writes nothing for a system with no band, and says why', () => {
		const page = seatPage(layout(system(notes(100), [], false)), [], seams);
		expect(page.systems).toEqual([{ written: false, bars: [1, 1], why: 'no band' }]);
		expect(page.stats.banded).toBe(0);
	});

	it('seats the first Russian row of a system, and skips a German row above it and a second verse below', () => {
		const rows = [row(0), row(1, 1, 300), row(2, 1, 340)];
		const page = seatPage(layout(system(notes(100, 300), rows)), [[box('Wohl', 80, 120), box('dem', 180, 220)], [box('бала', 80, 320)], [box('мир', 80, 120), box('ты', 280, 320)]], seams);
		expect(shape(page)).toEqual([[['ба', 'begin', 0], ['ла', 'end', 1]]]);
		expect(page.stats).toMatchObject({ rows: 3, russianRows: 2, systemsRussian: 1 });
	});

	it('never seats a row the reader was unsure of, though the dictionary holds its words, and says which row it read and that another stood there (row 227)', () => {
		const sure = (conf: number, ...boxes: ReturnType<typeof box>[]) => boxes.map((b) => ({ ...b, conf }));
		const german = sure(9, box('мир', 80, 120), box('бала', 180, 220), box('мир', 280, 320));
		const under = seatPage(layout(system(notes(100, 200, 300), [row(0), row(1)])), [german, sure(80, box('мир', 80, 120))], seams);
		expect(shape(under)).toEqual([[['мир', 'single', 0]]]);
		expect(under.systems[0]).toMatchObject({ written: true, line: 1, otherLine: true });
		const alone = seatPage(layout(system(notes(100, 200, 300), [row(0)])), [german], seams);
		expect(alone.systems[0]).toMatchObject({ written: false, why: 'no Russian row', otherLine: true });
	});

	it('keeps the words of the system that has a Russian row where another of the page has none, and says which, with its bars', () => {
		const page = seatPage(layout(system(notes(100), [row(0)]), system(notesFrom(10, 100, 200), [row(1)])), [[box('мир', 80, 120)], [box('qq', 80, 120)]], seams);
		expect(page.systems).toEqual([
			{ written: true, bars: [1, 1], why: null, foot: FOOT, line: 0 },
			{ written: false, bars: [2, 2], why: 'no Russian row', foot: FOOT },
		]);
		expect(shape(page)).toEqual([[['мир', 'single', 0]]]);
	});

	it('gives a system the first and the last bar of its notes, as homr numbers them on the page', () => {
		const n = [{ id: 0, x: 100, bar: 7 }, { id: 1, x: 200, bar: 8 }, { id: 2, x: 300, bar: 9 }];
		expect(seatPage(layout(system(n, [row(0)])), [[box('qq', 80, 120)]], seams).systems).toEqual([{ written: false, bars: [7, 9], why: 'no Russian row', foot: FOOT }]);
	});

	it('gives a system with no note no bars', () => {
		expect(seatPage(layout(system([], [], false)), [], seams).systems).toEqual([{ written: false, bars: null, why: 'no band' }]);
	});

	it('carries a word across a system break: a hyphen at the end of one row joins the first token of the next', () => {
		const page = seatPage(layout(system(notes(100, 200), [row(0)]), system(notesFrom(10, 100, 300), [row(1)])), [[box('Средь', 80, 120), box('шум-', 180, 220)], [box('ного', 80, 140), box('мир', 280, 320)]], seams);
		expect(page.words.map((w) => w.syllables.map((s) => s.text).join(''))).toEqual(['Средь', 'шумного', 'мир']);
	});

	it('leaves a surplus token unseated and counts it, never putting it on a neighbouring note', () => {
		const page = seatPage(layout(system(notes(100, 300), [row(0)])), [[box('мир', 90, 110), box('и', 190, 210), box('ты', 290, 310)]], seams);
		expect(shape(page).flat().map((s) => s[2])).toEqual([0, 1]);
		expect(page.stats).toMatchObject({ seated: 2, unseated: 1 });
	});

	it('seats no token on a note a tie stops on', () => {
		const n = [{ id: 0, x: 100, bar: 1 }, { id: 1, x: 200, bar: 1, tiedInto: true }, { id: 2, x: 300, bar: 1 }];
		const page = seatPage(layout(system(n, [row(0)])), [[box('мир', 90, 110), box('ты', 190, 210)]], seams);
		expect(shape(page).flat().map((s) => s[2])).toEqual([0, 2]);
	});

	it('has no system, and no words, for a page with no voice note', () => {
		const page = seatPage(layout(), [], seams);
		expect(page).toMatchObject({ systems: [], words: [] });
	});

	it('counts the sewn words of two letters or more that the dictionary holds', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), [[box('мир', 80, 120), box('ты', 180, 220), box('zzz', 280, 320)]], seams);
		expect(page.stats).toMatchObject({ words: 3, known: 2 });
		expect(page.systems.map((x) => x.written)).toEqual([true]);
	});

	it('reads nothing for a row the reader gave no answer for', () => {
		const page = seatPage(layout(system(notes(100), [row(0)])), [], seams);
		expect(page.systems.map((x) => x.written)).toEqual([false]);
		expect(page.stats.tokens).toBe(0);
	});
});

describe('seatPage, a syllable placed by its vowel\'s ink (row 181 B0)', () => {
	/* «бала» printed 0 to 100 with its second vowel at 70 to 90. By the letter share «ла» stands at 75 and takes the note at 70; by the
	   vowel's ink it stands at 80 and takes the note at 86. If `cutUnits` fell back to the share, the second assertion would fail. */
	const letters = [['б', 0, 10], ['а', 15, 35], ['л', 50, 65], ['а', 70, 90]] as const;
	const sym = (c: string, x0: number, x1: number) => ({ text: c, x0: x0 + 16, x1: x1 + 16, y0: 16, y1: 48 });
	const withInk: WordBox = { ...box('бала', 0, 100), symbols: letters.map(([c, a, b]) => sym(c, a, b)) };
	const noInk = box('бала', 0, 100);
	const where = (read: WordBox) => shape(seatPage(layout(system(notes(25, 70, 86), [row(0)])), [[read]], seams)).map((w) => w.map((s) => s[2]));

	it('seats the second syllable on the note at its vowel, and on the share\'s note where the reader gave no letter boxes', () => {
		expect(where(withInk)).toEqual([[0, 2]]);
		expect(where(noInk)).toEqual([[0, 1]]);
	});

	it('counts the boxes by the seated row: placed with ink, a token fallback without', () => {
		const withStats = seatPage(layout(system(notes(25, 70, 86), [row(0)])), [[withInk]], seams).stats.vowelBoxes;
		expect(withStats).toEqual({ placed: 2, fallbackNoMatch: 0, fallbackNoVowel: 0 });
		const withoutStats = seatPage(layout(system(notes(25, 70, 86), [row(0)])), [[noInk]], seams).stats.vowelBoxes;
		expect(withoutStats).toEqual({ placed: 0, fallbackNoMatch: 1, fallbackNoVowel: 0 });
	});
});

describe('seatPage, the row fallback (dictionary sewing)', () => {
	const sewn = new Set(['тейской', 'мелочи', 'незаглушимый', 'шопот', 'мир', 'ты']);
	const sewing: Seams = { isWord: (w) => sewn.has(w), cut: (w) => [w.toLowerCase()] };
	const spaced = (...texts: string[]) => texts.map((t, i) => box(t, 40 + i * 60, 80 + i * 60));
	const print = spaced('тейской', 'ме', 'ло', 'чи', 'неза.', 'глу.', 'шимый', 'шо', 'пот,');

	it('seats the row of a system where no row is Russian, its low marks read as hyphens where the dictionary joins, and counts the system', () => {
		const page = seatPage(layout(system(notes(...print.map((b) => b.x0 - 16)), [row(0)])), [print], sewing);
		expect(page.systems).toEqual([{ written: true, bars: [1, 1], why: null, foot: FOOT, line: 0 }]);
		expect(page.stats).toMatchObject({ fallback: 1, russianRows: 0, systemsRussian: 0, seated: 9 });
		expect(page.words.flatMap((w) => w.syllables.map((y) => y.text))).toEqual(['тейской', 'ме', 'ло', 'чи', 'неза', 'глу', 'шимый', 'шо', 'пот,']);
	});

	it('leaves the banner: the system is written, so applyUnderlay does not name its bars', () => {
		const page = seatPage(layout(system(notes(...print.map((b) => b.x0 - 16)), [row(0)])), [print], sewing);
		const xml = `<score-partwise><part id="P1"><measure number="1"><note><pitch/></note></measure></part></score-partwise>`;
		const out = applyUnderlay([xml], [{ ...page, ms: { prepare: 0, read: 0, seat: 0 } }]);
		expect(out.unread).toEqual([]);
		expect(out.unreadBars).toEqual([]);
	});

	it('seats nothing for a row of noise, and says the system took no words', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), [spaced('і', 'у', 'т')], sewing);
		expect(page.systems).toEqual([{ written: false, bars: [1, 1], why: 'no Russian row', foot: FOOT }]);
		expect(page.stats.fallback).toBe(0);
	});

	it('does not run where a row already passes: the Russian row is seated, a sewable row below it is not', () => {
		const rows = [row(0), row(1, 1, 300)];
		const page = seatPage(layout(system(notes(100, 200), rows)), [[box('мир', 80, 120), box('ты', 180, 220)], print], sewing);
		expect(shape(page)).toEqual([[['мир', 'single', 0]], [['ты', 'single', 1]]]);
		expect(page.stats).toMatchObject({ fallback: 0, russianRows: 1, systemsRussian: 1 });
	});

	it('skips a system with no free note', () => {
		const page = seatPage(layout(system([], [row(0)])), [print], sewing);
		expect(page.systems).toEqual([{ written: false, bars: null, why: 'no Russian row', foot: FOOT }]);
		expect(page.stats.fallback).toBe(0);
	});
});

describe('seatPage with the transcription\'s clitic call (brief r5 step 4)', () => {
	const withClitics: Seams = { ...seams, clitics: (words) => words.map((w) => (w === 'в' ? 'proclitic' : null)) };
	const row3 = [[box('в', 80, 100), box('мир', 190, 230), box('ты', 290, 320)]];

	it('seats a printed «в» on the note of its host, as the slot «в мир», and leaves the next note to the next word', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), row3, withClitics);
		expect(shape(page)).toEqual([[['в мир', 'single', 1]], [['ты', 'single', 2]]]);
		expect(page.stats.clitics).toEqual({ folded: 1, left: 0, ownNote: 1 });
		// «в» is printed at x 90, nearest the first note, and its host at 210, nearest the second: counted, and still folded.
		expect(page.stats.counted.ownNote).toEqual([{ text: 'в', x: 90, system: 1, row: 1 }]);
	});

	// Was (the stage 2b reader as built): a lone «в» took a note of its own where the call is not given, notes [0, 1, 2].
	// Now: a vowelless unit takes no note on any path (CONTRACT §0.1), so «в» is dropped and counted, and «мир» and «ты» keep notes 1 and 2.
	it('drops a lone «в» where the call is not given: it takes no note', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), row3, seams);
		expect(shape(page).flat().map((s) => [s[0], s[2]])).toEqual([['мир', 1], ['ты', 2]]);
		expect(page.stats.clitics).toEqual({ folded: 0, left: 0, ownNote: 0 });
		expect(page.stats.dropped).toEqual({ vowelless: 1, stray: 0 });
	});
});

describe('seatPage counts the notes that break one vowel per note, and changes none (brief r5 step 7C)', () => {
	it('finds no note of two vowels where the alignment left «но» out: it joins no other syllable (N.204, row K-B1)', () => {
		const page = seatPage(layout(system(notes(100, 200, 300, 400, 500), [row(0)])), [[box('Средь', 90, 110), box('шумного', 180, 320), box('бала', 380, 520)]], seams);
		expect(page.stats.counted.breaches.map((b) => [b.text, b.kind])).toEqual([]);
	});

	it('counts nothing where every note holds one vowel', () => {
		const page = seatPage(layout(system(notes(100, 200), [row(0)])), [[box('мир', 90, 110), box('ты', 190, 210)]], seams);
		expect(page.stats.counted.breaches).toEqual([]);
		expect(page.stats.counted.manyVowels).toEqual({ cut: [], merged: [] });
	});
});

describe('seatPage, one vowel per note (CONTRACT §0.1)', () => {
	const old = new Set([...known, 'поѣду']);
	const oldSeams: Seams = { isWord: (w) => old.has(w), cut: (w) => (w.toLowerCase() === 'поѣду' ? ['по', 'ѣ', 'ду'] : pieces[w.toLowerCase()] ?? [w.toLowerCase()]) };

	it('drops a vowelless unit between two syllables: it takes no note, and the syllables after it keep theirs', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), [[box('мир', 90, 110), box('т', 190, 210), box('ты', 290, 310)]], seams);
		expect(shape(page)).toEqual([[['мир', 'single', 0]], [['ты', 'single', 2]]]);
		expect(page.stats.dropped).toEqual({ vowelless: 1, stray: 0 });
		// `units` counts what is seated: the dropped unit is not one.
		expect(page.stats.units).toBe(2);
	});

	it('drops a lone «І» at a row\'s start as a stray mark, though і is a vowel letter', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), [[box('І', 90, 110), box('мир', 190, 210), box('ты', 290, 310)]], seams);
		expect(shape(page)).toEqual([[['мир', 'single', 1]], [['ты', 'single', 2]]]);
		expect(page.stats.dropped).toEqual({ vowelless: 0, stray: 1 });
	});

	it('keeps all three pieces of «поѣду» cut into «по», «ѣ», «ду»: a piece the cut made is not a stray mark', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), [[box('поѣду', 80, 320)]], oldSeams);
		expect(shape(page).flat().map((s) => s[2])).toEqual([0, 1, 2]);
		expect(page.words[0].syllables.map((s) => s.text.replace(/-$/, ''))).toEqual(['по', 'ѣ', 'ду']);
		expect(page.stats.dropped).toEqual({ vowelless: 0, stray: 0 });
	});

	it('keeps «гѣ»: ѣ is a vowel in a word that holds other letters', () => {
		const page = seatPage(layout(system(notes(100, 200), [row(0)])), [[box('гѣ', 90, 110), box('мир', 190, 210)]], oldSeams);
		expect(shape(page).flat().map((s) => [s[0], s[2]])).toEqual([['гѣ', 0], ['мир', 1]]);
	});

	it('leaves a cue printed over the piano unseated while the voice rests, and the lyric keeps its notes (rule 2)', () => {
		// Voice notes from x 300; «Дудка» printed at x 50. Median gap 100, reach 200, its distance 250.
		const page = seatPage(layout(system(notes(300, 400, 500), [row(0)])), [[box('Дудка', 30, 70), box('мир', 290, 310), box('ты', 390, 410)]], seams);
		expect(shape(page).flat().map((s) => [s[0], s[2]])).toEqual([['мир', 0], ['ты', 1]]);
		expect(page.stats.unseated).toBe(1);
	});
});

describe('seatPage counts the sung notes that carry no syllable (N.135 step 5)', () => {
	const one = [[box('мир', 90, 110)]];
	const kinds = (page: ReturnType<typeof seatPage>) => page.stats.counted.breaches.map((b) => [b.id, b.kind]);

	it('reports a sung note with no syllable that is not a continuation, over every note of the system, not only the notes with words', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), one, seams);
		expect(kinds(page)).toEqual([[1, 'no-syllable'], [2, 'no-syllable']]);
		expect(page.stats.counted.perSystem).toEqual([{ system: 1, free: 3, slurFree: 3, units: 1, slurReading: false }]);
	});

	it('takes continuation from the notes: a note tied into, or under an extender, is not a breach', () => {
		const n = notes(100, 200, 300);
		n[1] = { ...n[1], tiedInto: true } as (typeof n)[number];
		n[2] = { ...n[2], underExtender: true } as (typeof n)[number];
		const page = seatPage(layout(system(n, [row(0)])), one, seams);
		expect(kinds(page)).toEqual([]);
		expect(page.stats.counted.perSystem).toEqual([{ system: 1, free: 1, slurFree: 1, units: 1, slurReading: false }]);
	});

	it('counts units after the vowelless drop, and only for a system that was seated', () => {
		const page = seatPage(layout(system(notes(100, 200), [row(0)]), system(notesFrom(10, 100), [], false)), [[box('мир', 90, 110), box('т', 190, 210)]], seams);
		expect(page.stats.counted.perSystem).toEqual([{ system: 1, free: 2, slurFree: 2, units: 1, slurReading: false }]);
		expect(kinds(page)).toEqual([[1, 'no-syllable']]);
	});
});

describe('seatPage, the slur gate per system (row 177 step 2): decided, recorded, not yet applied', () => {
	// Notes at 100, 200, 300; `slurred` lists the indices carried as `inSlur` (what `voiceNotes` marks after a slur's start).
	const withFlags = (xs: number[], flags: Record<number, { inSlur?: boolean; tiedInto?: boolean }>) => notes(...xs).map((n, i) => ({ ...n, ...flags[i] }));
	const gate = (n: ReturnType<typeof notes>, boxes: WordBox[]) => seatPage(layout(system(n, [row(0)])), [boxes], seams).stats.counted.perSystem;

	it('takes the slur reading where the slurred notes make the free notes and the units come out even (song 2 bar 8: «ка» over two slurred notes, the next syllable after them)', () => {
		const n = withFlags([100, 200, 300], { 1: { inSlur: true } });
		expect(gate(n, [box('ка', 90, 110), box('мир', 290, 310)])).toEqual([{ system: 1, free: 3, slurFree: 2, units: 2, slurReading: true }]);
	});

	it('leaves a phrasing slur over a syllabic passage as today: three units on three notes, the slur makes the free notes fewer', () => {
		const n = withFlags([100, 200, 300], { 1: { inSlur: true }, 2: { inSlur: true } });
		expect(gate(n, [box('ка', 90, 110), box('мир', 190, 210), box('ты', 290, 310)])).toEqual([{ system: 1, free: 3, slurFree: 1, units: 3, slurReading: false }]);
	});

	it('does not take the reading where the counts disagree either way: the slur leaves more free notes than units', () => {
		const n = withFlags([100, 200, 300, 400], { 1: { inSlur: true } });
		expect(gate(n, [box('ка', 90, 110), box('мир', 390, 410)])).toEqual([{ system: 1, free: 4, slurFree: 3, units: 2, slurReading: false }]);
	});

	it('reads a tie and a slur on the same notes: the tied note is not free either way, the slurred free note makes the counts even', () => {
		const n = withFlags([100, 200, 300, 400], { 1: { tiedInto: true, inSlur: true }, 2: { inSlur: true } });
		expect(gate(n, [box('ка', 90, 110), box('мир', 390, 410)])).toEqual([{ system: 1, free: 3, slurFree: 2, units: 2, slurReading: true }]);
	});

	it('does not take the reading where the only slurred notes are already tied into: the ties-only count is the same, so there is nothing to observe', () => {
		const n = withFlags([100, 200], { 1: { tiedInto: true, inSlur: true } });
		expect(gate(n, [box('мир', 90, 110)])).toEqual([{ system: 1, free: 1, slurFree: 1, units: 1, slurReading: false }]);
	});

	it('applies the reading it took at every site: the melisma note takes no syllable and is not a breach, and the next syllable seats after the pair', () => {
		// «мир» stands at 210, beside the slurred note 200. Read by ties alone it drifts onto 200 and leaves 300 empty; read by the slur the only
		// free note left for it is 300.
		const read = [[box('ка', 90, 110), box('мир', 190, 230)]];
		const ties = seatPage(layout(system(notes(100, 200, 300), [row(0)])), read, seams);
		const slur = seatPage(layout(system(withFlags([100, 200, 300], { 1: { inSlur: true } }), [row(0)])), read, seams);
		expect(shape(ties)).toEqual([[['ка', 'single', 0]], [['мир', 'single', 1]]]);
		expect(ties.stats.counted.breaches.map((b) => [b.id, b.kind])).toEqual([[2, 'no-syllable']]);
		expect(shape(slur)).toEqual([[['ка', 'single', 0]], [['мир', 'single', 2]]]);
		expect(slur.stats.counted.breaches).toEqual([]);
	});

	it('does not take the reading where its free notes stand away from the words, so that one gets no note (Glazunov op. 27 no. 2)', () => {
		const n = withFlags([100, 150, 200, 700, 800], { 3: { inSlur: true }, 4: { inSlur: true } });
		const page = seatPage(layout(system(n, [row(0)])), [[box('ка', 90, 110), box('мир', 690, 710), box('ты', 790, 810)]], seams);
		expect(shape(page)).toEqual([[['ка', 'single', 0]], [['мир', 'single', 3]], [['ты', 'single', 4]]]);
	});

	it('leaves a system whose counts disagree exactly as it would be with no slur flags at all', () => {
		const flagged = withFlags([100, 200, 300], { 1: { inSlur: true }, 2: { inSlur: true } });
		const read = [[box('ка', 90, 110), box('мир', 190, 210), box('ты', 290, 310)]];
		const a = seatPage(layout(system(notes(100, 200, 300), [row(0)])), read, seams);
		const b = seatPage(layout(system(flagged, [row(0)])), read, seams);
		expect(b.words).toEqual(a.words);
		expect(b.stats.counted.breaches).toEqual(a.stats.counted.breaches);
		expect(b.stats.counted.manyVowels).toEqual(a.stats.counted.manyVowels);
		expect(b.stats.counted.perSystem[0]).toMatchObject({ free: 3, slurReading: false });
	});

	it('reads a slur whose start note is the last note of one system in the next: the first system takes nothing, the second\'s first note is a melisma', () => {
		const first = system(notes(100, 200), [row(0)]);
		// System 2 is the page\'s second: its first note is after the slur\'s start (the last note above) and its stop; its second note is free.
		const second = system(withFlags([100, 200], { 0: { inSlur: true } }).map((n) => ({ ...n, id: n.id + 10, bar: 2 })), [row(1)]);
		const page = seatPage(layout(first, second), [[box('ка', 90, 110), box('мир', 190, 210)], [box('ты', 190, 210)]], seams);
		expect(page.stats.counted.perSystem).toEqual([
			{ system: 1, free: 2, slurFree: 2, units: 2, slurReading: false },
			{ system: 2, free: 2, slurFree: 1, units: 1, slurReading: true },
		]);
		expect(shape(page)).toEqual([[['ка', 'single', 0]], [['мир', 'single', 1]], [['ты', 'single', 11]]]);
		expect(page.stats.counted.breaches).toEqual([]);
	});

	it('ends a word at a line that sustains its vowel, though the reader wrote a hyphen after it and the dictionary joins the two (Mussorgsky, Sunless no. 4)', () => {
		const joining: Seams = { ...seams, isWord: (w) => known.has(w) || w === 'вини' };
		const read = [[box('ви', 90, 110), box('—', 120, 150), box('-ни', 280, 320)]];
		const seated = (lines?: [number, number][]) => shape(seatPage(layout(system(notes(100, 300), [{ ...row(0), ...(lines ? { lines } : {}) }])), read, joining));
		expect(seated()).toEqual([[['ви', 'begin', 0], ['ни', 'end', 1]]]);
		expect(seated([[114, 210]])).toEqual([[['ви', 'single', 0]], [['ни', 'single', 1]]]);
		// One that runs on under the next letters is a slur or a beam of the piano's, and changes nothing.
		expect(seated([[114, 500]])).toEqual(seated());
	});

	it('counts a folded clitic\'s own note on the reading the system took (underlay-clitics.ts: the free notes enter that count only)', () => {
		const withClitics: Seams = { ...seams, clitics: (words) => words.map((w) => (w === 'в' ? 'proclitic' : null)) };
		const read = [[box('ка', 90, 110), box('в', 190, 210), box('мир', 290, 310)]];
		const slurred = seatPage(layout(system(withFlags([100, 200, 300], { 1: { inSlur: true } }), [row(0)])), read, withClitics);
		const plain = seatPage(layout(system(notes(100, 200, 300), [row(0)])), read, withClitics);
		// The clitic stands over note 200. By ties alone 200 is a note of its own for it (counted); read as a melisma it is not a free note.
		expect(plain.stats.clitics.ownNote).toBe(1);
		expect(slurred.stats.counted.perSystem[0].slurReading).toBe(true);
		expect(slurred.stats.clitics.ownNote).toBe(0);
		// Free notes never change the units the clitic fold makes.
		expect(shape(slurred).map((w) => w.map((y) => y[0]))).toEqual(plain.words.map((w) => w.syllables.map((y) => y.text)));
	});
});

/* Lane 105 (`brief-code-long-dash-joins-the-word_r4_2026-12-04.md`): a long dash between two syllables joins the page's words where the
   print and the dictionary both witness it, and stays the empty mark otherwise. The seats never move: only the words do. If this fails,
   «тебя» reads as «те» and «бя» again, or two words the print keeps apart are sewn into one. */
describe('seatPage, a long dash between two syllables (lane 105)', () => {
	/** A dictionary of the words given, and a cut that leaves every token whole. */
	const dict = (...words: string[]): Seams => ({ isWord: (w) => words.includes(w), cut: (w) => [w.toLowerCase()] });
	const dash = (x0: number, x1: number) => box('—', x0, x1);
	const read = (boxes: WordBox[], xs: number[], s: Seams) => seatPage(layout(system(notes(...xs), [row(0)])), [boxes], s);
	const entries = (p: ReturnType<typeof seatPage>) => (p.stats.longDashes?.entries ?? []).map((e) => [e.before, e.after, e.join, e.refused]);

	it('joins «те», long dash, «бя» into one word, begin and end, where «тебя» is a word, on the same notes', () => {
		const page = read([box('те', 80, 120), dash(130, 170), box('бя', 180, 220)], [100, 200], dict('те', 'тебя'));
		expect(shape(page)).toEqual([[['те', 'begin', 0], ['бя', 'end', 1]]]);
		expect(entries(page)).toEqual([['те', 'бя', true, null]]);
		expect(page.stats.longDashes?.entries[0]).toMatchObject({ segments: ['те', 'бя'], sewing: ['тебя'], gapBefore: 10, gapAfter: 10, mid: 0.5 });
	});

	it('keeps two pieces apart where their join is not a word, and the seats are those of the join', () => {
		const joined = read([box('те', 80, 120), dash(130, 170), box('бя', 180, 220)], [100, 200], dict('те', 'тебя'));
		const apart = read([box('те', 80, 120), dash(130, 170), box('бя', 180, 220)], [100, 200], dict('те'));
		expect(shape(apart)).toEqual([[['те', 'single', 0]], [['бя', 'single', 1]]]);
		expect(entries(apart)).toEqual([['те', 'бя', false, 'dictionary']]);
		expect(apart.stats.longDashes?.runs).toEqual([{ system: 1, row: 1, segments: ['те', 'бя'] }]);
		expect(shape(apart).flat().map((y) => y[2])).toEqual(shape(joined).flat().map((y) => y[2]));
	});

	it('keeps «ем,», long dash, «е» two words: the syllable before ends in punctuation, clause (b)', () => {
		const page = read([box('ем,', 80, 120), dash(130, 170), box('е', 180, 220)], [100, 200], dict('ем', 'еме'));
		expect(shape(page)).toEqual([[['ем,', 'single', 0]], [['е', 'single', 1]]]);
		expect(entries(page)).toEqual([['ем,', 'е', false, 'b']]);
	});

	it('does not join across a unit refused a note, clause (a)', () => {
		const page = read([box('те', 80, 108), box('ж', 110, 120), dash(130, 170), box('бя', 180, 220)], [100, 200], dict('те', 'тебя', 'тежбя'));
		expect(shape(page)).toEqual([[['те', 'single', 0]], [['бя', 'single', 1]]]);
		expect(entries(page)).toEqual([['ж', 'бя', false, 'a']]);
	});

	it('does not join two words where the one after opens with a capital letter, clause (c); a capital on a syllable that is no word is a small letter misread', () => {
		const two = read([box('по', 80, 120), dash(130, 170), box('Том', 180, 220)], [100, 200], dict('по', 'том', 'потом'));
		expect(shape(two)).toEqual([[['по', 'single', 0]], [['Том', 'single', 1]]]);
		const one = read([box('те', 80, 120), dash(130, 170), box('Бя', 180, 220)], [100, 200], dict('те', 'тебя'));
		expect(shape(one)).toEqual([[['те', 'begin', 0], ['бя', 'end', 1]]]);
		expect(entries(one)).toEqual([['те', 'Бя', false, 'c']]);
	});

	it('joins a word over a long hyphen at the end of a system, and a line that sustains the last vowel does not', () => {
		const two = (hyphen: number) =>
			seatPage(layout(system(notes(100), [row(0)]), system(notesFrom(1, 100), [row(1)])), [[box('ту', 80, 120), dash(130, 130 + hyphen)], [box('да', 80, 120)]], dict('ту', 'да', 'туда'));
		expect(shape(two(40))).toEqual([[['ту', 'begin', 0], ['да', 'end', 1]]]);
		expect(shape(two(200))).toEqual([[['ту', 'single', 0]], [['да', 'single', 1]]]);
	});

	it('says that a word may go on over the page where a long hyphen ends it', () => {
		const foot = (...more: WordBox[]) => read([box('ты', 20, 50), box('вни', 80, 120), ...more], [35, 100], dict('ты', 'внизу'));
		expect(foot(dash(130, 170)).mayGoOn).toBe(true);
		expect(foot().mayGoOn).toBeUndefined();
	});

	it('joins «кра-» and «я» over a scrap of the brace left of the notes, and not over letters among them', () => {
		const two = (x: number) =>
			seatPage(layout(system(notes(35, 100), [row(0)]), system(notesFrom(2, 600, 700), [row(1)])), [[box('ты', 20, 50), box('кра', 80, 120), dash(130, 170)], [box('т', x, x + 10), box('я', 590, 610), box('ты', 680, 720)]], dict('ты', 'края')).words.map((w) => w.syllables.map((y) => y.text).join('·'));
		expect(two(300)).toEqual(['ты', 'кра·я', 'ты']);
		expect(two(520)).toEqual(['ты', 'кра', 'я', 'ты']);
	});

	it('takes the line that opens a system, read as «І», for no letter of the word beside it (Glière op. 12 no. 6)', () => {
		const page = read([box('І', 300, 306), box('-', 330, 336), box('рвет', 580, 620), dash(640, 660), box('ся', 680, 720)], [600, 700], dict('рвется', 'урвет', 'ся'));
		expect(page.words.map((w) => w.syllables.map((y) => y.text).join('·'))).toEqual(['рвет·ся']);
		expect(page.stats.unseated).toBe(0);
	});

	it('joins both dashes of «су», «е», «ты» into «суеты»', () => {
		const page = read([box('су', 80, 120), dash(130, 170), box('е', 180, 220), dash(230, 270), box('ты', 280, 320)], [100, 200, 300], dict('ты', 'суеты'));
		expect(shape(page)).toEqual([[['су', 'begin', 0], ['е', 'middle', 1], ['ты', 'end', 2]]]);
		expect(entries(page).map((e) => e[2])).toEqual([true, true]);
	});

	it('sews «яр», «ким», «я» into «ярким» and «я»', () => {
		const page = read([box('яр', 80, 120), dash(130, 170), box('ким', 180, 220), dash(230, 270), box('я', 280, 320)], [100, 200, 300], dict('яр', 'ярким'));
		expect(shape(page)).toEqual([[['яр', 'begin', 0], ['ким', 'end', 1]], [['я', 'single', 2]]]);
		expect(entries(page)).toEqual([['яр', 'ким', true, null], ['ким', 'я', false, 'dictionary']]);
	});

	it('keeps «бала» whole and sews «слу», «чай», «но» into «случайно»: «баласлучайно» is not a word', () => {
		const boxes = [box('бала', 60, 140), dash(150, 170), box('слу', 180, 220), dash(230, 270), box('чай', 280, 320), dash(330, 370), box('но', 380, 420)];
		const page = read(boxes, [100, 200, 300, 400], dict('бала', 'но', 'случайно'));
		expect(shape(page)).toEqual([[['бала', 'single', 0]], [['слу', 'begin', 1], ['чай', 'middle', 2], ['но', 'end', 3]]]);
		expect(entries(page).map((e) => [e[2], e[3]])).toEqual([[false, 'dictionary'], [true, null], [true, null]]);
	});

	it('does not join where the dash stands beside a folded clitic', () => {
		const s: Seams = { ...dict('те', 'тебя', 'бя'), clitics: (words) => words.map((w) => (w === 'в' ? 'proclitic' : null)) };
		const page = read([box('те', 80, 120), dash(125, 150), box('в', 155, 165), box('бя', 180, 220)], [100, 200], s);
		expect(shape(page)).toEqual([[['те', 'single', 0]], [['в\u00a0бя', 'single', 1]]]);
		expect(entries(page)).toEqual([['те', 'в\u00a0бя', false, 'clitic']]);
	});

	it('never joins a dash at a row\'s edge, and counts it as edge', () => {
		const page = read([box('те', 80, 120), dash(130, 170)], [100, 200], dict('те', 'тебя'));
		expect(shape(page)).toEqual([[['те', 'single', 0]]]);
		expect(entries(page)).toEqual([['те', null, false, 'edge']]);
	});

	it('finds a pre-reform word through its modern form: «у», long dash, «дѣлъ» is «удел»', () => {
		const modern = (w: string) => w.replace(/ѣ/g, 'е').replace(/ъ$/, '');
		const known = ['дел', 'удел'];
		const s: Seams = { isWord: (w) => known.includes(w) || known.includes(modern(w)), cut: (w) => [w.toLowerCase()] };
		const page = read([box('у', 80, 120), dash(130, 170), box('дѣлъ', 180, 220)], [100, 200], s);
		expect(shape(page)).toEqual([[['у', 'begin', 0], ['дѣлъ', 'end', 1]]]);
	});

	/* DESK RULING 2026-12-04 (Fable's review of the tie-break): a tie goes to the joined word, so a run joins wherever its joined segments
	   are a word, even where every segment is a word too. If these fail, «песня» reads «пес» «ня» again, and «тихая» reads «Ти» «хая». */
	const tieCase = (pieces: string[], words: string[]) => {
		const boxes: WordBox[] = [];
		pieces.forEach((p, i) => {
			if (i > 0) boxes.push(dash(100 * i + 30, 100 * i + 70));
			boxes.push(box(p, 100 * i + 80, 100 * i + 120));
		});
		return read(boxes, pieces.map((_, i) => 100 * i + 100), dict(...words));
	};

	it('joins «пес», long dash, «ня» into «песня» though both pieces are words, and flags the tie', () => {
		const page = tieCase(['пес', 'ня'], ['пес', 'ня', 'песня']);
		expect(shape(page)).toEqual([[['пес', 'begin', 0], ['ня', 'end', 1]]]);
		expect(page.stats.longDashes?.entries.map((e) => [e.join, e.tie])).toEqual([[true, true]]);
	});

	it('joins «Ти», «ха», «я» into «тихая», both dashes, and not «Ти» and «хая»', () => {
		const page = tieCase(['Ти', 'ха', 'я'], ['ти', 'хая', 'тихая']);
		expect(shape(page)).toEqual([[['Ти', 'begin', 0], ['ха', 'middle', 1], ['я', 'end', 2]]]);
		expect(entries(page).map((e) => e[2])).toEqual([true, true]);
	});

	it('joins «не», long dash, «подвижный» into «неподвижный»', () => {
		const page = tieCase(['не', 'подвижный'], ['не', 'подвижный', 'неподвижный']);
		expect(shape(page)).toEqual([[['не', 'begin', 0], ['подвижный', 'end', 1]]]);
	});

	it('joins «надеж», long dash, «да» into «надежда»', () => {
		const page = tieCase(['надеж', 'да'], ['надеж', 'да', 'надежда']);
		expect(shape(page)).toEqual([[['надеж', 'begin', 0], ['да', 'end', 1]]]);
	});

	/* A COST PINNED ON PURPOSE (DESK RULING 2026-12-04): «по» + «том» joins into «потом» wherever the print sets a long dash between them,
	   though both are words. The long dash is the witness; the singer's cure for a wrong join is a space in LYRICS (Dann 2026-12-04 18:15). */
	it('joins «по», long dash, «том» into «потом», flagged as a tie: the ruling\'s known cost', () => {
		const page = tieCase(['по', 'том'], ['по', 'том', 'потом']);
		expect(shape(page)).toEqual([[['по', 'begin', 0], ['том', 'end', 1]]]);
		expect(page.stats.longDashes?.entries.map((e) => [e.join, e.tie])).toEqual([[true, true]]);
	});

	it('stays the print\'s line, `_`, and joins nothing in a system that took the extender marks', () => {
		const page = seatPage(layout(system(notes(100, 200, 300), [row(0)])), [[box('те', 80, 120), dash(130, 250), box('бя', 280, 320)]], dict('те', 'тебя'), { extenderArm: 'a' });
		expect(page.stats.counted.perSystem[0].extender).toBe(true);
		expect(entries(page)).toEqual([['те', 'бя', false, 'extender']]);
		expect(shape(page)).toEqual([[['те', 'single', 0]], [['бя', 'single', 2]]]);
	});
});

describe('seatPage, words printed with no space (lane 188)', () => {
	const words = new Set(['свѣжій', 'духъ', 'березы']);
	const near: Seams = { isWord: (w) => words.has(w), cut: (w) => ({ свѣжій: ['свѣ', 'жій'], березы: ['бе', 'ре', 'зы'] })[w.toLowerCase()] ?? [w.toLowerCase()] };

	it('puts them apart before the row is judged Russian, and seats each syllable', () => {
		const boxes = [box('свѣжійдухъбе', 0, 240), box('-', 250, 260), box('ре', 300, 330), box('-', 350, 360), box('зы', 400, 430)];
		const p = seatPage(layout(system(notes(30, 90, 150, 220, 315, 415), [row(0)])), [boxes], near);
		expect(p.words.map((w) => w.syllables.map((s) => s.text).join(''))).toEqual(['свѣжій', 'духъ', 'березы']);
		expect(p.stats.letterRepairs).toContainEqual({ system: 1, from: 'свѣжійдухъберезы', to: 'свѣжій духъ березы' });
	});

	it('does not take a page for an old one by the letters a German row comes back in (row 227)', () => {
		const sure = (conf: number, ...texts: string[]) => texts.map((t, i) => ({ ...box(t, 100 * i, 100 * i + 60), conf }));
		const two: Seams = { isWord: (w) => ['печаль', 'моя'].includes(w), cut: (w) => ({ печаль: ['пе', 'чаль'], моя: ['мо', 'я'] })[w.toLowerCase()] ?? [w.toLowerCase()] };
		const under = (conf: number) => seatPage(layout(system(notes(30, 130, 230), [row(0), row(1)])), [sure(80, 'печальмоя'), sure(conf, 'Ріеъ', 'Кіпйеъ', 'ѣіеъ')], two);
		expect(under(9).stats.letterRepairs).toEqual([]);
		expect(under(80).stats.letterRepairs).not.toEqual([]); // the same letters in a row that is Cyrillic do
	});
});
