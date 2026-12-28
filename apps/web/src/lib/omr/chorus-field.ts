/**
 * The bar where a chorus takes over from the soloist (`choir-bracket.ts`), carried with the reading as the unread bars are
 * (`unread-bars.ts`): a `<miscellaneous-field>` of the joined MusicXML, in the song's own bar numbers.
 *
 * THE READING KEEPS EVERY BAR. Ingestion leaves the chorus out of the score it hands on and keeps the whole one beside it (`ingest.ts`,
 * `IngestedScore.chorus`), so the singer can bring the chorus back without the scan being read again. The writer, the reader, and the cut
 * are kept together here. Pure text in, text out.
 */
import { decodeBars, encodeBars, readUnreadBars, UNREAD_FIELD } from './unread-bars';
import { readMiscField, setMiscField } from './misc-field';
import { CARRIED_FIELD, countLyricWords, encodeCarried, encodeNoteless, NOTELESS_FIELD, readCarriedField, readNotelessField } from './words/carried-words';
import { MEASURES, NOTES } from './score-xml';
import { NBSP } from './words/underlay-clitics';

export const CHORUS_FIELD = 'ilya-chorus-from';

/** The song's first bar of the chorus, counted from 1; null where the file names none. */
export function readChorusFrom(xml: string): number | null {
	const [range] = decodeBars(readMiscField(xml, CHORUS_FIELD) ?? '');
	return range && range[0] > 1 ? range[0] : null;
}

export const markChorusFrom = (xml: string, bar: number | null): string => (bar === null ? xml : setMiscField(xml, CHORUS_FIELD, `${bar}`));

/** The MusicXML with the chorus left out: the bars before `from`, and of the file's own notes about its words, what belongs to those bars. */
export function withoutChorus(xml: string, from: number): string {
	const parts = xml.split(/(?=<part[\s>])/).map((part) => {
		let bar = 0;
		return part.replace(MEASURES, (measure) => (++bar < from ? measure : ''));
	});
	let out = parts.join('');
	const lyrics = out.match(/<lyric\b[\s\S]*?<\/lyric>/g) ?? [];
	// A pair of words fused on one note counts two in a left-out word's place (`carried-words.ts`).
	const words = countLyricWords(out) + lyrics.reduce((n, l) => n + (/<text>([^<]*)<\/text>/.exec(l)?.[1] ?? '').split(NBSP).length - 1, 0);
	const carried = readCarriedField(xml);
	if (carried.length > 0) out = setMiscField(out, CARRIED_FIELD, encodeCarried(carried.filter((c) => c.at <= words)));
	const sung = (out.match(NOTES) ?? []).filter((n) => /<lyric\b/.test(n)).length;
	const noteless = readNotelessField(xml);
	if (noteless.length > 0) out = setMiscField(out, NOTELESS_FIELD, encodeNoteless(noteless.filter((s) => s.at < sung)));
	const unread = readUnreadBars(xml);
	if (unread.length > 0) out = setMiscField(out, UNREAD_FIELD, encodeBars(unread.flatMap(([a, b]) => (a < from ? [[a, Math.min(b, from - 1)] as const] : []))));
	return out;
}
