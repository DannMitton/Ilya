/**
 * The singer's own print in the Loupe. On any bar of a scanned song the Loupe shows the stored scan under its header, then the drawn notes, then
 * the syllables, so she can compare what Ilya read with the page. It is never printed. This module holds what the Loupe and the banner share:
 *
 * - the bars the banner lists, and where one stands among them («m. 14 · to check, 1 of 3»);
 * - each scan page, rendered once for the open song;
 * - the Loupe opening itself once, when a dropped scan arrives with bars to check and never when a song is restored, and the focus it takes
 *   and gives back;
 * - the way in from the banner. The page lends `openAt`, which must keep its order: show Markup, lower the drawer on a phone, set the cursor, and
 *   only then open.
 *
 * Nothing here is stored.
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
	/** Every bar of the song, in order, in the numbers the print carries: what Previous and Next walk. */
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

/** The stored scan page as the Loupe draws it: the WHOLE page, and where to put it. */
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

	/** The bar before or after this one in the song, listed or not, or null at either end. */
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
			/* A page that cannot be rendered or measured resolves to null, and the Loupe draws no print. The console says which it was, so
			   a missing print can be told from a scan with no bands. A null is forgotten, so the next bar tries again. */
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
	 * A dropped scan has arrived and been read: open the Loupe on the first bar to check. Once for a song, never for a restored one (the page calls
	 * this only when an upload arrives), and never when nothing is listed.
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

/** The least height, in CSS pixels, that the print's letters are drawn at. A judgement: no reading was measured against it. */
export const MIN_LETTER_PX = 18;
/**
 * A printed lyric letter's height as a share of the staff space, top to baseline: the median of 16 systems on one page of one edition (they run
 * from 1.38 to 2.08). No other edition is measured.
 */
export const LETTER_OF_SPACE = 1.59;

/**
 * The scale the page is drawn at, in CSS pixels for each pixel of the scan. The bar fits the window, unless that would draw the print's letters
 * under `MIN_LETTER_PX`: then the letters win, the bar is wider than the window, and she drags for its end (`openOffset`).
 *
 * `pinch` multiplies that, and so does `zoom`, the phone's plus and minus, so the singer may choose smaller. On the desktop `zoom` is 1, and
 * the strip's own buttons set `loupeAperture.scale` instead. Never past the scan's own pixels: more would stretch the picture and show nothing new.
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
