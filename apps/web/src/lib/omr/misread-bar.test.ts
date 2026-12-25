/**
 * The bars Ilya settles for itself before the page reaches the singer (lane 195): a missed metre change shown by the
 * piano's staves (`metre-witness.ts`), a missed duplet (`triplets.ts`), a sign read as a note, a missed dot, a flag too many,
 * and a missed rest (`misread-bar.ts`). Hand-built pages of homr's output, each after the real bar its test names.
 */
import { describe, expect, it } from 'vitest';
import { joinPages, type LookAtPage } from './join-pages';
import { barFacts, labelOf, sameBeat, staffLengths, twoReaders, type MetreSeen } from './metre-witness';

const TYPE: Record<number, string> = { 48: 'whole', 24: 'half', 12: 'quarter', 6: 'eighth', 3: '16th', 1.5: '32nd' };
/** A note (or a rest, `r`) `len` divisions long, twelve to the quarter; 1.5 times a value is dotted. */
const note = (len: number, x: number, rest = false) => {
	const plain = TYPE[len] ?? TYPE[(len * 2) / 3];
	const what = rest ? '<rest/>' : '<pitch><step>C</step><octave>5</octave></pitch>';
	return `<note>${what}<duration>${len}</duration><type>${plain}</type>${TYPE[len] ? '' : '<dot/>'}<voice>1</voice><staff>1</staff><!-- imgpos: ${x}, 100 --></note>`;
};
const TIME = (b: number, t: number) => `<attributes><divisions>12</divisions><time><beats>${b}</beats><beat-type>${t}</beat-type></time></attributes>`;
/** One part's bars: numbers are notes, negative numbers rests. */
const bars = (rows: number[][], attrs: string) => rows.map((r, k) => `<measure number="${k + 1}">${k === 0 ? attrs : ''}${r.map((n, i) => note(Math.abs(n), 100 * k + 10 * i, n < 0)).join('')}</measure>`);
const page = (voice: string[], piano: string[] | null) =>
	`<score-partwise version="4.0"><part-list><score-part id="P1"><part-name/></score-part>${piano ? '<score-part id="P2"><part-name/></score-part>' : ''}</part-list><part id="P1">${voice.join('')}</part>${piano ? `<part id="P2">${piano.join('')}</part>` : ''}</score-partwise>`;
const song = (voice: number[][], piano: number[][] | null, time: [number, number]) => page(bars(voice, TIME(...time)), piano && bars(piano, TIME(...time)));
const times = (xml: string) => [...xml.matchAll(/<measure number="(\d+)">(?:(?!<\/measure>)[\s\S])*?(<time[^>]*>[\s\S]*?<\/time>)/g)].map((m) => `${m[1]}: ${labelOf(m[2])}`);
const measure = (xml: string, n: number) => xml.match(/<measure[\s\S]*?<\/measure>/g)![n - 1];
const lengths = (xml: string) => barFacts(xml.match(/<measure[\s\S]*?<\/measure>/g)!).map((b) => b.len.n / b.len.d);
const seen = (k: number, lab: string): MetreSeen => ({ x0: 100 * k - 5, top: 80, bottom: 120, space: 10, lab, why: null, courtesy: false, start: false });
const four = [12, 12, 12, 12];

describe('a metre change the reader missed, shown by the piano', () => {
	it('states 2/4 for one bar and gives the metre back (Rachmaninoff op. 14 no. 2, bar 6)', () => {
		const xml = joinPages([song([four, [6, 6, -12], four, four], [four, [12, 12], four, four], [4, 4])]);
		expect(times(xml)).toEqual(['1: 4/4', '2: 2/4', '3: 4/4']);
	});

	it('gives the metre back where the piano of the next bar is misread', () => {
		const xml = joinPages([song([four, [6, 6, -12], four, four], [four, [12, 12], [12, 12, 12, 12, 12], four], [4, 4])]);
		expect(times(xml)).toEqual(['1: 4/4', '2: 2/4', '3: 4/4']);
	});

	it('follows 5/4 and 6/4 in turn, where the page shows no tuplet number (Glazunov op. 27 no. 2)', () => {
		const five = [24, 12, 12, 12];
		const six = [24, 12, 12, 12, 12];
		const xml = joinPages([song([five, five, six, five, six, five, five], [five, five, [36, 36], [36, 24], [36, 36], [36, 24], five], [5, 4])], () => ({ numbers: [], centres: [] }));
		expect(times(xml)).toEqual(['1: 5/4', '3: 6/4', '4: 5/4', '5: 6/4', '6: 5/4']);
	});

	it('takes the signature the reader saw over one of the same length', () => {
		const six = [24, 24, 24];
		const xml = joinPages([song([[24, 36], six, [24, 36], [24, 36]], [[24, 36], six, [24, 36], [24, 36]], [5, 4])], undefined, { pages: [[seen(1, '3/2')]] });
		expect(times(xml)).toEqual(['1: 5/4', '2: 3/2', '3: 5/4']);
	});

	it('states nothing without the piano, where the piano fills the metre, or where its staves differ', () => {
		const voice = [four, [6, 6, -12], four, four];
		expect(times(joinPages([song(voice, null, [4, 4])]))).toEqual(['1: 4/4']);
		expect(times(joinPages([song(voice, [four, four, four, four], [4, 4])]))).toEqual(['1: 4/4']);
		expect(times(joinPages([song(voice, [four, [12, 12, 12], four, four], [4, 4])]))).toEqual(['1: 4/4']);
	});

	it('leaves an opening upbeat, a last bar, and a bar printed in two halves alone', () => {
		const voice = [[12], four, [12, 12], [24], four, [36]];
		expect(times(joinPages([song(voice, voice, [4, 4])]))).toEqual(['1: 4/4']);
	});

	it('does not count a staff that only rests', () => {
		expect(staffLengths([['<measure/>'], [`<measure><divisions>12</divisions>${note(48, 0, true)}</measure>`]])).toEqual([[]]);
	});

	it('states a signature two readers saw over one bar the tuplets complete, and makes up no other there (Sunless 3, bars 36 and 37)', () => {
		const facts = { len: { n: 6, d: 1 }, notes: 9, breaks: false } as unknown as Parameters<typeof twoReaders>[2];
		expect(twoReaders('3/2', 2, facts)?.stated).toBe(true);
		expect(twoReaders('3/2', 4, facts)).toBe(null);
		expect(twoReaders('4/4', 4, facts)).toBe(null);
		// The page shows C where the voice and the piano both come out at five quarters: no 5/4 is written.
		const five = [12, 12, 12, 12, 12];
		const xml = joinPages([song([four, four, five, four], [four, four, five, four], [4, 4])], undefined, { pages: [[seen(2, 'C')]] });
		expect(times(xml).some((t) => t.includes('5/4'))).toBe(false);
	});

	it('names the new metre in the beat of the old one, or in the lower figure homr read', () => {
		expect(sameBeat('6/4', { n: 5, d: 1 }, null)).toBe('5/4');
		expect(sameBeat('3/2', { n: 5, d: 1 }, null)).toBe('5/4');
		expect(sameBeat('C', { n: 3, d: 1 }, 8)).toBe('6/8');
		expect(sameBeat('4/4', { n: 9, d: 2 }, null)).toBe(null);
	});
});

describe('a duplet whose number homr left out', () => {
	/** The page shows one mark over the middle of these two notes. */
	const mark = (x: number): LookAtPage => () => ({ numbers: [], centres: [x] });

	it('reads two halves for three quarters in 6/4, printed 2 (Mussorgsky, Sunless 1, bar 17)', () => {
		const six = [24, 24, 24];
		const xml = joinPages([song([six, [24, -12, 24, 24], six], null, [6, 4])], mark(125));
		expect(lengths(xml)).toEqual([6, 6, 6]);
		expect(measure(xml, 2)).toContain('<actual-notes>4</actual-notes><normal-notes>3</normal-notes><normal-type>quarter</normal-type>');
		expect(measure(xml, 2)).toContain('<tuplet-number>2</tuplet-number>');
	});

	it('reads two duplets in a 9/8 bar left short, only with the piano filling the bar (Blumenfeld op. 42 no. 2, bar 16)', () => {
		const nine = [18, 18, 18];
		const voice = [nine, [-18, -6, 6, 6, 6], nine];
		const marks: LookAtPage = () => ({ numbers: [], centres: [115, 135] });
		expect(lengths(joinPages([song(voice, [nine, [18, 36], nine], [9, 8])], marks))).toEqual([4.5, 4.5, 4.5]);
		const wide: LookAtPage = () => ({ numbers: [], centres: [], wide: [115, 135] });
		expect(lengths(joinPages([song(voice, [nine, [18, 36], nine], [9, 8])], wide))).toEqual([4.5, 4.5, 4.5]);
		expect(lengths(joinPages([song(voice, null, [9, 8])], marks))).toEqual([4.5, 3.5, 4.5]);
	});
});

describe('a slip in one note or rest', () => {
	it('takes out a note longer than the bar where the rest fills it (Varlamov, bar 17)', () => {
		const move = (n: number) => `<backup><duration>${n}</duration></backup>`;
		const turn = `<measure number="2">${note(6, 100)}${move(6)}${note(48, 105)}${move(42)}${note(9, 110)}${note(3, 120)}</measure>`;
		const [a, , c] = bars([[6, 12], [6], [18]], TIME(3, 8));
		const xml = joinPages([page([a, turn, c], null)]);
		expect(lengths(xml)).toEqual([1.5, 1.5, 1.5]);
		expect(measure(xml, 2)).not.toContain('whole');
	});

	/** The note with a syllable under it, as `applyUnderlay` writes it before the join. */
	const sung = (n: string, text: string, syllabic = 'middle') => n.replace('</note>', `<lyric number="1"><syllabic>${syllabic}</syllabic><text>${text}</text></lyric></note>`);
	/** Each note of the bar with the syllable it sings. */
	const sings = (xml: string, n: number) => measure(xml, n).match(/<note>[\s\S]*?<\/note>/g)!.map((t) => `${/<type>(\w+)/.exec(t)![1]} ${/<text>([^<]*)/.exec(t)?.[1] ?? '-'}`);
	const move = (n: number) => `<backup><duration>${n}</duration></backup>`;
	const withBar = (bar: string) => {
		const [a, , c] = bars([[6, 12], [6], [18]], TIME(3, 8));
		return joinPages([page([a, `<measure number="2">${bar}</measure>`, c], null)]);
	};

	it('hands the syllable of the note taken out to the next sung note without one (Varlamov, bar 17: про-бу-ди-ла)', () => {
		const xml = withBar(`${sung(note(6, 100), 'бу')}${move(6)}${sung(note(48, 105), 'ди')}${move(42)}${note(9, 110)}${sung(note(3, 120), 'ла', 'end')}`);
		expect(sings(xml, 2)).toEqual(['eighth бу', 'eighth ди', '16th ла']);
	});

	it('hands it to the nearer note where both are bare (Pimpinella, bar 17: a dotted half of a second voice, printed under the quarter)', () => {
		expect(sings(withBar(`${note(6, 100)}${move(6)}${sung(note(48, 104), 'ю', 'end')}${move(42)}${note(12, 118)}`), 2)).toEqual(['eighth ю', 'quarter -']);
	});

	it('hands it to the note before where the one after has its own, and never to the end of a tie', () => {
		expect(sings(withBar(`${note(6, 100)}${move(6)}${sung(note(48, 105), 'я')}${move(42)}${sung(note(9, 110), 'ви')}${sung(note(3, 120), 'жу')}`), 2)).toEqual(['eighth я', 'eighth ви', '16th жу']);
		const tied = note(9, 110).replace('<voice>', '<tie type="stop"/><voice>');
		expect(sings(withBar(`${note(6, 100)}${move(6)}${sung(note(48, 105), 'я')}${move(42)}${tied}${note(3, 120)}`), 2)).toEqual(['eighth я', 'eighth -', '16th -']);
	});

	const dotless = [12, 6, 3, 12, 6, -3, 3];
	it('puts back the dot between an eighth and a sixteenth that share a beat (Mussorgsky, Sunless 2, bar 5)', () => {
		const xml = joinPages([song([four, dotless, four], [four, [24, 24], four], [4, 4])]);
		expect(lengths(xml)).toEqual([4, 4, 4]);
		expect(measure(xml, 2).match(/<dot\/>/g)).toHaveLength(1);
		expect(measure(xml, 2)).toContain('<duration>9</duration><type>eighth</type><dot/>');
	});

	it('changes nothing without the piano, at two such places, or where the undotted value is a rest', () => {
		expect(lengths(joinPages([song([four, dotless, four], null, [4, 4])]))[1]).toBe(3.75);
		expect(lengths(joinPages([song([four, [6, 3, -3, 6, 6, 6, -3, 6, 3], four], [four, [24, 24], four], [4, 4])]))[1]).toBe(3.5);
		// Glazunov op. 27 no. 2, bar 11: the engraver left the dot off a half rest, and a slip of the edition's stays as printed.
		const six = [24, 24, 24];
		expect(lengths(joinPages([song([six, [-24, -12, -12, -6, 6], six], [six, [36, 36], six], [6, 4])]))[1]).toBe(5);
	});

	it('takes out a triplet bracket read as a whole note, and reads the triplets (Sunless 3, bar 20)', () => {
		const xml = joinPages([song([four, [24, 48, 12, 12, 6, -6, 12], four], null, [4, 4])]);
		expect(lengths(xml)).toEqual([4, 4, 4]);
		expect(measure(xml, 2)).not.toContain('whole');
		expect(measure(xml, 2).match(/<actual-notes>3</g)).toHaveLength(6);
	});

	it('keeps a whole note where the bar does not come out without it', () => {
		expect(lengths(joinPages([song([four, [48, 12], four], null, [4, 4])]))[1]).toBe(5);
	});

	const flagged = (n: number) => n * 2; // twenty-four to the quarter, so that a 32nd is a whole number
	it('gives a sixteenth after a dotted eighth its value back (Sunless 3, bar 15)', () => {
		const row = [18, 6, 9, 1.5, 6, 6];
		const at24 = (xml: string) => xml.replace(/<duration>([\d.]+)/g, (_, d) => `<duration>${flagged(Number(d))}`).replace(/<divisions>12/g, '<divisions>24');
		const xml = joinPages([at24(song([four, row, four], [four, [24, 24], four], [4, 4]))]);
		expect(lengths(xml)).toEqual([4, 4, 4]);
		expect(measure(xml, 2)).not.toContain('32nd');
		expect(lengths(joinPages([at24(song([four, row, four], null, [4, 4]))]))[1]).toBe(3.875);
	});

	it('puts a missed rest among the rests that end a bar, and moves no sung note (Sunless 3, bar 41)', () => {
		const xml = joinPages([song([four, [12, 6, -24]], [four, [12, 12, 24]], [4, 4])]);
		expect(lengths(xml)).toEqual([4, 4]);
		expect(measure(xml, 2)).toContain('<note><rest/><duration>6</duration><voice>1</voice><type>eighth</type></note>');
		// Between sung notes, where the rest stands is not known: the bar stays as read.
		expect(lengths(joinPages([song([four, [12, 6, -12, 12], four], [four, [24, 24], four], [4, 4])]))[1]).toBe(3.5);
	});
});
