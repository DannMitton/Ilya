/**
 * poem-file.ts: a file that holds a poem as text (Dann, 2026-12-25: "Why won't Ilya accept a .txt? It should.").
 *
 * Asked before the score route, and it steps aside for every score: content wins over the name (`format-detection.ts`), so a MusicXML
 * file misnamed .txt is still a score. What it reads takes the road that a PDF's poem takes, to POEM, which asks before it replaces one.
 */
import type { LateArrival } from '../late-arrival';
import { detectScoreFormat } from './format-detection';
import { decodePoemBytes, isText, tidyPoem } from './poem-text';

/** The names the file picker offers for a poem. */
export const POEM_ACCEPT = '.txt,.text,.md,.markdown,text/plain';

const extensionOf = (name: string): string => /\.([^.]+)$/.exec(name)?.[1].toLowerCase() ?? '';

/** A named refusal of `detectScoreFormat` that a poem can also earn: it opens with «<» or «{», and is no markup and no JSON. */
function couldBeProse(name: string, bytes: Uint8Array): boolean {
	const found = detectScoreFormat(name, bytes);
	if (found.ok) return false;
	if (found.failure.kind === 'unrecognised') return true;
	if (found.failure.kind === 'xml-not-musicxml') return found.failure.rootElement === undefined;
	if (found.failure.kind !== 'json-not-mnx') return false;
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

/** The poem in this file, or null where the file is not a poem's: the score route then answers for it. */
export async function readPoemFile(file: File): Promise<LateArrival | null> {
	const ext = extensionOf(file.name);
	const markdown = ext === 'md' || ext === 'markdown';
	if (!markdown && ext !== 'txt' && ext !== 'text' && file.type !== 'text/plain') return null;
	const bytes = new Uint8Array(await file.arrayBuffer());
	if (!couldBeProse(file.name, bytes)) return null;
	const decoded = decodePoemBytes(bytes);
	if (!isText(decoded)) return null;
	const text = tidyPoem(markdown ? withoutMarkdown(decoded) : decoded);
	return text === '' ? null : { kind: 'poem', text };
}
