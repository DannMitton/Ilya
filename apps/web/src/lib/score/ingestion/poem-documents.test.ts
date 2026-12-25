import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { buildZip, utf8 } from '$lib/reader/zip-fixture';
import { readPoemFile } from './poem-file';

/**
 * Lermontov, «На севере диком» (1841): public domain. The files in `fixtures/poem` were written by LibreOffice 24.2 from one page whose
 * two stanzas are two paragraphs with line breaks inside them. HTML needs the browser's parser, so `e2e/poem-file.test.ts` reads it.
 */
const POEM = `Сосна

На севере ди\u0301ком стоит одиноко
На голой вершине сосна,
И дремлет, качаясь, и снегом сыпучим
Одета, как ризой, она.

И снится ей всё, что в пустыне далёкой,
В том крае, где солнца восход,
Одна и грустна на утёсе горючем
Прекрасная пальма растёт…`;
const fixture = (name: string) => new Uint8Array(readFileSync(new URL(`./fixtures/poem/${name}`, import.meta.url)));
const read = async (name: string, body: BlobPart) => {
	const found = await readPoemFile(new File([body], name), (key) => key);
	return found?.kind === 'poem' ? found.text : found?.kind === 'refused' ? found.message : found;
};
const LOCKED = 'upload.err.document';

describe('a poem saved as a document (Dann, 2026-12-25: all text formats)', () => {
	it.each(['poem.doc', 'poem.docx', 'poem.odt', 'poem.rtf'])('%s, with its stanzas apart', async (name) => {
		expect(await read(name, fixture(name))).toBe(POEM);
	});

	it('the bytes say what it is: a Rich Text file and a new Word file named .doc', async () => {
		expect(await read('poem.doc', fixture('poem.rtf'))).toBe(POEM);
		expect(await read('poem.doc', fixture('poem.docx'))).toBe(POEM);
		expect(await read('poem', fixture('poem.docx'))).toBe(POEM);
	});
});

describe('Word', () => {
	const docx = async (body: string) =>
		read('p.docx', new Uint8Array(await buildZip([{ name: '[Content_Types].xml', data: utf8('<Types/>') }, { name: 'word/document.xml', data: utf8(`<w:document><w:body>${body}</w:body></w:document>`) }])));
	const p = (text: string) => `<w:p><w:r><w:t xml:space="preserve">${text}</w:t></w:r></w:p>`;

	it('one line to a paragraph: the empty paragraphs are the breaks, and none is added', async () => {
		expect(await docx(p('Раз') + p('Два') + '<w:p/>' + p('Три &amp; &#x438;'))).toBe('Раз\nДва\n\nТри & и');
	});
	it('leaves out what was deleted, a tab stop, and the second copy of a text box', async () => {
		const box = '<mc:AlternateContent><mc:Choice><w:txbxContent><w:p><w:r><w:t>В рамке</w:t></w:r></w:p></w:txbxContent></mc:Choice><mc:Fallback><w:p><w:r><w:t>В рамке</w:t></w:r></w:p></mc:Fallback></mc:AlternateContent>';
		expect(await docx(`<w:p><w:pPr><w:tabs><w:tab w:val="left"/></w:tabs></w:pPr><w:del><w:r><w:delText>нет</w:delText></w:r></w:del><w:r>${box}<w:t>Да</w:t></w:r></w:p>`)).toBe('В рамке\nДа');
	});
});

describe('Rich Text', () => {
	it('letters written as bytes in the table their font names, as older Russian files write them', async () => {
		const rtf = String.raw`{\rtf1\ansi\ansicpg1252\deff0{\fonttbl{\f0\fnil\fcharset0 Arial;}{\f1\fnil\fcharset204{\*\fname Arial;}Arial Cyr;}}{\*\generator Msftedit;}{\info{\title no}}\pard\f1\'cd\'ee\'f7\'fc\'b8\par \'d1\'ed\'e5\'e3\par}`;
		expect(await read('p.rtf', rtf)).toBe('Ночьё\nСнег');
	});
	it('the table the document names, where the font says nothing', async () => {
		expect(await read('p.rtf', String.raw`{\rtf1\ansi\ansicpg1251{\fonttbl{\f0 Arial;}}\f0 \'cd\'ee\'f7\'fc}`)).toBe('Ночь');
	});
	it('TextEdit on a Mac: numbers with no stand-in, and a backslash at a line end', async () => {
		expect(await read('p.rtf', '{\\rtf1\\ansi\\ansicpg1252\\cocoartf2639\n{\\fonttbl\\f0\\fswiss\\fcharset0 Helvetica;}\n\\f0 \\uc0\\u1053 \\u1086 \\u1095 \\u1100 \\\n\\\n\\u1057 \\u1085 \\u1077 \\u1075 }')).toBe('Ночь\n\nСнег');
	});
	it('leaves out headers, hidden words, and stand-ins', async () => {
		expect(await read('p.rtf', String.raw`{\rtf1{\header Page}\u1053?\u1086\'ee{\v secret}\line {\*\unknown x}\u1071?}`)).toBe('Но\nЯ');
	});
});

describe('Pages', () => {
	const varint = (n: number): number[] => (n < 0x80 ? [n] : [(n & 0x7f) | 0x80, ...varint(n >> 7)]);
	const field = (id: number, bytes: number[]) => [...varint(id * 8 + 2), ...varint(bytes.length), ...bytes];
	const number = (id: number, n: number) => [...varint(id * 8), ...varint(n)];
	const storage = (kind: number, text: string) => {
		const body = [...number(1, kind), ...field(3, [...utf8(text)])];
		const info = [...number(1, 7), ...field(2, [...number(1, 2001), ...number(3, body.length)])];
		return [...varint(info.length), ...info, ...body];
	};
	/** One Snappy block: every byte but the last six as a literal, and those as a copy of the six before. */
	const iwa = (message: number[]) => {
		const block = [...varint(message.length), 61 << 2, (message.length - 7) & 0xff, (message.length - 7) >> 8, ...message.slice(0, -6), (5 << 2) | 2, 6, 0];
		return Uint8Array.from([0, block.length & 0xff, block.length >> 8, 0, ...block]);
	};
	it('the body, a line break inside a stanza, and no header', async () => {
		const message = [...storage(1, 'Колонтитул'), ...storage(0, 'Раз\u2028Два\nТри\u2028тритри')];
		expect(await read('p.pages', new Uint8Array(await buildZip([{ name: 'Index/Document.iwa', data: iwa(message) }])))).toBe('Раз\nДва\n\nТри\nтритри');
	});
	it("Pages '09", async () => {
		const xml = '<sl:document><sf:text-storage sf:kind="header"><sf:p>Нет</sf:p></sf:text-storage><sf:text-storage sf:kind="body"><sf:text-body><sf:p>Раз<sf:br/></sf:p><sf:p>Два<sf:tab/>три<sf:br/></sf:p></sf:text-body></sf:text-storage></sl:document>';
		expect(await read('p.pages', new Uint8Array(await buildZip([{ name: 'index.xml', data: utf8(xml) }])))).toBe('Раз\nДва\tтри');
	});
});

describe('where the words cannot be had, the singer is told how to go on', () => {
	it('a link from Google Drive', async () => {
		expect(await read('Сосна.gdoc', '{"doc_id":"x"}')).toBe('upload.err.gdoc');
	});
	it('a document that is damaged, empty, or no document at all', async () => {
		const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(await read('p.docx', fixture('poem.docx').slice(0, 900))).toBe(LOCKED);
		expect(await read('p.doc', fixture('poem.doc').slice(0, 2000))).toBe(LOCKED);
		expect(await read('p.pages', 'x')).toBe(LOCKED);
		expect(await read('p.rtf', '{\\rtf1 }')).toBe(LOCKED);
		quiet.mockRestore();
	});
	it('a ZIP of something else keeps its own refusal, and a score keeps its road', async () => {
		const zip = new Uint8Array(await buildZip([{ name: 'a.txt', data: utf8('x') }]));
		expect(await read('a.zip', zip)).toBeNull();
		expect(await read('a.mxl', zip)).toBeNull();
	});
});
