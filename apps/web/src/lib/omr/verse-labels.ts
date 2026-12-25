/**
 * The label printed at the head of a verse, «Купл. 2.», and the bracketed line that ends one, «(Refrain wie bei Vers 1.)»
 * (Dann, 2026-11-25 02:16; `docs/memory/OPEN.md`, "VERSES WRITTEN OUT AS THEIR OWN SYSTEMS", steps 1 and 4). `written-verses.ts` says what
 * the two license.
 *
 * THE LABEL stands in the margin, level with the staff and left of it, so it is under no band and no row reader sees it. Only the systems
 * whose music comes again are looked at (`recurringStarts`), so a song that repeats nothing costs nothing.
 *
 * THE BRACKETED LINE is known by its place and its bracket, never by its words: a row under the seated one, every word of three letters
 * or more in it standing right of the system's middle, with a bracket in it. The reader reads Cyrillic only, so a German or a French
 * line comes back as nonsense, and its brackets come back as brackets.
 */
import type { StaffBoxLike } from './staff-geometry';
import type { KeptSystem } from '$lib/library/kept-reading';
import type { RowLayout, WordBox } from './underlay-page';
import { unframeBox } from './underlay-frame';

/**
 * How a verse's label begins: «Купл.» or «Куплетъ», «Строфа», «Стихъ». One letter of it may be misread, because the reader has so
 * short a line to go on: of the seven «Купл.» of Jurgenson's 1901 «Соловей» it gives «Кунл.» four times and «Купа.» once. The
 * music has already said that a verse can begin here, so the word has less to prove than it would alone.
 */
const HEADS = ['купл', 'строф', 'стих'];

/** True where the word begins as one of `HEADS`, give or take one letter in the place of another. */
function beginsAsLabel(word: string): boolean {
	const w = word.toLowerCase().replace(/ѵ/g, 'у');
	return HEADS.some((h) => w.length >= h.length && [...h].filter((c, i) => c !== w[i]).length <= 1);
}

/** The verse label in a margin's text, or null. `verse` is its number («Купл. 2.», «3-й Куплетъ»), or null where the reader gave none. */
export function verseLabel(text: string): { verse: number | null } | null {
	for (const line of text.split('\n')) {
		if (!(line.match(/\p{L}+/gu) ?? []).some(beginsAsLabel)) continue;
		const n = /\d{1,2}/.exec(line);
		return { verse: n ? Number(n[0]) : null };
	}
	return null;
}

const BRACKET = /[()[\]]/;
const LONG = /\p{L}{3}/u;

/** True where a row is a short bracketed line set apart from the underlay: see THE BRACKETED LINE. `middle` is the system's, in page pixels. */
export function isSetApart(row: RowLayout, words: readonly WordBox[], middle: number): boolean {
	const at = (w: WordBox): number => unframeBox(row.transform, w).x0 + row.offsetX;
	const long = words.filter((w) => LONG.test(w.text));
	return long.length > 0 && long.every((w) => at(w) > middle) && words.some((w) => BRACKET.test(w.text) && at(w) > middle);
}

/** A rectangle of a page, in fractions of it. */
export interface MarginBox {
	x0: number;
	x1: number;
	y0: number;
	y1: number;
}

/** The margin left of a system's staff, or null where the page's staves do not say. The staff is the lowest one whose middle is over the band. */
export function marginOf(system: KeptSystem, staves: readonly StaffBoxLike[]): MarginBox | null {
	const band = system.band;
	if (!band) return null;
	const staff = staves.filter((s) => s.cy < band.y0).sort((a, b) => b.cy - a.cy)[0];
	if (!staff) return null;
	const x1 = staff.cx - staff.w / 2;
	return x1 > 0 ? { x0: 0, x1, y0: Math.max(0, staff.cy - staff.h), y1: Math.min(1, staff.cy + staff.h) } : null;
}

/** Reads the margins of one page: the text of each, '' where it is bare. */
export type ReadMargins = (page: Blob, margins: readonly MarginBox[]) => Promise<string[]>;

/** Ink this dark is print. A light scan's paper is well over it. */
const PRINT = 140;
/** How far left of the staff a label is looked for, in heights of the margin (each two staves high), and the white set round the cut, in pixels. */
const REACH = 3.5;
const PAD = 20;
/** A margin with less ink than this share of it is bare: a speck, or the edge of a brace. */
const BARE = 0.004;

/** `ReadMargins` in the browser. The page is opened once, and only a margin with print in it goes to the reader. */
export const readMarginsInBrowser: ReadMargins = async (page, margins) => {
	const cuts: (Blob | null)[] = [];
	const bitmap = await createImageBitmap(page);
	try {
		for (const m of margins) {
			const y = Math.round(m.y0 * bitmap.height);
			const h = Math.round(m.y1 * bitmap.height) - y;
			const x = Math.round(Math.max(m.x0 * bitmap.width, m.x1 * bitmap.width - REACH * h));
			const w = Math.round(m.x1 * bitmap.width) - x;
			if (w < 1 || h < 1) {
				cuts.push(null);
				continue;
			}
			const canvas = new OffscreenCanvas(w + 2 * PAD, h + 2 * PAD);
			const ctx = canvas.getContext('2d')!;
			ctx.fillStyle = '#fff';
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(bitmap, x, y, w, h, PAD, PAD, w, h);
			const rgba = ctx.getImageData(PAD, PAD, w, h).data;
			let ink = 0;
			for (let i = 0; i < rgba.length; i += 4) if (rgba[i] < PRINT) ink++;
			cuts.push(ink / (w * h) < BARE ? null : await canvas.convertToBlob({ type: 'image/png' }));
		}
	} finally {
		bitmap.close();
	}
	const { recognizeRow } = await import('./underlay-recognize');
	const texts: string[] = [];
	for (const cut of cuts) texts.push(cut ? await recognizeRow.block(cut) : '');
	return texts;
};
