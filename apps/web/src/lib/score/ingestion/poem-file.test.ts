import { describe, expect, it } from 'vitest';
import { readPoemFile } from './poem-file';

/* Pushkin, «К***» (1825): public domain. */
const POEM = 'К ***\n\nЯ помню чудное мгновенье:\nПередо мной явилась ты,\nКак мимолётное виденье,\nКак гений чистой красоты.\n\nВ томленьях грусти безнадежной…\nВ тревогах шумной суеты,';

/** The bytes of `text` in a one-byte table, by reading the table through the decoder itself. */
function encode(text: string, label: string): Uint8Array<ArrayBuffer> {
	const table = new Map([...new TextDecoder(label).decode(Uint8Array.from({ length: 256 }, (_, i) => i))].map((c, i) => [c, i]));
	return Uint8Array.from([...text], (c) => {
		const byte = table.get(c);
		if (byte === undefined) throw new Error(`${label} has no ${c}`);
		return byte;
	});
}
function utf16(text: string, little: boolean, mark: boolean): Uint8Array<ArrayBuffer> {
	const view = new DataView(new ArrayBuffer(text.length * 2 + (mark ? 2 : 0)));
	if (mark) view.setUint16(0, 0xfeff, little);
	for (let i = 0; i < text.length; i++) view.setUint16(i * 2 + (mark ? 2 : 0), text.charCodeAt(i), little);
	return new Uint8Array(view.buffer);
}
const read = async (name: string, ...parts: BlobPart[]) => {
	const found = await readPoemFile(new File(parts, name), (key) => key);
	return found?.kind === 'poem' ? found.text : found;
};

describe('a poem saved as a text file (Dann, 2026-12-25)', () => {
	it('UTF-8, with and without its mark, with Windows line ends', async () => {
		expect(await read('poem.txt', POEM)).toBe(POEM);
		expect(await read('POEM.TXT', '\ufeff', POEM.replaceAll('\n', '\r\n'), '\r\n\r\n')).toBe(POEM);
	});

	it.each([[true, true], [false, true], [true, false], [false, false]])('UTF-16, little-endian %s, marked %s', async (little, mark) => {
		expect(await read('poem.txt', utf16(POEM, little, mark))).toBe(POEM);
	});

	const oneByte = POEM.replace('…', '.');
	for (const label of ['windows-1251', 'koi8-r', 'ibm866', 'x-mac-cyrillic', 'iso-8859-5']) {
		it(`${label}: the whole poem, one line of it, and a title in capitals`, async () => {
			for (const text of [oneByte, 'Передо мной явилась ты,', 'Я ПОМНЮ ЧУДНОЕ МГНОВЕНЬЕ', 'Ночь']) {
				expect(await read('poem.txt', encode(text, label))).toBe(text);
			}
		});
	}

	it('a Western file stays Western, and a Russian one with French in it stays Russian', async () => {
		const french = 'Où est l’été passé, la forêt légère?\nÀ demain, chère âme.';
		expect(await read('poem.txt', encode(french, 'windows-1252'))).toBe(french);
		const mixed = '«Mon ange», сказал он ей тихо,\nи вышел из комнаты.';
		expect(await read('poem.txt', encode(mixed, 'windows-1251'))).toBe(mixed);
	});

	it('й and ё written in two characters become one, and an accent stays', async () => {
		expect(await read('poem.txt', 'Мои\u0306 е\u0308лка за\u0301мок')).toBe('Мой ёлка за\u0301мок');
	});

	it('a poem that opens with a bracket', async () => {
		expect(await read('poem.txt', '<Из Гейне>\nНа севере диком')).toBe('<Из Гейне>\nНа севере диком');
		expect(await read('poem.txt', '{Отрывок}\nНа севере диком')).toBe('{Отрывок}\nНа севере диком');
	});

	it('Markdown leaves its marks behind', async () => {
		expect(await read('poem.md', '# Сосна\n\nНа севере **диком** стоит *одиноко*  \nНа голой вершине сосна\\.\\\n\\- М. Л.')).toBe('Сосна\n\nНа севере диком стоит одиноко\nНа голой вершине сосна.\n- М. Л.');
	});
});

describe('what is not a poem goes on to the score route', () => {
	it.each([
		['song.txt', '<?xml version="1.0"?><score-partwise version="4.0"></score-partwise>'],
		['song.txt', '{"mnx": {"version": 1}}'],
		['data.txt', '{"title": "x"}'],
		['page.txt', '<html><body>x</body></html>'],
		['song.mus', 'words'],
		['song.musicxml', 'words'],
		['empty.txt', ' \n'],
	])('%s: %s', async (name, body) => {
		expect(await readPoemFile(new File([body], name), (key) => key)).toBeNull();
	});
	it('a program renamed .txt', async () => {
		expect(await readPoemFile(new File([Uint8Array.from([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0, 0, 3])], 'a.txt'), (key) => key)).toBeNull();
	});
});
