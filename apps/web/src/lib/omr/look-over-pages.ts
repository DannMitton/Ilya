/**
 * The pages of a scan joined to one MusicXML, looking at the page images where the join asks for a printed tuplet number.
 */
import { firstChannel } from './grey-page';
import { joinPages, type LookAtPage } from './join-pages';
import type { MetreSeen } from './metre/metre-witness';
import { loadTemplates, type TemplateMark } from './notes/tuplet-digits';
import { lookOverNotes, type GreyPage } from './notes/tuplet-number';
import { describeError } from './words/underlay-reader';

/** A rectangle of a page image, in its pixels. */
export interface Region {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** Reads a rectangle of a page image as greyscale (0 black, 255 white), or null where it cannot. */
export type DecodeRegion = (image: Blob, region: Region) => Promise<GreyPage | null>;

/** In the browser: the region drawn on a canvas, its red channel (the pages are greyscale). */
export const decodeRegionInBrowser: DecodeRegion = async (image, region) => {
	let bitmap: ImageBitmap | null = null;
	try {
		bitmap = await createImageBitmap(image);
		const x = Math.max(0, Math.floor(region.x));
		const y = Math.max(0, Math.floor(region.y));
		const width = Math.min(bitmap.width - x, Math.ceil(region.width));
		const height = Math.min(bitmap.height - y, Math.ceil(region.height));
		if (width <= 0 || height <= 0) return null;
		const canvas = new OffscreenCanvas(width, height);
		const ctx = canvas.getContext('2d');
		if (!ctx) return null;
		ctx.drawImage(bitmap, x, y, width, height, 0, 0, width, height);
		const data = firstChannel(ctx.getImageData(0, 0, width, height).data);
		return { width, height, data, x, y } as GreyPage & { x: number; y: number };
	} catch {
		return null;
	} finally {
		bitmap?.close();
	}
};

/** How far around a group of notes the page is read: room for seven staff spaces and the staff-space columns. */
const LOOK_MARGIN = 640;

/** What the page shows over one bar, in page pixels: as `joinPages`'s `look` answers. */
type Seen = NonNullable<ReturnType<LookAtPage>>;

/**
 * Joins the pages, looking at the page images for printed tuplet numbers
 * wherever the join asks (`joinPages`'s `look`, from `triplets.ts`, once for
 * each bar that reads longer than its metre): a first join collects the
 * questions, the regions they need are read, and the join runs again with the
 * answers (at most three times, for questions a changed bar raises). The
 * digit templates are loaded only when a bar asks.
 */
export async function joinLookingAtPages(
	xmls: readonly string[],
	images: readonly Blob[],
	decode: DecodeRegion,
	templates: () => Promise<readonly TemplateMark[]> = loadTemplates,
	seen?: readonly (readonly MetreSeen[] | null)[],
): Promise<{ musicXml: string; looked: number; numbers: number[]; metreLog: string[] }> {
	const key = (page: number, notes: readonly { x: number; y: number }[]) => `${page}:${notes.map((n) => `${n.x},${n.y}`).join(';')}`;
	const answers = new Map<string, Seen | null>();
	let known: readonly TemplateMark[] | null = null;
	let musicXml = '';
	let metreLog: string[] = [];
	for (let round = 0; round < 3; round++) {
		const asked = new Map<string, { page: number; notes: { x: number; y: number }[] }>();
		metreLog = [];
		musicXml = joinPages(
			xmls,
			(page, notes) => {
				const k = key(page, notes);
				if (answers.has(k)) return answers.get(k) ?? null;
				asked.set(k, { page, notes: [...notes] });
				return null;
			},
			seen ? { pages: seen, log: metreLog } : undefined,
		);
		if (asked.size === 0) break;
		// With no templates no number is read and the join does without them: a numeral is not worth the song (N.204 k-D4).
		known ??= await templates().catch((err: unknown) => {
			console.warn(`[omr] the tuplet digit templates did not load (${describeError(err)})`);
			return [];
		});
		for (const [k, q] of asked) {
			const xs = q.notes.map((n) => n.x);
			const ys = q.notes.map((n) => n.y);
			const region = {
				x: Math.min(...xs) - LOOK_MARGIN,
				y: Math.min(...ys) - LOOK_MARGIN,
				width: Math.max(...xs) - Math.min(...xs) + 2 * LOOK_MARGIN,
				height: Math.max(...ys) - Math.min(...ys) + 2 * LOOK_MARGIN,
			};
			const image = images[q.page];
			const part = image ? ((await decode(image, region)) as (GreyPage & { x?: number; y?: number }) | null) : null;
			const dx = part?.x ?? Math.max(0, Math.floor(region.x));
			const dy = part?.y ?? Math.max(0, Math.floor(region.y));
			if (!part) {
				answers.set(k, null);
				continue;
			}
			const over = lookOverNotes(part, q.notes.map((n) => ({ x: n.x - dx, y: n.y - dy })), known);
			const across = (xs: readonly number[]) => xs.map((c) => c + dx);
			answers.set(k, over.space === null ? null : { numbers: over.numbers.map((n) => ({ ...n, x: n.x + dx })), centres: across(over.centres), wide: across(over.wide), nested: across(over.nested), beams: over.beams });
		}
	}
	const all = [...answers.values()].filter((a): a is Seen => a !== null);
	return { musicXml, looked: all.length, numbers: all.flatMap((a) => a.numbers.map((n) => n.n)), metreLog };
}
