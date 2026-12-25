/** Verses written out as their own systems, folded into one music with numbered verses (`written-verses.ts`; `OPEN.md`, "VERSES WRITTEN OUT AS THEIR OWN SYSTEMS"). */
import { describe, expect, it } from 'vitest';
import { encodeCarried, encodeNoteless, readCarriedField, readNotelessField, CARRIED_FIELD, NOTELESS_FIELD } from './carried-words';
import type { KeptSystem } from '$lib/library/kept-reading';
import { markUnreadBars, readUnreadBars } from '../unread-bars';
import { setMiscField } from '../misc-field';
import { foldVerses, recurringStarts, verseBlocks, type VerseBlock } from './written-verses';

/** A bar from its notes: «C4:со» is a quarter C4 with a word under it, «C4» one without, «C4*» an eighth. */
const bar = (n: number, notes: string, inside = ''): string =>
	`<measure number="${n}">${inside}${notes
		.split(' ')
		.map((s) => {
			const [, step, octave, eighth, , text] = /^(\w)(\d)(\*?)(:(.*))?$/.exec(s)!;
			return `<note><pitch><step>${step}</step><octave>${octave}</octave></pitch><duration>${eighth ? 2 : 4}</duration>${text ? `<lyric number="1"><syllabic>single</syllabic><text>${text}</text></lyric>` : ''}</note>`;
		})
		.join('')}</measure>`;
const song = (bars: string[]): string => `<score-partwise><part-list/><part id="P1">${bars.join('')}</part></score-partwise>`;
const system = (a: number, b: number, n = 1): KeptSystem => ({ page: 1, system: n, bars: [a, b], why: null });
const block = (at: number, mark = false, verse: number | null = null): VerseBlock => ({ bar: at, mark, verse });
const barsOf = (xml: string): string[] => xml.match(/<measure[\s\S]*?<\/measure>/g) ?? [];
const wordsIn = (b: string): string[] => [...b.matchAll(/number="(\d)"><syllabic>single<\/syllabic><text>([^<]*)/g)].map((m) => `${m[1]}${m[2]}`);

/** Body of two bars, a tail of one, and two later verses. */
const BARS = [
	bar(1, 'C4:а D4:бы', '<attributes><time>2/4</time></attributes>'),
	bar(2, 'E4:во'),
	bar(3, 'G4:ля G4:ля', '<attributes><time>3/4</time></attributes>'),
	bar(4, 'C4:га D4:ды'),
	bar(5, 'E4:ел'),
	bar(6, 'C4:жа D4:за'),
	bar(7, 'E4:их'),
];
const BLOCKS = [block(1), block(4, true), block(6, true)];
const SYSTEMS = [system(1, 2), system(3, 3), system(4, 5), system(6, 7)];

describe('foldVerses', () => {
	it('puts each verse under the first one\'s notes and repeats the body with its refrain', () => {
		const r = foldVerses(song(BARS), SYSTEMS, BLOCKS);
		const bars = barsOf(r.xml);
		expect(bars).toHaveLength(3);
		expect(bars.map(wordsIn)).toEqual([['1а', '2га', '3жа', '1бы', '2ды', '3за'], ['1во', '2ел', '3их'], ['1ля', '1ля']]);
		expect(bars[0]).toContain('<repeat direction="forward"/>');
		expect(bars[1]).not.toContain('<repeat');
		expect(bars[2]).toContain('<repeat direction="backward" times="3"/>');
		expect(r.systems).toEqual([system(1, 2), system(3, 3)]);
		expect(r.line).toBe('3 written-out verses made one music of 2 bars, bars 3 to 3 sung after every verse');
	});

	it('sings the tail once, after the last verse, where no mark sends the singer back, and says so', () => {
		const r = foldVerses(song(BARS), SYSTEMS, BLOCKS.map((b) => ({ ...b, mark: false })));
		const bars = barsOf(r.xml);
		expect(bars[1]).toContain('<repeat direction="backward" times="3"/>');
		expect(bars[2]).not.toContain('<repeat');
		expect(r.line).toContain('sung once after the last');
	});

	it('keeps what follows the last verse, numbered on, with the metre that stood there', () => {
		const xml = song([...BARS, bar(8, 'A4:но')]);
		const r = foldVerses(xml, [...SYSTEMS, system(8, 8)], BLOCKS);
		const bars = barsOf(r.xml);
		expect(bars).toHaveLength(4);
		expect(bars[3]).toContain('<measure number="4">');
		expect(wordsIn(bars[3])).toEqual(['1но']);
		expect(r.systems[2].bars).toEqual([4, 4]);
		// The third bar's 3/4 is in force in both, so nothing is said again.
		expect(bars[3]).not.toContain('<attributes>');
		const two = BARS.map((b, i) => (i === 3 ? bar(4, 'C4:га D4:ды', '<attributes><time>2/4</time></attributes>') : b));
		expect(barsOf(foldVerses(song([...two, bar(8, 'A4:но')]), SYSTEMS, BLOCKS).xml)[3]).toContain('<attributes><time>2/4</time></attributes>');
	});

	it('moves the unread bars and the left-out words with the bars', () => {
		const xml = setMiscField(markUnreadBars(song([...BARS, bar(8, 'A4:но')]), [[5, 5], [8, 8]]), CARRIED_FIELD, encodeCarried([{ at: 1, text: 'раз', far: false }, { at: 7, text: 'два', far: false }, { at: 12, text: 'три', far: false }]));
		const r = foldVerses(xml, SYSTEMS, BLOCKS);
		expect(readUnreadBars(r.xml)).toEqual([[2, 2], [4, 4]]);
		expect(readCarriedField(r.xml).map((c) => [c.at, c.text])).toEqual([[1, 'раз'], [6, 'три']]);
		expect(r.line).toContain('1 word of later verses');
	});

	it('keeps a syllable no note took beside its note, and leaves out a later verse\'s', () => {
		// The second note of bar 1 has words in the later verses only, so it is counted in the folded song and not in the file read.
		const bars = BARS.map((b, i) => (i === 0 ? bar(1, 'C4:а D4', '<attributes><time>2/4</time></attributes>') : b));
		const at = (n: number, text: string) => ({ at: n, before: false, text });
		const xml = setMiscField(song([...bars, bar(8, 'A4:но')]), NOTELESS_FIELD, encodeNoteless([at(0, 'раз'), at(1, 'два'), at(4, 'три'), at(10, 'пять')]));
		const r = foldVerses(xml, SYSTEMS, BLOCKS);
		expect(readNotelessField(r.xml)).toEqual([at(0, 'раз'), at(2, 'два'), at(5, 'пять')]);
		expect(r.line).toContain('1 syllable of later verses with no note left out');
	});

	it.each<[string, string[], VerseBlock[]]>([
		['a verse has another rhythm', BARS.map((b, i) => (i === 3 ? bar(4, 'C4*:га D4*:ды') : b)), BLOCKS],
		['a verse has a note more', BARS.map((b, i) => (i === 4 ? bar(5, 'E4:ел E4:ел') : b)), BLOCKS],
		['a verse is another tune', BARS.map((b, i) => (i === 3 ? bar(4, 'A4:га F4:ды') : b)), BLOCKS],
		['a repeat is printed inside', BARS.map((b, i) => (i === 1 ? bar(2, 'E4:во', '<barline location="left"><repeat direction="forward"/></barline>') : b)), BLOCKS],
		['the numbers are out of order', BARS, [block(1, false, 2), block(4, true, 1), block(6, true, 3)]],
		['no later verse has words in a bar', BARS.map((b, i) => (i === 4 ? bar(5, 'E4') : i === 6 ? bar(7, 'E4') : b)), BLOCKS],
		['there is one label', BARS, [block(1)]],
	])('leaves the song as printed where %s', (_, bars, blocks) => {
		const xml = song(bars);
		const r = foldVerses(xml, SYSTEMS, blocks);
		expect(r.xml).toBe(xml);
		expect(r.systems).toEqual(SYSTEMS);
	});

	it('is not stopped by one number misread among several', () => {
		expect(barsOf(foldVerses(song(BARS), SYSTEMS, [block(1, false, 1), block(4, true, 2), block(6, true, 8)]).xml)).toHaveLength(3);
	});
});

describe('where a verse can begin', () => {
	it('is where a system opens with music that another opens with', () => {
		expect(recurringStarts(song(BARS), SYSTEMS)).toEqual([0, 2, 3]);
	});

	it('gives each label its block, and each mark to the block it ends', () => {
		const labels = new Map([[0, { verse: 1 }], [2, { verse: null }], [3, { verse: 3 }]]);
		expect(verseBlocks(SYSTEMS, labels, new Set([4]))).toEqual([block(1, false, 1), block(4, true), block(6, false, 3)]);
	});
});
