/** Packing takes nothing away: what comes back is the same file, byte for byte. The real dictionary's proof is in `compact-dictionary.test.ts`. */
import { describe, expect, it } from 'vitest';
import { CompactDictionary, compileCompactDictionary } from '../src/compact';
import { packCore, packGloss, unpackCore, unpackGloss } from '../src/compact-pack';

type Entry = { s: number; e: string; f: string; p: string; l: string; t?: number };
const entry = (l: string, more: Partial<Entry> = {}): Entry => ({ s: 1, e: 'x', f: 'y', p: 'noun', l, ...more });

function build(core: Record<string, Entry>, gloss: Record<string, object> = {}, homographs: Record<string, object[]> = {}) {
	const lines = (o: object) => Object.entries(o).map((pair) => JSON.stringify(pair));
	return compileCompactDictionary({ coreLines: lines(core), glossLines: lines(gloss), homographs });
}
function comesBack(...sources: Parameters<typeof build>) {
	const { core, gloss } = build(...sources);
	const back = unpackCore(packCore(core));
	expect(Buffer.compare(back, core)).toBe(0);
	expect(Buffer.compare(unpackGloss(packGloss(gloss, core), back), gloss)).toBe(0);
	return back;
}

describe('a packed dictionary unpacks to the same bytes', () => {
	it('with words that differ within one letter’s bytes, a prefix as its own word, marks, and empty strings', () => {
		// р is D1 80 and п is D0 BF, so дар and дап part at the first byte; с and т share theirs.
		const words = ['да', 'дап', 'дар', 'дас', 'дат', 'из-за', 'ёж', 'а́', 'l’a', 'абв'];
		const back = comesBack(Object.fromEntries(words.map((w, i) => [w, entry(i % 3 ? w : '', { s: i - 3, e: i % 2 ? '' : 'the same', f: `f${i}` })])));
		const reader = CompactDictionary.open(back);
		for (const w of words) expect(reader.has(w), w).toBe(true);
	});

	it('with flags, glosses, and homographs', () => {
		comesBack(
			{ замок: entry('замок', { t: 1 }), замка: entry('замок', { t: 1 }), замки: entry('замок'), мир: entry('мир', { t: 3 }) },
			{ замка: { E: 'of a castle', F: 'du château', T: 1 }, замки: { E: 'of a castle' }, мир: { F: 'paix' } },
			{ замок: [entry('замок'), entry('замок', { s: 2 })] },
		);
	});

	it('with more lemmas than the latest 250, more letters than one byte holds, and one entry alone', () => {
		const many: Record<string, Entry> = {};
		for (let i = 0; i < 700; i++) many[`${String.fromCharCode(0x400 + (i % 200))}${i}`] = entry(`l${(i * 37) % 300}`, { e: `e${(i * 7) % 90}`, f: `f${i % 11}`, p: i % 5 ? 'verb' : 'noun' });
		comesBack(many);
		comesBack({ я: entry('я') });
	});

	it('with forty small dictionaries made at random', () => {
		let seed = 7;
		const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
		for (let round = 0; round < 40; round++) {
			const core: Record<string, Entry> = {};
			const gloss: Record<string, object> = {};
			for (let i = 0; i < 1 + random(120); i++) {
				const word = Array.from({ length: 1 + random(6) }, () => 'абпрст-ёa'[random(9)]).join('');
				core[word] = entry('абпр'.slice(random(4)) + random(4), { s: random(5) - 1, e: `e${random(5)}`, f: random(3) ? `f${random(9)}` : '', ...(random(3) ? {} : { t: 1 }) });
				if (random(2)) gloss[word] = random(2) ? { E: `E${random(6)}`, F: `F${random(6)}` } : { F: `F${random(6)}`, T: 1 };
			}
			comesBack(core, gloss);
		}
	});
});

describe('a damaged file', () => {
	const { core, gloss } = build({ мир: entry('мир'), мира: entry('мир') }, { мир: { E: 'peace' } });
	it('says so, and never opens as something else', () => {
		const packed = packCore(core);
		expect(() => unpackCore(core)).toThrow('Packed dictionary');
		expect(() => unpackCore(packed.slice(0, 40))).toThrow();
		expect(() => unpackCore(packed.slice(0, -9))).toThrow('Packed dictionary');
		const newer = packed.slice();
		newer[8] = 9;
		expect(() => unpackCore(newer)).toThrow('version 9');
		expect(() => unpackGloss(packGloss(gloss, core).slice(0, -9), core)).toThrow('Packed dictionary');
	});
});
