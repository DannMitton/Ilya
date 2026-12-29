/**
 * The worker's half of one page's underlay (N.135): from the page's
 * pixels, homr's MusicXML for it, and homr's staff boxes, to the framed rows
 * the reader will read and the layout that `seatPage` (`underlay-page.ts`)
 * needs to put the reader's answer back on the page.
 *
 * In order, with the module that does each:
 *
 * 1. The voice notes: the notes of the first part of the page's MusicXML with
 *    their `imgpos` (`placeOf`), their bar, whether a tie stops on them, and
 *    whether they lie after the first note of a printed slur (`slurSpans`).
 * 2. The staves: `staffIn` (`staff-geometry.ts`) once for each staff box homr
 *    gave, the box kept with the staff found in it. This is a second call of
 *    what the metre worker does on the same boxes (`metre.worker.ts`, by way of
 *    `readPageMetres`); neither reads the other's output. Homr's boxes are
 *    page-normalised fractions and `imgpos` is in page pixels; the boxes are
 *    taken to pixels inside `staffIn`, which is given the page's size, so every
 *    length from here is in page pixels. Within this stage the `Staff` is found
 *    once and handed down, never measured again.
 * 3. The systems and their bands (`underlay-band.ts`): the staff nearest the
 *    voice notes, the staff below it, and the rectangle between.
 * 4. The rows (`cutRows`, with the system's staff space) and their frames
 *    (`frameRow`, the same space).
 *
 * Pure: pixels and text in, pixels and numbers out. The Worker (`underlay.worker.ts`)
 * decodes the image before it and encodes the framed rows after it.
 */
import type { GreyPage } from '../grey-page';
import { firstPartText } from '../first-part';
import { placeOf } from '../join-pages';
import { inkLevels, staffIn, type StaffBoxLike } from '../staff-geometry';
import { downThePage, systemsOf, type PlacedStaff } from './underlay-band';
import { topLineBelow } from './underlay-below';
import { systemEdge } from '../choir-bracket';
import type { PaleRow } from './underlay-choose';
import { framePaleRow, frameRow, type FramedCrop } from './underlay-frame';
import type { PageLayout, RowLayout, SystemLayout } from './underlay-page';
import { bandInk, cutRows, PAD, PHOTO_PAD, type GreyBand } from './underlay-rows';
import { lookWindow, stretchBand, type Look } from './underlay-looks';
import { bandAlongStaff, columnsOf, levelPage, staffDrift, type CutBand } from './underlay-photo';
import { naturalsBeside, pitchedNotes } from '../notes/natural-signs';
import { beamBetween } from './beams';
import { printedLines, type PrintedLine } from './printed-lines';
import { printedHeads } from './printed-heads';
import type { NotePlace } from './underlay-seat';
import { skipOf, wouldSkipOf, type SkipKind, type WouldSkipKind } from '../notes/note-kinds';

/** One note of the first part. */
export interface VoiceNote {
	/** The note's ordinal among the notes of the first part, rests counted (`writeLyrics`). */
	ordinal: number;
	rest: boolean;
	/** The measure's `number`, or the count of measures so far where it has none. */
	bar: number;
	/** The note's head on the page, in pixels; null where homr wrote no `imgpos`. */
	at: { x: number; y: number } | null;
	/** A tie stops on the note: it sings no new syllable. */
	tiedInto: boolean;
	/**
	 * The note is after the first note of a printed slur, up to and including the slur's stop note (`slurSpans`). Read
	 * here and carried to `NotePlace`; a system reads it as a melisma only where the count gate takes it (`seatPage`).
	 */
	inSlur: boolean;
	/** The note is a grace note or a chord tone and takes no syllable (`note-kinds.ts`); it stays in the XML, so no ordinal moves. */
	skip?: SkipKind;
	/** What would take it out in a later build, where `skip` is not set: a cue note, or voice 2 or later. Counted only. */
	wouldSkip?: WouldSkipKind;
}

/** One `<slur>` end on a note. A start's `number` defaults to 1, as MusicXML does; a stop with no `number` is null and closes the most recent open start of any number. */
export interface SlurEnd {
	type: 'start' | 'stop';
	number: number | null;
}

/** The slur ends of one note's text, stops before starts (a note that closes one slur and opens the next has a stop and a start). */
function slurEndsOf(note: string): SlurEnd[] {
	const ends: SlurEnd[] = [];
	for (const m of note.matchAll(/<slur\b([^>]*)>/g)) {
		const type = /\btype="(start|stop)"/.exec(m[1])?.[1];
		if (type !== 'start' && type !== 'stop') continue; // type="continue" opens and closes nothing
		const number = /\bnumber="(\d+)"/.exec(m[1]);
		ends.push({ type, number: number ? Number(number[1]) : type === 'start' ? 1 : null });
	}
	return [...ends.filter((e) => e.type === 'stop'), ...ends.filter((e) => e.type === 'start')];
}

/**
 * Which notes a printed slur runs over, from each note's slur ends in document order (`ends[i]` is note i's, rests
 * included), with the ends that found no partner.
 *
 * Follows `slurContinuationIds` (`score/slur-seat.ts`): a span runs from its start to its stop, inclusive, and the start
 * note is not in it; overlapping or nested spans take the union; a rest inside a span does not end it and is never marked
 * (`rest[i]`). The pairing is a STACK (row 177): a `stop` closes the most recent open `start` of its `number`, or of
 * any number where the stop gives none, so two starts never share one stop and overlapping slurs (start, start, stop, stop,
 * homr writing every voice slur as number 1) each end where they end; a note stays in the union while any slur is open,
 * including the note where the last one stops. A stop on a start's own note closes the slur before it. A `start` never closed
 * opens no span (`slur-seat.ts` opens none for a start without a partner), and a `stop` with nothing to close is ignored. So
 * a slur that crosses a page break marks nothing on either page.
 */
export function slurSpans(
	ends: readonly (readonly SlurEnd[])[],
	rest: readonly boolean[],
): { inSlur: boolean[]; unmatchedStarts: number; unmatchedStops: number } {
	const inSlur = new Array<boolean>(ends.length).fill(false);
	const open: { number: number; at: number }[] = [];
	let unmatchedStops = 0;
	ends.forEach((here, i) => {
		for (const end of here) {
			if (end.type === 'start') {
				open.push({ number: end.number ?? 1, at: i });
				continue;
			}
			let j = open.length - 1;
			while (j >= 0 && end.number !== null && open[j].number !== end.number) j--;
			if (j < 0 || open[j].at === i) {
				unmatchedStops++;
				continue;
			}
			const [{ at }] = open.splice(j, 1);
			for (let k = at + 1; k <= i; k++) if (!rest[k]) inSlur[k] = true;
		}
	});
	return { inSlur, unmatchedStarts: open.length, unmatchedStops };
}

/** `skip` where the note is a grace note or a chord tone, else `wouldSkip` where it is a cue note or in voice 2 or later; neither key where neither. */
function kindsOf(note: string): { skip?: SkipKind; wouldSkip?: WouldSkipKind } {
	const skip = skipOf(note);
	if (skip) return { skip };
	const wouldSkip = wouldSkipOf(note);
	return wouldSkip ? { wouldSkip } : {};
}

/** The notes of the first `<part>` of a MusicXML text, in document order. */
export function voiceNotes(musicXml: string): VoiceNote[] {
	const part = firstPartText(musicXml);
	const out: VoiceNote[] = [];
	const ends: SlurEnd[][] = [];
	let measures = 0;
	let bar = 0;
	for (const m of part.matchAll(/<measure(?=[\s>])([^>]*)>|<note(?=[\s>])[^>]*>[\s\S]*?<\/note>/g)) {
		if (m[0].startsWith('<measure')) {
			measures++;
			const number = /number="([^"]*)"/.exec(m[1] ?? '');
			bar = number && Number.isFinite(Number(number[1])) ? Number(number[1]) : measures;
			continue;
		}
		out.push({
			ordinal: out.length,
			rest: /<rest[\s/>]/.test(m[0]),
			bar,
			at: placeOf(m[0]),
			tiedInto: /<tie\s[^>]*type="stop"/.test(m[0]),
			inSlur: false,
			...kindsOf(m[0]),
		});
		ends.push(slurEndsOf(m[0]));
	}
	// A SKIPPED NOTE HAS NO SLUR OF ITS OWN (row 181). WHAT IT DOES: a grace note or
	// a chord tone (`skip`) gives its slur ends to the notes that take a syllable: a start goes to the next note with no `skip`, a stop to the
	// last non-rest note with no `skip` before it, and `slurSpans` marks no skipped note. It follows the typed path's rule
	// (`packages/score-parser/src/musicxml-parser.ts`, N.188 A.2a: a dropped grace note's starts wait for the next kept note, its stops
	// go to the last kept note before it). WHY: a slur that starts on a grace note before a principal note is a slur on the principal note's
	// phrase, not a melisma that begins on the grace note; read as the grace note's own, the span marked the principal note `inSlur`, the slur
	// gate (`seatPage`) took it where the system's count was one short, the principal note entered `sung` as a continuation, the syllable
	// went one note late, and the no-syllable breach was silenced. WHAT FOLLOWS when it fails: that shift returns. A start with no later
	// unskipped note, or a stop with no earlier one, is dropped (it has no partner, as `slurSpans` already treats one). RELATION: `skip`
	// is `note-kinds.ts`'s; a carried start on a note that also holds a stop is read stop first, as `slurEndsOf` orders them.
	const own = ends.map(() => [] as SlurEnd[]);
	ends.forEach((here, i) => {
		for (const end of here) {
			if (!out[i].skip) {
				own[i].push(end);
				continue;
			}
			if (end.type === 'start') {
				const next = out.findIndex((n, j) => j > i && !n.skip);
				if (next >= 0) own[next].push(end);
			} else {
				let prev = -1;
				for (let j = i - 1; j >= 0; j--) if (!out[j].skip && !out[j].rest) { prev = j; break; }
				if (prev >= 0) own[prev].push(end);
			}
		}
	});
	const ordered = own.map((here) => [...here.filter((e) => e.type === 'stop'), ...here.filter((e) => e.type === 'start')]);
	const { inSlur } = slurSpans(ordered, out.map((n) => n.rest));
	return out.map((n, i) => ({ ...n, inSlur: n.skip ? false : inSlur[i] }));
}

/** The number of `<measure>` elements in the first `<part>` of a MusicXML text: the bars the join takes from the page. */
export function measureCount(musicXml: string): number {
	return (firstPartText(musicXml).match(/<measure(?=[\s>])/g) ?? []).length;
}

export interface Prepared {
	layout: PageLayout;
	/** The framed rows, in `layout`'s order: row `id` is `rows[id]`. */
	rows: FramedCrop[];
	/** The pale rows framed again, at their second ink level (`underlay-frame.ts`). */
	pale: PaleRow<FramedCrop>[];
}

/** A rectangle of the page as a band for `cutRows`: the page's rows `y0` to `y1`, all columns. */
function crop(page: GreyPage, x0: number, x1: number, y0: number, y1: number): { width: number; height: number; data: Uint8Array } {
	const width = x1 - x0;
	const height = y1 - y0;
	const data = new Uint8Array(width * height);
	for (let y = 0; y < height; y++) data.set(page.data.subarray((y0 + y) * page.width + x0, (y0 + y) * page.width + x1), y * width);
	return { width, height, data };
}

/**
 * A system's band for the reader, from the page as `levelPage` gave it. On a scan (`photo` false, a level staff) it is the
 * rectangle of the page it always was; on a photograph it follows the staff and stops beside its ends (`underlay-photo.ts`).
 */
function cutBand(page: GreyPage, photo: boolean, staff: PlacedStaff['staff'], x0: number, x1: number, y0: number, y1: number): CutBand {
	const drift = staffDrift(staff);
	if (!photo && !drift) return { ...crop(page, x0, x1, y0, y1), x0 };
	const [from, to] = columnsOf(staff, page.width);
	return bandAlongStaff(page, drift, Math.max(x0, from), Math.min(x1, to), y0, y1);
}

/** The staves found in the page and the systems that hold voice notes, as `prepareUnderlay` and `prepareLooks` both take them. */
function systemsOfPage(page: GreyPage, musicXml: string, staves: readonly StaffBoxLike[]) {
	const notes = voiceNotes(musicXml).filter((n) => !n.rest && n.at !== null);
	const placed: PlacedStaff[] = [];
	let unfound = 0;
	const ink = inkLevels(page);
	for (const box of staves) {
		const staff = staffIn(page, box, ink);
		if (staff) placed.push({ box, staff });
		else unfound++;
	}
	const systems = systemsOf(notes.map((n) => n.at as { x: number; y: number }), placed, page.width, page.height, (a, b) => topLineBelow(page, a, b, ink));
	return { notes, placed, unfound, systems };
}

/** The notes homr wrote sharp or flat that a printed natural stands beside, on a photograph (`natural-signs.ts`). */
function naturalsOf(page: GreyPage, musicXml: string, notes: readonly VoiceNote[], placed: readonly PlacedStaff[], systems: ReturnType<typeof systemsOfPage>['systems']): number[] {
	const at = new Map<number, { staff: PlacedStaff['staff']; x: number }>();
	for (const system of systems) for (const i of system.notes) at.set(notes[i].ordinal, { staff: placed[system.staff].staff, x: (notes[i].at as { x: number }).x });
	const pitched = pitchedNotes(musicXml);
	const altered = new Set(pitched.filter((n) => n.alter !== 0).map((n) => n.ordinal));
	return naturalsBeside(page, pitched, (ordinal) => at.get(ordinal) ?? null).filter((ordinal) => altered.has(ordinal));
}

/**
 * Where each note's head is printed, by the note's ordinal (`printed-heads.ts`): homr's own place can be staff spaces away. A grace note, a chord
 * tone, a cue note, and a second voice keep homr's place, because they do not stand in one line with the voice's notes.
 */
function headsOf(page: GreyPage, ink: number, musicXml: string, notes: readonly VoiceNote[], placed: readonly PlacedStaff[], systems: ReturnType<typeof systemsOfPage>['systems']): Map<number, { x: number; seen: boolean; small: boolean }> {
	const pitched = new Map(pitchedNotes(musicXml).map((n) => [n.ordinal, n.step - n.bottom]));
	const out = new Map<number, { x: number; seen: boolean; small: boolean }>();
	for (const system of systems) {
		const own = system.notes.map((i) => notes[i]).filter((n) => !n.skip && !n.wouldSkip && pitched.has(n.ordinal));
		const xs = printedHeads(page, ink, placed[system.staff].staff, own.map((n) => ({ ...(n.at as { x: number; y: number }), step: pitched.get(n.ordinal)! })));
		own.forEach((n, k) => out.set(n.ordinal, xs[k]));
	}
	return out;
}

/** The long lines of a row, moved from its crop to the page. */
function linesOf(row: GreyBand, offsetX: number, space: number): { lines?: PrintedLine[] } {
	const lines = printedLines(row, space).map(([x0, x1]): PrintedLine => [x0 + offsetX, x1 + offsetX]);
	return lines.length > 0 ? { lines } : {};
}

/**
 * Marks each of the voice's notes that the print beams to the note before it, in the same bar (`beams.ts`). Two heads in one place are
 * two voices or two texts, one beamed and one flagged (Tchaikovsky op. 38 no. 6, in Italian and Russian), and a beam there says nothing.
 */
function markBeams(page: GreyPage, ink: number, staff: PlacedStaff['staff'], notes: NotePlace[]): void {
	const own = notes.filter((n) => !n.skip && !n.wouldSkip && !n.small).sort((a, b) => a.x - b.x);
	const double = own.map((n) => notes.some((o) => o !== n && o.skip !== 'grace' && Math.abs(o.x - n.x) < staff.space));
	own.forEach((n, i) => {
		if (i === 0 || double[i] || double[i - 1] || own[i - 1].bar !== n.bar) return;
		if (beamBetween(page, ink, staff, own[i - 1].x, n.x)) n.beamed = true;
	});
}

/** The page's framed rows and layout. */
export function prepareUnderlay(given: GreyPage, musicXml: string, staves: readonly StaffBoxLike[]): Prepared {
	const page = levelPage(given, staves);
	const { notes, placed, unfound, systems: found } = systemsOfPage(page, musicXml, staves);
	const order = downThePage(placed);
	const levels = inkLevels(page);
	const glyph = inkLevels(page, staves).glyph;
	const heads = headsOf(page, glyph, musicXml, notes, placed, found);
	const systems: SystemLayout[] = [];
	const rows: FramedCrop[] = [];
	const pale: PaleRow<FramedCrop>[] = [];
	for (const system of found) {
		const space = placed[system.staff].staff.space;
		const mine: NotePlace[] = system.notes.map((i) => ({ id: notes[i].ordinal, x: heads.get(notes[i].ordinal)?.x ?? (notes[i].at as { x: number }).x, ...(heads.get(notes[i].ordinal)?.seen === false ? { unseen: true as const } : {}), ...(heads.get(notes[i].ordinal)?.small ? { small: true as const } : {}), bar: notes[i].bar, tiedInto: notes[i].tiedInto, inSlur: notes[i].inSlur, ...(notes[i].skip ? { skip: notes[i].skip } : {}), ...(notes[i].wouldSkip ? { wouldSkip: notes[i].wouldSkip } : {}) }));
		markBeams(page, glyph, placed[system.staff].staff, mine);
		const layoutRows: RowLayout[] = [];
		let ink: { share: number; lines: number } | null = null;
		if (system.band) {
			const { x0, x1, y0, y1 } = system.band;
			const band = cutBand(page, page !== given, placed[system.staff].staff, x0, x1, y0, y1);
			ink = bandInk(band, space);
			for (const row of cutRows(band, space, page !== given ? PHOTO_PAD : PAD)) {
				const cut = crop(band, 0, band.width, row.y0, row.y1);
				const framed = frameRow(cut, space);
				const again = framePaleRow(cut, space);
				if (again) pale.push({ id: rows.length, row: again.crop, transform: again.transform });
				layoutRows.push({ id: rows.length, transform: framed.transform, offsetX: band.x0, offsetY: y0 + row.y0, ...linesOf(cut, band.x0, space) });
				rows.push(framed.crop);
			}
		}
		const edge = systemEdge(page, placed[system.staff], placed[order[order.indexOf(system.staff) + 1]] ?? null, levels);
		systems.push({ staffSpace: space, notes: mine, hasBand: system.band !== null, rows: layoutRows, ...(edge ? { edge } : {}), ...(ink ? { inkShare: ink.share, textLines: ink.lines } : {}), ...(system.band ? { band: { x0: system.band.x0, x1: system.band.x1, y0: system.band.y0, y1: system.band.y1 } } : {}) });
	}
	const naturals = page === given ? [] : naturalsOf(page, musicXml, notes, placed, found);
	return { layout: { width: page.width, height: page.height, systems, unfound, ...(naturals.length > 0 ? { naturals } : {}) }, rows, pale };
}

/** One system's rows under one look: the framed rows, and where each stands on the page (`id` is the row's place in `rows`, from 0). */
export interface PreparedSystem {
	rows: FramedCrop[];
	layoutRows: RowLayout[];
}

/**
 * One system, one look: the system's band cut again as `look` says (`underlay-looks.ts`), its rows cut by `cutRows` and framed by
 * `frameRow` exactly as `prepareUnderlay` does them. Null where the page has no such system, the system has no band, or no window is left.
 * Row ids are from 0; the caller renumbers them into the page's rows.
 */
function prepareSystemIn(page: GreyPage, placed: readonly PlacedStaff[], system: ReturnType<typeof systemsOfPage>['systems'][number] | undefined, look: Look, photo = false): PreparedSystem | null {
	if (!system || !system.band) return null;
	const space = placed[system.staff].staff.space;
	const { x0, x1 } = system.band;
	const window = lookWindow(system.band.y0, system.band.y1, space, page.height, look);
	if (!window) return null;
	const [y0, y1] = window;
	const cut = cutBand(page, photo, placed[system.staff].staff, x0, x1, y0, y1);
	const band = look === 'stretch' ? stretchBand(cut) : cut;
	const rows: FramedCrop[] = [];
	const layoutRows: RowLayout[] = [];
	for (const row of cutRows(band, space, photo ? PHOTO_PAD : PAD)) {
		const own = crop(band, 0, band.width, row.y0, row.y1);
		const framed = frameRow(own, space);
		layoutRows.push({ id: rows.length, transform: framed.transform, offsetX: cut.x0, offsetY: y0 + row.y0, ...linesOf(own, cut.x0, space) });
		rows.push(framed.crop);
	}
	return { rows, layoutRows };
}

/** One look for each wanted system of a page, with the systems found once (the Worker's second answer). */
export function prepareLooks(given: GreyPage, musicXml: string, staves: readonly StaffBoxLike[], wants: readonly { system: number; looks: readonly Look[] }[]): { system: number; look: Look; prepared: PreparedSystem | null }[] {
	const page = levelPage(given, staves);
	const found = systemsOfPage(page, musicXml, staves);
	return wants.flatMap((w) => w.looks.map((look) => ({ system: w.system, look, prepared: prepareSystemIn(page, found.placed, found.systems[w.system], look, page !== given) })));
}
