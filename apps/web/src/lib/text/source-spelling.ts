/** POEM's own spelling on TEXT's page, where the singer chose it (Dann 2026-12-29). Only the Russian line changes: no sound, stress, or meaning reads it. */
import { withoutAcute } from '@ilya/dictionary';
import { splitIntoPreLines } from '$lib/pipeline';
import type { LineData } from '$lib/types';
import { modernToken } from './modern-spelling';
import { comparePoem } from './poem-compare';

/** `lines` of `text`, each word with the spelling it has in the text, whatever the page modernised or put a ё in. An accent typed over it goes. */
export function withSourceSpelling(lines: readonly LineData[], text: string): LineData[] {
	const entries = splitIntoPreLines(text.split('\n'));
	return lines.map((line, at) => ({
		...line,
		words: entries[at]?.pieces.length === line.words.length ? line.words.map((word, i) => ({ ...word, sourceSpelling: withoutAcute(entries[at].pieces[i]) })) : line.words,
	}));
}

const LETTER = /\p{L}/u;
const CORE = /^([^\p{L}]*)(.*?)([^\p{L}]*)$/su;

/** `own` in the letters of `poet`, the same word: its capitals, its hyphens, and the marks around it stay. Null where the letters don't pair. */
function dress(own: string, poet: string): string | null {
	const [, before, word, after] = CORE.exec(own.normalize('NFC'))!;
	const letters = [...withoutAcute(poet).normalize('NFC')].filter((c) => LETTER.test(c));
	let out = '';
	let at = 0;
	let upper = false;
	for (const c of withoutAcute(word)) {
		if (LETTER.test(c)) {
			upper = c !== c.toLowerCase();
			out += upper ? letters[at++]?.toUpperCase() : letters[at++]?.toLowerCase();
		} else out += c;
	}
	if (/ъ/iu.test(letters[at] ?? '')) (at++, (out += upper && out.length > 1 ? 'Ъ' : 'ъ')); // the hard sign that today's spelling drops
	return at === letters.length ? before + out + after : null;
}

/** `lyrics`, each word that `poem` has too in the poem's own spelling, and any other in modern letters. The capitals and the marks are the lyrics'. */
export function inPoemSpelling(lyrics: string, poem: string): string {
	const cmp = comparePoem(lyrics, poem);
	if (!cmp) return lyrics;
	const poet = new Map(cmp.pairs);
	let out = '';
	let end = 0;
	cmp.lyrics.forEach((token, i) => {
		const own = lyrics.slice(token.start, token.end);
		const mate = poet.get(i);
		const spelt = mate === undefined ? null : dress(own, poem.slice(cmp.poem[mate].start, cmp.poem[mate].end));
		out += lyrics.slice(end, token.start) + (spelt ?? modernToken(own, true));
		end = token.end;
	});
	return out + lyrics.slice(end);
}
