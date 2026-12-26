/** Which model's words a poem picture keeps, with the reader and the dictionary faked. */
import { describe, expect, it } from 'vitest';
import { readPoemPicture, type PoemModel } from './poem-picture';

const WORDS = new Set(['какъ', 'мимолетное', 'видѣнье', 'как', 'мимолётное', 'виденье']);
const known = async () => (t: string) => WORDS.has(t);

async function run(pre1918: string, modern: string) {
	const asked: PoemModel[] = [];
	const text = await readPoemPicture(async (m) => (asked.push(m), m === 'pre1918' ? pre1918 : modern), known);
	return { asked, text };
}

describe('readPoemPicture', () => {
	it('keeps the pre-1918 model\'s words for a poem in the old spelling, and reads once', async () => {
		expect(await run('Какъ мимолетное видѣнье', 'Какъ мимолетное видЪнье')).toEqual({ asked: ['pre1918'], text: 'Какъ мимолетное видѣнье' });
	});
	it('reads a poem in the modern spelling again with the stock model, which keeps ё', async () => {
		expect(await run('Как мимолетное виденье', 'Как мимолётное виденье')).toEqual({ asked: ['pre1918', 'modern'], text: 'Как мимолётное виденье' });
	});
	it('keeps the first reading where only it passes as Russian', async () => {
		expect((await run('Как мимолетное виденье', 'Кхк мимлт внн')).text).toBe('Как мимолетное виденье');
	});
	it('reads again where the first reading is empty, and asks no dictionary', async () => {
		const text = await readPoemPicture(async (m) => (m === 'modern' ? 'Как' : ' \n'), async () => { throw new Error('asked'); });
		expect(text).toBe('Как');
	});
	it('keeps the reading of the one model it has, and rejects where it has neither', async () => {
		const only = (has: PoemModel | null) => (m: PoemModel) => (m === has ? Promise.resolve('Как мимолетное виденье') : Promise.reject(new Error('offline')));
		expect(await readPoemPicture(only('pre1918'), known)).toBe('Как мимолетное виденье');
		expect(await readPoemPicture(only('modern'), known)).toBe('Как мимолетное виденье');
		await expect(readPoemPicture(only(null), known)).rejects.toThrow('offline');
	});
});
