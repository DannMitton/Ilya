/** A slur inside a slur, from homr's one mark a note (`nested-slurs.ts`), each case after the real bar its test names. */
import { describe, expect, it } from 'vitest';
import { nestSlurs } from './nested-slurs';

/** A bar in letters: `(` starts a slur, `)` stops one, `[` and `]` are a tie's ends, `g` before a note makes it a grace note. */
const bar = (line: string) =>
	`<measure number="1">${line
		.split(' ')
		.map((w) => {
			const marks = [...w].flatMap((c) => (c === '(' ? '<slur number="1" type="start" />' : c === ')' ? '<slur number="1" type="stop" />' : c === '[' ? '<tied type="start" />' : c === ']' ? '<tied type="stop" />' : []));
			return `<note>${w.startsWith('g') ? '<grace/>' : ''}<pitch><step>${w.replace(/[^A-G]/g, '')}</step></pitch>${marks.length ? `<notations>${marks.join('')}</notations>` : '<notations />'}</note>`;
		})
		.join('')}</measure>`;
/** Each slur of each bar as number, first note, last note, counted from 0 over the whole line. */
const slurs = (...lines: string[]) => {
	const open = new Map<string, number>();
	const out: string[] = [];
	[...nestSlurs(lines.map(bar)).join('').matchAll(/<note>.*?<\/note>/g)].forEach(([note], i) => {
		for (const [, n, type] of note.matchAll(/<slur number="(\d)" type="(\w+)"/g)) {
			if (type === 'start') open.set(n, i);
			else if (open.has(n)) out.push(`${n}: ${open.get(n)}-${i}`);
		}
	});
	return out.sort();
};

describe('nestSlurs', () => {
	it('ends two slurs on the note they share (Mussorgsky, «Где ты, звёздочка?», bar 6)', () => {
		expect(slurs('F( E F( E D) C( D C B)')).toEqual(['1: 2-4', '1: 5-8', '2: 0-4']);
	});

	it('begins two slurs on the note they share (bar 8)', () => {
		expect(slurs('C( D) C( D C) A) F')).toEqual(['1: 0-1', '1: 2-4', '2: 2-5']);
	});

	it('begins a slur on the first of two tied notes (Glazunov op. 27 no. 2, bar 15)', () => {
		expect(slurs('B( C) A[ A] B A G)')).toEqual(['1: 0-1', '2: 2-6']);
	});

	it('leaves a stop whose start homr did not see (Sunless 3, bar 33), and one after a slur from a grace note (Gurilyov, bar 25)', () => {
		for (const line of ['B( C) D C D) G', 'B gF( gG F) E) D']) expect(nestSlurs([bar(line)])).toEqual([bar(line)]);
	});

	it('leaves slurs that follow each other, and a slur that crosses the bar line, as they are', () => {
		expect(slurs('C( D) E( F)', 'G( A', 'B) C')).toEqual(['1: 0-1', '1: 2-3', '1: 4-6']);
		const across = [bar('G( A'), bar('B[ B] C) D')];
		expect(nestSlurs(across)).toEqual(across);
	});
});
