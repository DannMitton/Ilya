/**
 * The bars whose words the reader could not read, carried with the reading
 * (N.135 stage 2b, brief r5 step 2).
 *
 * A scanned song may be read in part: a system with no Russian row takes no
 * words, and the singer is told which bars (the banner ratified by Dann
 * 2026-10-28 23:12 and 2026-10-29 00:00, `ratified-banner-words-partly-read_2026-10-28.md`).
 * The bars are the SONG's, as the join numbers them (`join-pages.ts`): homr
 * numbers every page from bar 1.
 *
 * WHERE THEY RIDE: inside the joined MusicXML, as one `<miscellaneous-field>`
 * of the file's `<identification>` (the MusicXML slot for a field a producer
 * defines for itself). A kept reading holds `musicXml` and `stamp` only
 * (`stamp.ts`), and a reopened scan is ingested again from that text
 * (`restore.ts`), so the banner returns with the song and nothing else is
 * stored. The score parser reads no `<miscellaneous>` element; the ingestion
 * reads this one field, at the one seam every MusicXML passes (`ingest.ts`,
 * `withUnreadBars`), and turns it into the `words-partly-read` warning.
 *
 * The writer (`markUnreadBars`) and the reader (`readUnreadBars`) are two
 * halves of one convention, kept together here. No import: ingestion reads it
 * without loading the reader.
 *
 * Pure.
 */

/** A run of bars, first and last, both inclusive and both the song's numbers. */
export type BarRange = readonly [number, number];

/** The `name` of the `<miscellaneous-field>` that holds the bars. */
export const UNREAD_FIELD = 'ilya-words-unread-bars';

/** The `name` of the `<miscellaneous-field>` that holds the pages of the scan homr could not read at all (N.204, rows k-D3 and k-O2), counted from 1 as the file has them. */
export const UNREAD_PAGES_FIELD = 'ilya-unread-pages';

/** Ranges sorted, with those that overlap or touch joined: 44 to 46 and 47 to 51 make 44 to 51. */
export function mergeRanges(ranges: readonly BarRange[]): BarRange[] {
	const sorted = ranges.filter(([a, b]) => Number.isInteger(a) && Number.isInteger(b) && a <= b).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
	const out: [number, number][] = [];
	for (const [a, b] of sorted) {
		const last = out[out.length - 1];
		if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b);
		else out.push([a, b]);
	}
	return out;
}

/** «23-30,41-48»: no language in it. */
export function encodeBars(ranges: readonly BarRange[]): string {
	return mergeRanges(ranges)
		.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`))
		.join(',');
}

/** The ranges an `encodeBars` text holds; nothing where it is not one. */
export function decodeBars(text: string): BarRange[] {
	const out: BarRange[] = [];
	for (const part of text.split(',')) {
		const m = /^\s*(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(part);
		if (!m) return [];
		out.push([Number(m[1]), Number(m[2] ?? m[1])]);
	}
	return mergeRanges(out);
}

function readRanges(xml: string, name: string): BarRange[] {
	if (!xml.includes(name)) return [];
	const m = new RegExp(`<miscellaneous-field\\s+name="${name}"\\s*>([^<]*)</miscellaneous-field>`).exec(xml);
	return m ? decodeBars(m[1]) : [];
}

/** The bars a MusicXML text carries, merged; nothing where it carries none. */
export const readUnreadBars = (xml: string): BarRange[] => readRanges(xml, UNREAD_FIELD);

/** The pages a MusicXML text says were not read, merged; nothing where it says none. */
export const readUnreadPages = (xml: string): BarRange[] => readRanges(xml, UNREAD_PAGES_FIELD);

/**
 * The MusicXML with a `<miscellaneous-field name>` of the file's `<identification>` set to `value`: replaced where it is
 * there, else added. `<miscellaneous>` is the last child `<identification>` allows, so the field goes in before its end;
 * where the file has no `<identification>` one is made before the first of `<defaults>`, `<credit>`, and `<part-list>`.
 * `value` holds no `<`. The text as it was where nothing can be written. Shared by the two conventions that ride this
 * slot (`markUnreadBars`, and `extend-convention.ts`).
 */
export function setMiscField(xml: string, name: string, value: string): string {
	const field = `<miscellaneous-field name="${name}">${value}</miscellaneous-field>`;
	const pattern = new RegExp(`<miscellaneous-field\\s+name="${name}"\\s*>[^<]*</miscellaneous-field>`);
	if (pattern.test(xml)) return xml.replace(pattern, field);
	const head = xml.search(/<part-list[\s>]/);
	const end = xml.indexOf('</identification>');
	if (end >= 0 && (head < 0 || end < head)) {
		const misc = xml.indexOf('</miscellaneous>', xml.indexOf('<identification'));
		if (misc >= 0 && misc < end) return `${xml.slice(0, misc)}${field}${xml.slice(misc)}`;
		return `${xml.slice(0, end)}<miscellaneous>${field}</miscellaneous>${xml.slice(end)}`;
	}
	const identification = `<identification><miscellaneous>${field}</miscellaneous></identification>`;
	if (/<identification\s*\/>/.test(xml)) return xml.replace(/<identification\s*\/>/, identification);
	const at = xml.search(/<(?:defaults|credit|part-list)[\s>/]/);
	return at < 0 ? xml : `${xml.slice(0, at)}${identification}${xml.slice(at)}`;
}

/** The MusicXML with the bars written into its `<identification>`; the text as it was where there are none. A field already there is replaced. */
export function markUnreadBars(xml: string, ranges: readonly BarRange[]): string {
	const merged = mergeRanges(ranges);
	if (merged.length === 0) return xml;
	return setMiscField(xml, UNREAD_FIELD, encodeBars(merged));
}

/** The MusicXML with the pages homr could not read written the same way; the text as it was where every page was read. */
export function markUnreadPages(xml: string, pages: readonly number[]): string {
	return pages.length === 0 ? xml : setMiscField(xml, UNREAD_PAGES_FIELD, encodeBars(pages.map((p) => [p, p] as const)));
}
