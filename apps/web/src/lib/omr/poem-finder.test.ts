/** QUEUE row 112: which pages are looked at, which model reads a block, and that one reader is alive at a time. No picture is opened here. */
import { describe, expect, it, vi } from 'vitest';
import { findPoem, type FinderDeps } from './poem-finder';

const OLD = 'Въ дымкѣ невидимкѣ\nВыплылъ мѣсяцъ вешній\nЦвѣтъ садовый дышитъ\nЯблонью черешней';
const MODERN = 'Я помню чудное мгновенье\nПередо мной явилась ты\nКак мимолётное виденье\nКак гений чистой красоты';
const GERMAN = 'ТсП ререпкКе Чез\nРаз зсПбпе УЛог\nУоп аПеп Чепеп\nОп Биз да мог';
const box = [{ cx: 0.5, cy: 0.5, w: 0.8, h: 0.025, index: 0 }];
const page = (text: string) => new Blob([text]);

function deps(over: Partial<FinderDeps> = {}) {
	const calls: string[] = [];
	const d: FinderDeps = {
		look: async (p) => ((await p.text()) === '' ? [] : [{ image: p, lines: 4, stanzas: [] }]),
		old: async (i) => (calls.push('old'), i.text()),
		modern: async (i) => (calls.push('modern'), i.text()),
		endOld: async () => void calls.push('end old'),
		endModern: async () => void calls.push('end modern'),
		knownWord: async () => (w) => (OLD + MODERN).toLowerCase().includes(w),
		...over,
	};
	return { d, calls };
}
vi.spyOn(console, 'info').mockImplementation(() => {});

describe('findPoem', () => {
	it('reads an old spelling once, and leaves its translation out', async () => {
		const { d, calls } = deps();
		expect(await findPoem([page(OLD), page(GERMAN)], [null, null], d)).toBe(OLD);
		expect(calls).toEqual(['old', 'old']);
	});

	it('reads a modern spelling again with the stock model, after the first reader has ended', async () => {
		const { d, calls } = deps();
		expect(await findPoem([page(OLD), page(MODERN)], [null, box], d)).toBe(`${OLD}\n\n${MODERN}`);
		expect(calls).toEqual(['old', 'old', 'end old', 'modern', 'end modern']);
	});

	it('opens no reader where no block is shaped like a poem, and looks at no page whose staves are not known', async () => {
		const { d, calls } = deps();
		expect(await findPoem([page(''), page(OLD)], [null, undefined], d)).toBe('');
		expect(calls).toEqual([]);
	});

	it('answers nothing where a reader fails: the score is worth more than its poem', async () => {
		const { d } = deps({ old: async () => Promise.reject(new Error('out of memory')) });
		expect(await findPoem([page(OLD)], [null], d)).toBe('');
	});
});
