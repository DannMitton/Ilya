/**
 * poem-documents.ts: a poem saved by a word processor or as a web page (Dann, 2026-12-25: "There's no reason Ilya shouldn't accept all text
 * formats for Poem input"). Word, new and old, Rich Text, OpenDocument, Apple Pages, and HTML. No library: the ZIP reader is the score
 * path's own. The bytes say which it is, never the name, so a Rich Text file named .doc is read as what it is. Loaded with the page and not
 * on demand, so that it works offline from the first visit.
 */
import { listZipEntries, readZipEntry } from '$lib/reader/zip-reader';
import { decodeScoreText } from './format-detection';
import { layParagraphs, xmlParagraphs, xmlTokens } from './poem-paragraphs';
import { decodePoemBytes } from './poem-text';
import { isRtf, rtfParagraphs } from './poem-rtf';
import { isCompoundFile, word97Paragraphs } from './poem-word97';
import { pagesParagraphs } from './poem-pages';

const attr = (attrs: string, name: string): string | undefined => new RegExp(`(?:^|\\s)${name}=["']([^"']*)["']`).exec(attrs)?.[1];

/** Word 2007 and later, and what Google Docs downloads as Word (ECMA-376, part 1, 17). */
const docxParagraphs = (xml: string): string[] =>
	xmlParagraphs(xml, {
		paragraphs: new Set(['w:p']),
		// Tracked deletions; the older copy of a text box; a paragraph's and a run's layout, whose `w:tab` is a tab STOP; ruby.
		skip: new Set(['w:del', 'w:moveFrom', 'mc:Fallback', 'w:pPr', 'w:rPr', 'w:rt']),
		stands: (name) => (name === 'w:br' || name === 'w:cr' ? '\n' : name === 'w:tab' || name === 'w:ptab' ? '\t' : name === 'w:noBreakHyphen' ? '-' : undefined),
		holdsText: (name) => name === 'w:t',
	});

/** The part that holds the body: `word/document.xml` nearly always, and otherwise what the package says. */
async function docxBody(bytes: Uint8Array, names: string[]): Promise<string | null> {
	if (!names.includes('[Content_Types].xml')) return null;
	let body = 'word/document.xml';
	if (!names.includes(body)) {
		if (!names.includes('_rels/.rels')) return null;
		for (const token of xmlTokens(decodeScoreText(await readZipEntry(bytes, '_rels/.rels')))) {
			if ('open' in token && attr(token.attrs, 'Type')?.endsWith('/officeDocument')) body = attr(token.attrs, 'Target')?.replace(/^\//, '') ?? body;
		}
	}
	return names.includes(body) ? decodeScoreText(await readZipEntry(bytes, body)) : null;
}

/** OpenDocument Text (OASIS OpenDocument 1.3, part 3, 5 and 6). */
const odtParagraphs = (xml: string): string[] =>
	xmlParagraphs(xml, {
		paragraphs: new Set(['text:p', 'text:h']),
		skip: new Set(['text:tracked-changes', 'office:annotation', 'text:note', 'text:ruby-text', 'svg:title', 'svg:desc', 'office:forms']),
		stands: (name, attrs) =>
			name === 'text:line-break' ? '\n' : name === 'text:tab' ? '\t' : name === 'text:s' ? ' '.repeat(Math.min(Number(attr(attrs, 'text:c') ?? 1), 100)) : undefined,
		holdsText: () => true,
		collapse: true,
		within: (name) => name === 'office:text',
	});

const HTML_SKIP = new Set(['HEAD', 'SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'NAV', 'BUTTON', 'SELECT', 'TEXTAREA', 'SVG', 'SUP']);
const HTML_BLOCK = new Set([
	'ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'BODY', 'CENTER', 'DD', 'DIV', 'DL', 'DT', 'FIGCAPTION', 'FIGURE', 'FOOTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HR', 'LI', 'MAIN', 'OL', 'P', 'PRE', 'SECTION', 'TABLE', 'TBODY', 'TD', 'TH', 'TR', 'UL',
]);

/** A web page, saved, or downloaded from Google Docs. The browser's own parser reads it; nothing in it runs or loads. */
function htmlParagraphs(bytes: Uint8Array): string[] {
	const out: string[] = [];
	let line = '';
	const end = (keepEmpty: boolean) => {
		const text = line.replace(/ *\n */g, '\n').replace(/^ | $/g, '');
		if (text.trim() !== '' || keepEmpty) out.push(text.trim() === '' ? '' : text);
		line = '';
	};
	const walk = (node: Node, pre: boolean) => {
		if (node.nodeType === 3) {
			const text = node.nodeValue ?? '';
			line += pre ? text : line === '' || /\s$/.test(line) ? text.replace(/[ \t\r\n]+/g, ' ').replace(/^ /, '') : text.replace(/[ \t\r\n]+/g, ' ');
			return;
		}
		if (node.nodeType !== 1 || HTML_SKIP.has(node.nodeName.toUpperCase())) return;
		if (node.nodeName === 'BR') return void (line += '\n');
		const block = HTML_BLOCK.has(node.nodeName);
		if (block) end(false);
		for (const child of node.childNodes) walk(child, pre || node.nodeName === 'PRE');
		// An empty <p>, or a <div> with only a <br>, is the writer's blank line.
		if (block) end(node.nodeName === 'P' ? (node.textContent ?? '').trim() === '' : node.nodeName === 'DIV' && line.includes('\n'));
	};
	walk(new DOMParser().parseFromString(decodePoemBytes(bytes), 'text/html').body, false);
	return out;
}

/** A page, or a piece of one. A poem that only mentions a tag does not open with it. */
const HTML_HEAD = /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<(?:!doctype html|html|head|body|meta|title|article|section|div|p|br|h[1-6]|pre|table)[\s/>]/i;

const ZIP = [0x50, 0x4b, 0x03, 0x04];
const isZip = (b: Uint8Array): boolean => ZIP.every((x, i) => b[i] === x);

async function paragraphsOf(bytes: Uint8Array): Promise<string[] | null> {
	if (isZip(bytes)) {
		const names = listZipEntries(bytes).map((e) => e.name);
		if (names.includes('content.xml') && names.includes('mimetype')) return odtParagraphs(decodeScoreText(await readZipEntry(bytes, 'content.xml')));
		const docx = await docxBody(bytes, names);
		return docx === null ? pagesParagraphs(bytes) : docxParagraphs(docx);
	}
	if (isRtf(bytes)) return rtfParagraphs(bytes);
	if (isCompoundFile(bytes)) return word97Paragraphs(bytes);
	const head = decodeScoreText(bytes.subarray(0, 2048));
	if (/<office:document[\s>]/.test(head)) return odtParagraphs(decodeScoreText(bytes));
	return HTML_HEAD.test(head) ? htmlParagraphs(bytes) : null;
}

/** The poem's text in this document, or null where the bytes are no document read here, or hold no words. */
export async function readPoemDocument(bytes: Uint8Array): Promise<string | null> {
	try {
		const paragraphs = await paragraphsOf(bytes);
		return paragraphs === null ? null : layParagraphs(paragraphs);
	} catch (err) {
		console.error('[Ilya] the document could not be read:', err);
		return null;
	}
}
