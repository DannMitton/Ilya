/**
 * THE PRINT IN THE LOUPE (row 181, step 6; `OPEN.md` JOINING POEM TO LYRICS ON A SCAN items 8 to 15; Fable's memo
 * `memo-fable-loupe-print-strip_r1_2026-11-04.md`).
 *
 * On any bar of a scanned song the Loupe shows the strip of the singer's own scan under the header, cut from the stored scan when
 * the Loupe opens (design (a), `omr/scan-page.ts`), then the drawn notes, then the syllables. It is the assistive witness of
 * what Ilya replicated, never printed (Dann 2026-11-04 14:00). This module holds what the Loupe and the banner share:
 * - the bars the banner lists, as one list the Loupe steps through («m. 14 · to check, 1 of 3», Previous, Next);
 * - the strip of a bar, cut once and kept for the session (the page is rendered once per page);
 * - the Loupe opening itself ONCE, when a dropped scan arrives with bars to check, never on a restore (memo finding 8), and the
 *   focus it takes and gives back (finding 9);
 * - the way into the Loupe from the banner: the page lends `openAt`, which does the order the whole fix lives in (finding 1:
 *   switch to Markup, lower the drawer on a phone, set the cursor, only then open).
 * Session state only. Nothing here is stored.
 */
import { t, type Language } from '$lib/i18n';
import { fill, fillMarks } from '$lib/phrasing';
import { measurePage, renderScanPage } from '$lib/omr/scan-page';
import { placeBar, type Placement } from './bar-placement';
import type { KeptSystem } from '$lib/library/kept-reading';

/** The scan as the Loupe reads it: where its bands are and the stored file they were cut from. */
interface PrintScan {
	systems: readonly KeptSystem[];
	file: File;
	kind: 'image' | 'pdf';
}

/** A scan with its bands. A file is a PDF or a picture by its name. */
export const printScan = (file: File, systems: readonly KeptSystem[]): PrintScan => ({ systems, file, kind: /\.pdf$/i.test(file.name) ? 'pdf' : 'image' });

export interface PrintDeps {
	songId(): string;
	/** The open song's scan with its kept bands, or null where the song is not a scan read with bands (the strip is then not drawn). */
	scan(): PrintScan | null;
	/** The bars the banner lists, as song bars, in order. */
	toCheck(): number[];
	/** Every bar of the song, in order, in the numbers the print carries: what Previous and Next walk (lane A step 8). */
	bars(): number[];
	/** Open the Loupe on a bar, in the order that holds on a phone (the page's). */
	openAt(bar: number): void;
	/**
	 * The number the PRINTED bar carries, for a bar named by the number the singer reads in the Loupe. After she divides or joins a
	 * bar (`rebar.ts`) the two differ; the strip, the kept bands, and the banner's list are all keyed to the print's. Absent: the same.
	 */
	readingLabel?(songLabel: string): string;
	render?: (file: File, kind: 'image' | 'pdf', page: number) => Promise<Blob>;
	/** The size of a rendered page in its own pixels; null where it cannot be told. */
	measure?: (page: Blob) => Promise<{ width: number; height: number } | null>;
	url?: (blob: Blob) => string;
	release?: (url: string) => void;
}

/** The stored scan page as the Loupe's aperture draws it (lane A step 3): the WHOLE page, and where to put it. */
export interface PrintStrip {
	url: string;
	/** The page's own pixels, as rendered from the stored scan. */
	width: number;
	height: number;
	/** The system's staff space in those pixels: what letter height is judged by. */
	spacePx: number;
	/** Where the aperture opens on this bar (`stripRect`). */
	focus: Placement;
}

export class LoupePrint {
	#deps: PrintDeps | null = null;
	/** The open song's pages, each rendered and measured once: every bar of a page shares it. */
	#drawn = new Map<number, Promise<{ url: string; width: number; height: number } | null>>();
	#drawnSong: string | null = null;
	#shown = new Set<string>();
	#dropped: { songId: string; scan: PrintScan } | null = null;
	#returnTo: Element | null = null;
	/** Bumped each time the Loupe opens itself, so the strip's row can take focus once for each. */
	focusRequest = $state(0);
	/** Where the print's own range stands, published by the strip (`LoupePrintStrip.svelte`) for the Loupe's foot pair: it can see neither her pinch nor the aperture's width. False at both ends where there is no strip. */
	reach = $state({ out: false, in: false });

	attach(deps: PrintDeps): void {
		this.#deps = deps;
	}

	/** The scan a drop just read, with the file it was cut from, for the session: the stored copy is not in memory until the song is opened again. */
	dropped(songId: string, file: File, systems: readonly KeptSystem[]): void {
		this.#dropped = { songId, scan: printScan(file, systems) };
		this.#forgetPages();
	}

	/** Let the rendered pages go, and the memory their addresses hold: they are another song's, or a scan's that this song no longer has. */
	#forgetPages(): void {
		const release = this.#deps?.release ?? ((url: string) => URL.revokeObjectURL(url));
		for (const page of this.#drawn.values()) void page.then((made) => made && release(made.url));
		this.#drawn.clear();
	}

	/** The scan of the open song: the one just dropped, else the stored one the page lends. */
	#scan(): PrintScan | null {
		const deps = this.#deps;
		if (!deps) return null;
		return this.#dropped && this.#dropped.songId === deps.songId() ? this.#dropped.scan : deps.scan();
	}

	/** The scan is a scan with bands: the strip is drawn on every bar of it (JOINING item 13). */
	hasScan(): boolean {
		const scan = this.#scan();
		return !!scan && scan.systems.some((s) => s.band);
	}

	/** Open the Loupe on a bar: the banner's link and Previous and Next. */
	goto(bar: number): void {
		this.#deps?.openAt(bar);
	}

	/** Where a bar stands in the banner's list, 1-based, or null where it is not listed. */
	position(bar: number): { index: number; total: number } | null {
		const list = this.#deps?.toCheck() ?? [];
		const at = list.indexOf(bar);
		return at < 0 ? null : { index: at + 1, total: list.length };
	}

	/** The bar before or after this one in the song, flagged or not, or null at an end (Previous and Next stop there; they do not wrap). Lane A step 8: the arrows walk measures however the Loupe was opened. */
	neighbour(bar: number, direction: -1 | 1): number | null {
		const list = this.#deps?.bars() ?? [];
		const at = list.indexOf(bar);
		return at < 0 ? null : (list[at + direction] ?? null);
	}

	/** The printed bar's number for the number the Loupe shows; the same where nothing was divided or joined. */
	readingLabelOf(label: string | null): string | null {
		return label === null ? null : (this.#deps?.readingLabel?.(label) ?? label);
	}

	/** The tag for a listed bar, «m. 14 · to check, 1 of 3»; null for any other bar, which keeps the Loupe's own tag. The listing is the print's bars, the number shown is the singer's. */
	tagFor(label: string | null, language: Language): string | null {
		if (label === null) return null;
		const at = this.position(Number.parseInt(this.readingLabelOf(label) ?? label, 10));
		return at ? fillMarks(t('loupe.measureTagCheck', language), { m: label, s: at.index, t: at.total }) : null;
	}

	/** The alt text of the strip: what it is, and no pretence to read it. */
	altFor(bar: number, language: Language): string {
		return fill(t('loupe.printAlt', language), { bar });
	}

	/** The bar's page and where to open it, from the stored scan; the page is made once and kept for the session. Null where there is none to show. */
	strip(bar: number): Promise<PrintStrip | null> {
		const deps = this.#deps;
		const scan = this.#scan();
		if (!deps || !scan) return Promise.resolve(null);
		const placed = placeBar(scan.systems, bar);
		if (!placed) return Promise.resolve(null);
		const { system, placement: focus } = placed;
		if (this.#drawnSong !== deps.songId()) {
			this.#forgetPages();
			this.#drawnSong = deps.songId();
		}
		const drawn = this.#drawn;
		let made = drawn.get(system.page);
		if (!made) {
			/* WHEN THE PAGE CANNOT BE SHOWN (integration step 7f). It checks the two places a page can be lost, the render and the
			   measure, and says which in one console line naming the page and the bar; the page then resolves to null and the Loupe
			   draws none. WHY: the loss was silent, so a singer's missing print could not be told from a scan with no band.
			   It relates to `renderScanPage` and `measurePage`, whose failures it names, and to the cache below, which forgets a null. */
			const lost = (what: string): null => {
				console.info(`[Ilya] print strip: page ${system.page}, bar ${bar}: ${what}`);
				return null;
			};
			made = (deps.render ?? renderScanPage)(scan.file, scan.kind, system.page)
				.catch(() => null)
				.then(async (blob) => {
					if (!blob) return lost('the scan page could not be rendered');
					const size = await (deps.measure ?? measurePage)(blob).catch(() => null);
					if (!size) return lost('the page could not be measured');
					return { url: (deps.url ?? URL.createObjectURL)(blob), width: size.width, height: size.height };
				});
			const page = made;
			void page.then((m) => m === null && drawn.get(system.page) === page && drawn.delete(system.page));
			drawn.set(system.page, page);
		}
		return made.then((page) => (page ? { ...page, spacePx: focus.space * page.height, focus } : null));
	}

	/**
	 * A dropped scan has arrived and read: open the Loupe once on the first bar to check. Never on a restore (the page calls this
	 * from the arrival of an upload only), never again for the same song (memo finding 8), never when nothing is listed.
	 */
	arrived(): boolean {
		const deps = this.#deps;
		if (!deps) return false;
		const songId = deps.songId();
		const bars = deps.toCheck();
		if (bars.length === 0 || this.#shown.has(songId) || !this.hasScan()) return false;
		this.#shown.add(songId);
		this.#returnTo = typeof document === 'undefined' ? null : document.activeElement;
		deps.openAt(bars[0]);
		this.focusRequest++;
		return true;
	}

	/** The Loupe has closed: focus goes back to where it was before it opened itself (finding 9). */
	closed(): void {
		this.reach = { out: false, in: false };
		const el = this.#returnTo as HTMLElement | null;
		this.#returnTo = null;
		if (el && typeof el.focus === 'function' && el.isConnected) el.focus();
	}
}

/** The least letter height the print is drawn at, on every device, in CSS pixels (memo finding 4: a target to measure on row 114, not a number read). JUDGEMENT. */
export const MIN_LETTER_PX = 18;
/**
 * A printed lyric letter's height as a share of the staff space: the body, top to baseline. MEASURED, one edition only: the median of 1.59 over
 * the 16 systems of Nightingale p4 (range 1.38 to 2.08, staff space 19.25 px), `design-loupe-snapshot_r3_2026-11-28.md`, measurement 1. It
 * replaces 0.80, which was JUDGEMENT and half the measured height. The Tchaikovsky edition is not measured.
 */
export const LETTER_OF_SPACE = 1.59;

/**
 * CSS pixels per scan pixel the page is drawn at (lane A steps 3 and 5). The BASE is the bar's span fitted to the window (his 17:50 ruling), raised
 * where that would draw the print's letters under `MIN_LETTER_PX`, on every device. Her pinch multiplies it, and ON THE PHONE the Loupe's plus and minus do too
 * (the foot pair drives the print alone since the engraving's zoom retired, Dann 2026-12-01 18:54), so the singer may choose smaller. ON THE DESKTOP `zoom` is 1 here (the foot pair is absent where `isPhone` is false, Dann 2026-12-01 18:54, and the foot pair never reaches the engraving any more), and the strip's own pair holds a scale of its own (`loupeAperture.scale`) that replaces this BASE once she has pressed it. Never past the scan's own pixels: the page is drawn from the stored scan at
 * its own resolution, and enlarging it further would stretch the picture, not show more. Where the floor and the fit cannot both hold, the floor wins and the
 * bar is wider than the window; the aperture then opens at the bar's start (`openOffset`) and she drags for its tail.
 */
export function apertureScale(strip: Pick<PrintStrip, 'width' | 'spacePx' | 'focus'>, windowPx: number, o: { zoom: number; pinch: number }): number {
	const span = (strip.focus.x1 - strip.focus.x0) * strip.width;
	if (!(windowPx > 0) || !(strip.width > 0) || !(span > 0)) return 1;
	const fit = Math.min(1, windowPx / span);
	const floor = strip.spacePx > 0 ? MIN_LETTER_PX / (LETTER_OF_SPACE * strip.spacePx) : 0;
	return Math.min(1, Math.max(fit, floor) * o.zoom * o.pinch);
}

/**
 * Where the Loupe stands to open a song bar, as the page names it: the bar's first sung note, or its first rest where it has none. The bar is
 * the measure whose number it is, else the bar-th measure; null where there is no such measure, or it holds nothing.
 */
export function firstNoteOfBar(measures: readonly { index: number; number: string }[], line: readonly { id: string; type: string; measureIndex: number }[], bar: number): string | null {
	const measure = measures.find((m) => m.number.trim() === String(bar)) ?? measures.find((m) => m.index === bar - 1);
	if (!measure) return null;
	const own = line.filter((ev) => ev.measureIndex === measure.index);
	return (own.find((ev) => ev.type !== 'rest') ?? own[0])?.id ?? null;
}

/** The bars of a song in the numbers the print carries, in order: a measure's own number, else its place (a pickup is `'0'` or `''`, `types.ts`). Each bar once. */
export function barsOfMeasures(measures: readonly { index: number; number: string }[]): number[] {
	const out: number[] = [];
	for (const m of measures) {
		const n = Number.parseInt(m.number.trim(), 10);
		const bar = Number.isFinite(n) ? n : m.index + 1;
		if (!out.includes(bar)) out.push(bar);
	}
	return out;
}

export const loupePrint = new LoupePrint();
