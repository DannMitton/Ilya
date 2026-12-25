/**
 * poem-file.ts: a file that holds a poem as text (Dann, 2026-12-25: "Why won't Ilya accept a .txt? It should.").
 *
 * Asked before the score route, and it steps aside for every score: content wins over the name (`format-detection.ts`), so a MusicXML
 * file misnamed .txt is still a score. What it reads takes the road that a PDF's poem takes, to POEM, which asks before it replaces one.
 */
import type { LateArrival } from '../late-arrival';
import { detectScoreFormat, type DetectionFailure } from './format-detection';
import { readPoemDocument } from './poem-documents';
import { decodePoemBytes, isText, tidyPoem } from './poem-text';

/** The names the file picker offers for a poem. */
export const POEM_ACCEPT = '.txt,.text,.md,.markdown,.docx,.doc,.rtf,.odt,.fodt,.pages,.html,.htm,.gdoc,text/plain';
/** A file that says it is a document: where its words cannot be had, the refusal says how to go on with them. */
const DOCUMENTS = new Set(['docx', 'docm', 'dotx', 'doc', 'dot', 'rtf', 'odt', 'ott', 'fodt', 'pages', 'html', 'htm', 'xhtml']);

const extensionOf = (name: string): string => /\.([^.]+)$/.exec(name)?.[1].toLowerCase() ?? '';

/** The refusals of `detectScoreFormat` that leave open whether the file holds a poem. */
const OPEN_QUESTIONS: ReadonlySet<DetectionFailure['kind']> = new Set(['unrecognised', 'zip-unrecognised', 'json-not-mnx', 'xml-not-musicxml']);

/** A named refusal of `detectScoreFormat` that a poem can also earn: it opens with «<» or «{», and is no markup and no JSON. */
function couldBeProse(failure: DetectionFailure, bytes: Uint8Array): boolean {
	if (failure.kind === 'unrecognised') return true;
	if (failure.kind === 'xml-not-musicxml') return failure.rootElement === undefined;
	if (failure.kind !== 'json-not-mnx') return false;
	try {
		JSON.parse(decodePoemBytes(bytes));
		return false;
	} catch {
		return true;
	}
}

/** Markdown's marks are not the poet's: heading signs, bold and italic signs, and the backslash before a sign. */
const withoutMarkdown = (text: string): string =>
	text
		.replace(/^#{1,6} +/gm, '')
		.replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '$2')
		.replace(/(?<![\\*\p{L}])([*_])(?=\S)([^*_\n]+?)(?<=[^\s\\])\1(?![*\p{L}])/gu, '$2')
		.replace(/\\$/gm, '')
		.replace(/\\([!-/:-@[-`{-~])/g, '$1');

/**
 * The poem in this file, a refusal that says how to go on, or null where the file is not a poem's: the score route then answers for it.
 */
export async function readPoemFile(file: File, T: (key: string) => string): Promise<LateArrival | null> {
	const ext = extensionOf(file.name);
	// Google Drive's folder on a computer holds a link in place of the document, and may not even let it be opened.
	if (ext === 'gdoc') return { kind: 'refused', message: T('upload.err.gdoc') };
	let bytes: Uint8Array;
	try {
		bytes = new Uint8Array(await file.arrayBuffer());
	} catch {
		// Pages can save a document as a folder, which a browser cannot read as a file.
		return DOCUMENTS.has(ext) ? { kind: 'refused', message: T('upload.err.document') } : null;
	}
	const found = detectScoreFormat(file.name, bytes);
	if (found.ok || !OPEN_QUESTIONS.has(found.failure.kind)) return null;
	const words = await readPoemDocument(bytes);
	const poem = words === null ? '' : tidyPoem(words);
	if (poem !== '') return { kind: 'poem', text: poem };
	if (words !== null || DOCUMENTS.has(ext)) return { kind: 'refused', message: T('upload.err.document') };
	const markdown = ext === 'md' || ext === 'markdown';
	if (!markdown && ext !== 'txt' && ext !== 'text' && file.type !== 'text/plain') return null;
	if (!couldBeProse(found.failure, bytes)) return null;
	const decoded = decodePoemBytes(bytes);
	if (!isText(decoded)) return null;
	const text = tidyPoem(markdown ? withoutMarkdown(decoded) : decoded);
	return text === '' ? null : { kind: 'poem', text };
}
