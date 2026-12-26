/**
 * THE LINE ILYA TRANSCRIBED, WHERE A SCORE PRINTS WORDS IN ANOTHER SCRIPT TOO (QUEUE row 227).
 *
 * Dann 2026-11-25 02:16: Ilya transcribes the line with the highest share of Cyrillic letters, "and names to the singer which line it
 * transcribed"; 2026-11-27 10:37: rows in English, French, German, or Italian are "safely IGNORED, not misrepresented".
 *
 * Two arrivals, one mark. A SCAN's rows are told apart by the reader (`underlay-script.ts`), and `markOtherLines` writes the mark into the
 * reading. A SCORE FILE's lines are real text, so his rule is applied as he worded it, by `cyrillicLinesOnly`: a part that has a line in
 * Cyrillic loses its lines in Latin letters before it is parsed, and the lines that stay are numbered from 1, so a German line printed
 * first is no longer the song's verse 1. The singer's own file is not changed; only the text that is parsed is.
 *
 * A line of IPA is no other language: singers write one under the Russian (the Finale copy of Sunless 1), and it stays as it was.
 *
 * The mark is one `<miscellaneous-field>`, beside the unread bars' (`unread-bars.ts`), for the same reason: a kept reading holds its MusicXML.
 * `ingest.ts` turns it into the `other-lines-left-out` warning. Pure.
 */
import { readMiscField, setMiscField } from '../misc-field';

const FIELD = 'ilya-other-lines-left-out';
/** A line is another script's with this many letters or more: a «la la» or a stray mark is no line of words. */
const MIN_LETTERS = 12;

/** The MusicXML marked as holding the Russian line alone of a print that has others. */
export const markOtherLines = (xml: string, others: boolean): string => (others ? setMiscField(xml, FIELD, 'yes') : xml);

/** Whether the MusicXML is so marked. */
export const hasOtherLines = (xml: string): boolean => readMiscField(xml, FIELD) !== undefined;

/** Letters that are the phonetic alphabet's and no language's spelling: ʃ, ə, ɨ, ˈ, ʲ. */
const IPA = /[\u0250-\u02ff]/;

const LYRIC = /<lyric\b[^>]*?(?:\/>|>[\s\S]*?<\/lyric>)/g;
const lineOf = (lyric: string): number => Number(/^<lyric\b[^>]*?\bnumber\s*=\s*["'](\d+)["']/.exec(lyric)?.[1] ?? 1);

/** The MusicXML with, in each part that has a line of words in Cyrillic, its lines in another script taken out. The text as it was, by reference, where no part has both. */
export function cyrillicLinesOnly(xml: string): string {
	let left = false;
	const out = xml.replace(/<part\b[^>]*>[\s\S]*?<\/part>/g, (part) => {
		const lines = new Map<number, { cyrillic: number; letters: number; ipa: boolean }>();
		for (const lyric of part.match(LYRIC) ?? []) {
			const text = (lyric.match(/<text\b[^>]*>[^<]*/g) ?? []).map((t) => t.slice(t.indexOf('>') + 1).replace(/&\w+;/g, '')).join('');
			const line = lines.get(lineOf(lyric)) ?? { cyrillic: 0, letters: 0, ipa: false };
			line.cyrillic += (text.match(/\p{Script=Cyrillic}/gu) ?? []).length;
			line.letters += (text.match(/\p{L}/gu) ?? []).length;
			line.ipa ||= IPA.test(text);
			lines.set(lineOf(lyric), line);
		}
		const isCyrillic = (n: number): boolean => lines.get(n)!.cyrillic * 2 > lines.get(n)!.letters;
		const numbers = [...lines.keys()].sort((a, b) => a - b);
		const gone = numbers.filter((n) => !isCyrillic(n) && !lines.get(n)!.ipa && lines.get(n)!.letters >= MIN_LETTERS);
		if (gone.length === 0 || !numbers.some(isCyrillic)) return part;
		left = true;
		const stays = numbers.filter((n) => !gone.includes(n));
		return part.replace(LYRIC, (lyric) => {
			const n = lineOf(lyric);
			if (gone.includes(n)) return '';
			return lyric.replace(/^(<lyric\b[^>]*?\bnumber\s*=\s*["'])\d+/, `$1${stays.indexOf(n) + 1}`);
		});
	});
	return left ? markOtherLines(out, true) : xml;
}
