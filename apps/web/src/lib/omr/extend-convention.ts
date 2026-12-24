/**
 * The print's extender line, carried with the reading (row 181, step 1; Fable's review amendment 1).
 *
 * A scan's reader can see the line a printed syllable is sustained on (`underlay-extender.ts`). A kept reading holds only
 * homr's joined MusicXML (`stamp.ts`), and a reopened scan is ingested again from that text (`restore.ts`), so the fact has
 * to be in the text or it is lost on the second opening of the song. Then every note under the line would be an open, blank,
 * non-continuation note on the typed path, which the join would fill (CONTRACT.md §0.1: that is a wrong syllable on a
 * melisma note).
 *
 * THE CONVENTION. `writeLyrics` (`underlay-words.ts`) writes `<extend type="start"/>` inside the `<lyric>` of a syllable
 * the print sustains (standard MusicXML). `markExtenders` adds one `<miscellaneous-field name="ilya-extenders">` to the
 * file's `<identification>`, beside the unread bars (`unread-bars.ts`, the same slot), so a file says whether its `<extend>`
 * elements are Ilya's.
 *
 * WHO READS IT. The score parser reads `<extend>` in every MusicXML file and names the notes the line sustains
 * (`packages/score-parser/src/extender-span.ts`, the `extender-notes` warning). A second reader stood here until N.204,
 * entry 13: it matched the text to the parsed events bar by bar, ran only where the parser had found nothing, and could
 * find nothing the parser had not, since the parser reads the same elements without needing the bars to line up.
 *
 * Pure.
 */
import { setMiscField } from './unread-bars';

/** The `name` of the `<miscellaneous-field>` that says this file's `<extend>` elements are Ilya's. */
export const EXTEND_FIELD = 'ilya-extenders';

const LYRIC_EXTEND = /<lyric[\s>][\s\S]*?<extend\b[^>]*\btype="(?:start|continue)"[^>]*\/?>[\s\S]*?<\/lyric>/;
const FIELD_PRESENT = new RegExp(`<miscellaneous-field\\s+name="${EXTEND_FIELD}"\\s*>`);

/** True where the file says its `<extend>` elements are Ilya's (`markExtenders` wrote the field). */
export function hasExtenders(xml: string): boolean {
	return xml.includes(EXTEND_FIELD) && FIELD_PRESENT.test(xml);
}

/** The MusicXML with the field added when it holds an `<extend>` inside a `<lyric>`; the text as it was otherwise. */
export function markExtenders(xml: string): string {
	return LYRIC_EXTEND.test(xml) ? setMiscField(xml, EXTEND_FIELD, '1') : xml;
}
