/**
 * QUEUE row 112: which blocks of a page are shaped like a poem, and which of those are one. The pages here are drawn: a word is a bar of
 * ink. The thresholds were measured on 30 pages of real editions (`poem-region.ts`).
 */
import { describe, expect, it } from 'vitest';
import { freeStrips, poemBlocks, poemText } from './poem-region';

const W = 1000;
const H = 1400;
/** A white page with lines of ink: `[x0, x1, y]`, each 14 rows tall. */
function page(lines: readonly (readonly [number, number, number])[]) {
	const data = new Uint8Array(W * H).fill(240);
	for (const [x0, x1, y] of lines) for (let r = y; r < y + 14; r++) data.fill(20, r * W + x0, r * W + x1);
	return { width: W, height: H, data };
}
const all = { y0: 0, y1: 1 };
/** Two stanzas of four lines at `x`, the first at `y`, their right ends uneven. */
const poem = (x: number, y: number) => [0, 1, 2, 3, 5, 6, 7, 8].map((k) => [x, x + 250 + ((k * 37) % 60), y + k * 28] as const);

describe('where a poem may stand', () => {
	it('is the whole page where there is no music', () => {
		expect(freeStrips(null)).toEqual([all]);
	});

	it('is what the systems, with their tempo words and lyrics, leave free', () => {
		const staves = [0.35, 0.4, 0.55, 0.6].map((cy, index) => ({ cx: 0.5, cy, w: 0.8, h: 0.024, index }));
		const strips = freeStrips(staves);
		expect(strips.map((s) => [+s.y0.toFixed(3), +s.y1.toFixed(3)])).toEqual([[0, 0.314], [0.654, 1]]);
	});

	it('is nowhere on a page that is full', () => {
		const staves = Array.from({ length: 12 }, (_, i) => ({ cx: 0.5, cy: 0.06 + i * 0.08, w: 0.8, h: 0.024, index: i }));
		expect(freeStrips(staves)).toEqual([]);
	});
});

describe('a block shaped like a poem', () => {
	it('is found with its lines and its stanzas, and without the title over it', () => {
		const [b, ...rest] = poemBlocks(page([[420, 560, 100], ...poem(200, 300)]), all);
		expect(rest).toEqual([]);
		expect(b).toMatchObject({ lines: 8, stanzas: [4] });
		expect(b.y0).toBeGreaterThan(200);
		expect(b.x0).toBeLessThan(200);
		expect(b.x1).toBeGreaterThan(500);
	});

	it('is one for each column where a translation stands beside it', () => {
		const blocks = poemBlocks(page([...poem(100, 300), ...poem(550, 300)]), all);
		expect(blocks.map((b) => b.lines)).toEqual([8, 8]);
		expect(blocks[0].x1).toBeLessThan(blocks[1].x0);
	});

	it('is found under the last system of a page of music, and the systems are not looked at', () => {
		const [b] = poemBlocks(page([...poem(200, 100), ...poem(200, 1000)]), { y0: 0.6, y1: 1 });
		expect(b).toMatchObject({ lines: 8 });
		expect(b.y0).toBeGreaterThan(900);
	});

	it('is not a centred title page, nor three lines', () => {
		expect(poemBlocks(page([[300, 700, 100], [420, 580, 200], [250, 750, 330], [380, 620, 420], [460, 540, 800]]), all)).toEqual([]);
		expect(poemBlocks(page(poem(200, 300).slice(0, 3)), all)).toEqual([]);
	});
});

describe('a block that is a poem', () => {
	const lines = ['Я помню чудное мгновенье', 'Передо мной явилась ты', 'Как мимолётное виденье', 'Как гений чистой красоты'];
	const known = (w: string) => /^(помню|чудное|мгновенье|передо|мной|явилась|как|мимолётное|виденье|гений|чистой|красоты)$/.test(w);

	it('keeps its lines, with a blank line between stanzas', () => {
		expect(poemText(lines.join('\n'), { lines: 4, stanzas: [2] }, known)).toBe(`${lines[0]}\n${lines[1]}\n\n${lines[2]}\n${lines[3]}`);
	});

	it('claims no stanzas where the reader gave another number of lines than were printed', () => {
		expect(poemText(lines.join('\n'), { lines: 5, stanzas: [2] }, known)).toBe(lines.join('\n'));
	});

	it('takes ь where the reader gave ъ and only ь makes a word', () => {
		const heard = [...lines.slice(0, 2), 'Как мимолётное видънье', 'Как объятья чистой красоты'];
		const knows = (w: string) => known(w) || w === 'видьнье' || w === 'объятья';
		expect(poemText(heard.join('\n'), { lines: 4, stanzas: [] }, knows)).toBe([...lines.slice(0, 2), 'Как мимолётное видьнье', heard[3]].join('\n'));
	});

	it('is not German or English, which the reader answers in Cyrillic letters', () => {
		expect(poemText('ТсП ререпкКе Чез\nРаз зсПбпе УЛог\nУоп аПеп Чепеп\nОп Биз да мог', { lines: 4, stanzas: [] }, known)).toBeNull();
	});

	it('is not a numbered list of songs, nor scraps', () => {
		expect(poemText(lines.map((l, i) => `${i + 1}. ${l}`).join('\n'), { lines: 4, stanzas: [] }, known)).toBeNull();
		expect(poemText('как\nда\nне мной\nо', { lines: 4, stanzas: [] }, known)).toBeNull();
	});
});
