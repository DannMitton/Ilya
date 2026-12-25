/**
 * Row 181 step 6: the print in the Loupe (`loupe-print.svelte.ts`): the list the Loupe steps through, the strip cut to the bar and
 * kept, the Loupe opening itself once, the scale the strip is drawn at, and the ratified strings exactly as ratified.
 */
import { describe, expect, it, vi } from 'vitest';
import { t } from '$lib/i18n';
import { barExtents } from '$lib/omr/words/kept-bands';
import { CLEARANCE_SPACES, placeBar, stripRect, systemOfBar } from './bar-placement';
import type { KeptSystem } from '$lib/library/kept-reading';
import { LoupePrint, barsOfMeasures, firstNoteOfBar, apertureScale, LETTER_OF_SPACE, MIN_LETTER_PX, type PrintDeps } from './loupe-print.svelte';

const sys = (over: Partial<KeptSystem> = {}): KeptSystem => ({
	page: 2,
	system: 1,
	bars: [10, 12],
	why: 'no Russian row',
	band: { x0: 0, x1: 1, y0: 0.4, y1: 0.5, space: 0.01 },
	barXs: [{ bar: 10, x0: 0, x1: 0.3 }, { bar: 11, x0: 0.3, x1: 0.6 }, { bar: 12, x0: 0.6, x1: 1 }],
	...over,
});

function rig(over: Partial<PrintDeps> = {}) {
	const opened: number[] = [];
	const measures: unknown[] = [];
	const renders: number[] = [];
	let id = 'song-1';
	const deps: PrintDeps = {
		songId: () => id,
		scan: () => ({ systems: [sys()], file: new File(['x'], 'a.pdf'), kind: 'pdf' }),
		toCheck: () => [10, 12],
		bars: () => [8, 9, 10, 11, 12, 13],
		openAt: (bar) => void opened.push(bar),
		render: async (_f, _k, page) => (renders.push(page), new Blob(['page']) as Blob),
		measure: async (p) => (measures.push(p), { width: 1000, height: 2000 }),
		url: () => 'blob:strip',
		...over,
	};
	const p = new LoupePrint();
	p.attach(deps);
	return { p, opened, measures, renders, setSong: (s: string) => (id = s) };
}

describe('the pages kept for the open song', () => {
	const addressed = () => {
		let n = 0;
		const released: string[] = [];
		return { released, over: { url: () => `blob:${++n}`, release: (url: string) => void released.push(url) } };
	};

	it('shows the new print when another scan takes the place of the song\'s own, and lets the old page go', async () => {
		const { released, over } = addressed();
		const { p } = rig(over);
		expect((await p.strip(10))?.url).toBe('blob:1');
		expect((await p.strip(11))?.url).toBe('blob:1');
		p.dropped('song-1', new File(['y'], 'b.png'), [sys()]);
		expect((await p.strip(10))?.url).toBe('blob:2');
		expect(released).toEqual(['blob:1']);
	});

	it('lets the pages go when another song opens', async () => {
		const { released, over } = addressed();
		const { p, setSong } = rig(over);
		await p.strip(10);
		setSong('song-2');
		expect((await p.strip(10))?.url).toBe('blob:2');
		expect(released).toEqual(['blob:1']);
	});
});

describe('the list the Loupe steps through', () => {
	it('places a bar in the banner\'s list, which is what the tag reports', () => {
		const { p } = rig();
		expect(p.position(10)).toEqual({ index: 1, total: 2 });
		expect(p.position(11)).toBeNull();
	});

	it('steps to the adjacent measure of the song, flagged or not, and not past either end (lane A step 8)', () => {
		const { p } = rig();
		// bar 11 is in no banner list and still has both neighbours; bar 10's next is 11, not the next FLAGGED bar, 12.
		expect(p.neighbour(11, -1)).toBe(10);
		expect(p.neighbour(11, 1)).toBe(12);
		expect(p.neighbour(10, 1)).toBe(11);
		expect(p.neighbour(8, -1)).toBeNull();
		expect(p.neighbour(13, 1)).toBeNull();
		expect(p.neighbour(99, 1)).toBeNull();
	});

	it('replaces the Loupe\'s tag for a listed bar, with the ratified string, and leaves it for any other', () => {
		const { p } = rig();
		expect(p.tagFor('10', 'en')).toBe('m. 10 · to check, 1 of 2');
		expect(p.tagFor('12', 'fr')).toBe('mes. 12 · à vérifier, 2 sur 2');
		expect(p.tagFor('11', 'en')).toBeNull();
		expect(p.tagFor(null, 'en')).toBeNull();
	});

	it('after a bar is divided the Loupe\'s number is the singer\'s and the strip and the list are keyed to the print\'s (QUEUE row 138)', () => {
		// the singer's bar 11 is the print's bar 10; her bar 12 is the print's bar 11; her 13 is the print's 12
		const { p } = rig({ readingLabel: (l: string) => ({ '11': '10', '12': '11', '13': '12' })[l] ?? l });
		expect(p.readingLabelOf('11')).toBe('10');
		expect(p.readingLabelOf('9')).toBe('9');
		expect(p.readingLabelOf(null)).toBeNull();
		expect(p.tagFor('11', 'en')).toBe('m.\u00a011 · to check, 1 of 2');
		expect(p.tagFor('12', 'en')).toBeNull();
		expect(p.tagFor('13', 'en')).toBe('m.\u00a013 · to check, 2 of 2');
	});

	it('opens the Loupe on a bar when asked (the banner\'s link, Previous, Next)', () => {
		const { p, opened } = rig();
		p.goto(12);
		expect(opened).toEqual([12]);
	});
});

describe('the strip', () => {
	it('is the whole page of the system that holds the bar, with where to open it, and nothing cut', async () => {
		const { p, measures, renders } = rig();
		const strip = await p.strip(11);
		expect(renders).toEqual([2]);
		expect(measures).toHaveLength(1);
		expect(strip).toMatchObject({ url: 'blob:strip', width: 1000, height: 2000 });
		// The band's top edge is 0.4 of the page; the staff's top line is 5.5 spaces above it (MARGIN 1.5 + 4); the clearance above that is the desk's default of 3.
		expect(strip!.focus.x0).toBe(0.3);
		expect(strip!.focus.x1).toBe(0.6);
		expect(strip!.focus.top).toBeCloseTo(0.4 - 5.5 * 0.01 - CLEARANCE_SPACES * 0.01, 9);
		expect(strip!.focus.foot).toBe(0.5);
		expect(strip!.spacePx).toBeCloseTo(0.01 * 2000, 6);
	});

	it('renders and measures each page once for the session, whichever bar asks', async () => {
		const { p, renders, measures } = rig();
		const all = await Promise.all([p.strip(10), p.strip(11), p.strip(12), p.strip(10)]);
		expect(renders).toEqual([2]);
		expect(measures).toHaveLength(1);
		expect(new Set(all.map((s) => s!.url)).size).toBe(1);
		expect(all[1]!.focus.x0).toBe(0.3);
		expect(all[2]!.focus.x0).toBe(0.6);
	});

	it('is null where the song is not a scan with bands, where no system has a band, or where the page cannot be shown; a bar past the last system opens on it, unplaced (step 4 row 4)', async () => {
		expect(await rig({ scan: () => null }).p.strip(10)).toBeNull();
		expect(await rig({ scan: () => ({ systems: [sys({ band: undefined, barXs: undefined })], file: new File(['x'], 'a.pdf'), kind: 'pdf' }) }).p.strip(10)).toBeNull();
		expect((await rig().p.strip(99))!.focus.how).toBe('unplaced');
		expect(await rig({ measure: async () => null }).p.strip(10)).toBeNull();
		expect(await rig({ render: async () => { throw new Error('no'); } }).p.strip(10)).toBeNull();
	});

	/* Integration step 7f: a strip that cannot be cut says so, once, with the page and the bar. If it stopped, a missing print could not
	   be told from a scan with no band. */
	it('says in one console line which page and bar lost their strip, and why', async () => {
		const info = vi.spyOn(console, 'info').mockImplementation(() => {});
		expect(await rig({ measure: async () => null }).p.strip(10)).toBeNull();
		expect(await rig({ render: async () => { throw new Error('no'); } }).p.strip(10)).toBeNull();
		const lines = info.mock.calls.map((c) => String(c[0]));
		expect(lines).toHaveLength(2);
		expect(lines[0]).toMatch(/print strip: page \d+, bar 10: the page could not be measured/);
		expect(lines[1]).toMatch(/print strip: page \d+, bar 10: the scan page could not be rendered/);
		info.mockRestore();
	});

	it('is drawn on every bar of a scan with bands, listed or not (item 13), and on none of a song without', () => {
		expect(rig().p.hasScan()).toBe(true);
		expect(rig({ scan: () => ({ systems: [sys({ band: undefined })], file: new File([], 'a.pdf'), kind: 'pdf' }) }).p.hasScan()).toBe(false);
		expect(rig({ scan: () => null }).p.hasScan()).toBe(false);
	});

	it('uses the scan a drop just read before the stored one, for that song only', async () => {
		const { p, setSong } = rig({ scan: () => null });
		p.dropped('song-1', new File(['x'], 'b.png'), [sys()]);
		expect(p.hasScan()).toBe(true);
		setSong('song-2');
		expect(p.hasScan()).toBe(false);
	});

	it('gives the print\'s alt text as the ratified sentence', () => {
		const { p } = rig();
		expect(p.altFor(14, 'en')).toBe('Bar 14 as printed in your score');
		expect(p.altFor(14, 'fr')).toBe('La mesure 14 telle qu’imprimée dans votre partition');
	});
});

describe('the Loupe opening itself, once', () => {
	it('opens on the first bar to check, once for the song, and takes focus once', () => {
		const { p, opened } = rig();
		expect(p.arrived()).toBe(true);
		expect(opened).toEqual([10]);
		expect(p.focusRequest).toBe(1);
		expect(p.arrived()).toBe(false);
		expect(opened).toEqual([10]);
	});

	it('opens for the next song\'s drop, and for none with nothing to check or no scan to show', () => {
		const a = rig();
		a.p.arrived();
		a.setSong('song-2');
		expect(a.p.arrived()).toBe(true);
		expect(rig({ toCheck: () => [] }).p.arrived()).toBe(false);
		expect(rig({ scan: () => null }).p.arrived()).toBe(false);
	});

	it('gives focus back to where it was when the Loupe closes', () => {
		const el = { focus: vi.fn(), isConnected: true };
		vi.stubGlobal('document', { activeElement: el });
		const { p } = rig();
		p.arrived();
		p.closed();
		expect(el.focus).toHaveBeenCalledTimes(1);
		p.closed();
		expect(el.focus).toHaveBeenCalledTimes(1);
		vi.unstubAllGlobals();
	});
});

describe('apertureScale', () => {
	// A 2000 px page; the bar is 0.2 of its width, 400 px; a staff space is 30 px, so letters are 1.59 * 30 = 47.7 px at scale 1.
	const page = { width: 2000, spacePx: 30, focus: { x0: 0.3, x1: 0.5, top: 0.1, foot: 0.2, space: 0.015, how: 'extent' as const } };
	const floor = MIN_LETTER_PX / (LETTER_OF_SPACE * 30);
	it('fits the bar\'s span in the window, with the Loupe\'s zoom and her pinch multiplying it, never past the scan\'s own pixels', () => {
		expect(apertureScale(page, 200, { zoom: 1, pinch: 1 })).toBe(0.5);
		expect(apertureScale(page, 200, { zoom: 1.5, pinch: 2 })).toBe(1);
		expect(apertureScale(page, 800, { zoom: 1, pinch: 1 })).toBe(1);
		expect(apertureScale(page, 800, { zoom: 4, pinch: 4 })).toBe(1);
	});

	it('never draws the page above its own pixels, whatever the window, the zoom, or the pinch', () => {
		for (const w of [50, 200, 400, 5000]) for (const zoom of [0.5, 1, 1.25 ** 3]) for (const pinch of [1, 3, 20]) {
			const m = apertureScale(page, w, { zoom, pinch });
			expect(m).toBeLessThanOrEqual(1);
			expect(m).toBeGreaterThan(0);
		}
	});

	it('keeps the print\'s letters at the floor on EVERY device: there is no phone gate, and the floor wins over the fit', () => {
		// The bar fits a 100 px window at 0.25, which would draw letters 11.9 px high; the floor is higher, so the floor is drawn.
		expect(apertureScale(page, 100, { zoom: 1, pinch: 1 })).toBeCloseTo(floor, 9);
		expect(LETTER_OF_SPACE * 30 * apertureScale(page, 100, { zoom: 1, pinch: 1 })).toBeCloseTo(MIN_LETTER_PX, 9);
		// Already readable at the fit: the fit.
		expect(apertureScale(page, 200, { zoom: 1, pinch: 1 })).toBe(0.5);
	});

	it('does not go past the scan\'s pixels for a floor it cannot reach (a scan too coarse to give letters at the floor)', () => {
		expect(apertureScale({ ...page, spacePx: 5 }, 100, { zoom: 1, pinch: 1 })).toBe(1);
	});

	it('is 1 for a window, a page, or a span with no width', () => {
		expect(apertureScale(page, 0, { zoom: 2, pinch: 2 })).toBe(1);
		expect(apertureScale({ ...page, width: 0 }, 300, { zoom: 2, pinch: 2 })).toBe(1);
		expect(apertureScale({ ...page, focus: { ...page.focus, x1: 0.3 } }, 300, { zoom: 2, pinch: 2 })).toBe(1);
	});

	it('uses the measured letter share, 1.59, from Nightingale p4 (design-loupe-snapshot_r3, measurement 1)', () => {
		expect(LETTER_OF_SPACE).toBe(1.59);
	});
});

describe('firstNoteOfBar', () => {
	const measures = [{ index: 0, number: '1' }, { index: 1, number: '2' }, { index: 2, number: '' }, { index: 3, number: '4' }];
	const line = [
		{ id: 'r0', type: 'rest', measureIndex: 0 },
		{ id: 'r', type: 'rest', measureIndex: 1 },
		{ id: 'n1', type: 'note', measureIndex: 1 },
		{ id: 'n2', type: 'note', measureIndex: 2 },
		{ id: 'r3a', type: 'rest', measureIndex: 3 },
	];
	it('finds the first sung note of the measure numbered for the bar, else the bar-th measure', () => {
		expect(firstNoteOfBar(measures, line, 2)).toBe('n1');
		expect(firstNoteOfBar(measures, line, 3)).toBe('n2');
		expect(firstNoteOfBar(measures, line, 9)).toBeNull();
		expect(firstNoteOfBar(measures, [], 2)).toBeNull();
	});

	it('is the first rest of a bar of rests, so Next and Previous can pass through it', () => {
		expect(firstNoteOfBar(measures, line, 1)).toBe('r0');
		expect(firstNoteOfBar(measures, line, 4)).toBe('r3a');
	});
});

describe('barsOfMeasures', () => {
	it('is the song\'s bars in order, a measure\'s own number else its place, each bar once', () => {
		expect(barsOfMeasures([{ index: 0, number: '1' }, { index: 1, number: '2' }, { index: 2, number: '' }, { index: 3, number: '4' }])).toEqual([1, 2, 3, 4]);
		expect(barsOfMeasures([{ index: 0, number: '0' }, { index: 1, number: '1' }, { index: 2, number: '2' }])).toEqual([0, 1, 2]);
		expect(barsOfMeasures([{ index: 0, number: '' }, { index: 1, number: '1' }])).toEqual([1]);
		expect(barsOfMeasures([])).toEqual([]);
	});
});

describe('the bar\'s extent on the page (kept-bands.ts)', () => {
	it('begins a bar left of its first note, ends it where the next begins, and ends the last right of its last note, inside the band', () => {
		const got = barExtents([{ x: 200, bar: 1 }, { x: 300, bar: 1 }, { x: 600, bar: 2 }, { x: 900, bar: 2 }], 20, { x0: 100, x1: 1000 }, 1000);
		expect(got).toEqual([{ bar: 1, x0: 0.17, x1: 0.57 }, { bar: 2, x0: 0.57, x1: 0.98 }]);
	});

	it('gives nothing for a page with no width or a system with no notes', () => {
		expect(barExtents([], 20, { x0: 0, x1: 100 }, 1000)).toEqual([]);
		expect(barExtents([{ x: 1, bar: 1 }], 20, { x0: 0, x1: 100 }, 0)).toEqual([]);
	});

	it('finds the system of a bar and where to open it: the whole band across where no extents were kept, and no height cap', () => {
		const a = sys();
		expect(systemOfBar([a], 11)).toBe(a);
		expect(systemOfBar([a], 13)).toBeNull();
		expect(stripRect(sys({ barXs: undefined }), 11)).toMatchObject({ x0: 0, x1: 1, how: 'borrowed' });
		expect(stripRect(a, 11)).toMatchObject({ x0: 0.3, x1: 0.6, how: 'extent' });
		// A bar the system's extents do not name (a rest-only bar inside the range) is borrowed from the bar before it, whose ink contains it, and is not marked.
		expect(stripRect(a, 13)).toMatchObject({ x0: 0.6, x1: 1, how: 'borrowed' });
		// A band twenty spaces tall is no longer cut to five: the foot is the band's lower edge where no lyric row was kept.
		const tall = sys({ band: { x0: 0, x1: 1, y0: 0.1, y1: 0.9, space: 0.01 } });
		expect(stripRect(tall, 10)!.foot).toBe(0.9);
	});

	it('takes the foot from the lyric row where the reading kept one, and starts at the staff\'s top line (the band less MARGIN + 4 spaces)', () => {
		const withFoot = stripRect(sys({ foot: 0.47 }), 10)!;
		expect(withFoot.foot).toBe(0.47);
		expect(withFoot.top).toBeCloseTo(0.4 - 5.5 * 0.01 - 0.03, 9);
		expect(stripRect(sys({ band: undefined }), 10)).toBeNull();
	});
});

/* LANE A STEP 4: one test for each row of the table. The scan is modelled on «Средь шумного бала»: seven bars of voice rests, then sounding bars in systems on one page,
   and a second page. Every number is synthetic. */
describe('placeBar (lane A step 4, the table)', () => {
	const band = { x0: 0, x1: 1, y0: 0.2, y1: 0.26, space: 0.005 };
	const a = sys({ page: 1, system: 1, bars: [8, 10], band, barXs: [{ bar: 8, x0: 0.2, x1: 0.35 }, { bar: 9, x0: 0.35, x1: 0.6 }, { bar: 10, x0: 0.6, x1: 0.9 }], foot: 0.25 });
	const b = sys({ page: 1, system: 2, bars: [13, 14], band: { ...band, y0: 0.5, y1: 0.56 }, barXs: [{ bar: 13, x0: 0.1, x1: 0.5 }, { bar: 14, x0: 0.5, x1: 0.95 }] });
	const c = sys({ page: 2, system: 1, bars: [20, 21], band: { ...band, y0: 0.3, y1: 0.36 }, barXs: [{ bar: 20, x0: 0.1, x1: 0.5 }, { bar: 21, x0: 0.5, x1: 0.95 }] });
	const all = [a, b, c];

	it('row 1: a bar with a stored extent opens centred on it, marked', () => {
		const got = placeBar(all, 9)!;
		expect(got.system).toBe(a);
		expect(got.placement).toMatchObject({ x0: 0.35, x1: 0.6, how: 'extent', foot: 0.25 });
		expect(got.placement.top).toBeCloseTo(0.2 - 5.5 * 0.005 - CLEARANCE_SPACES * 0.005, 9);
	});

	it('row 2: inside a kept system with no extent of its own (an interior all-rest bar), on the preceding bar\'s extent, unmarked', () => {
		const gappy = sys({ page: 1, system: 1, bars: [8, 12], band, barXs: [{ bar: 8, x0: 0.2, x1: 0.35 }, { bar: 12, x0: 0.7, x1: 0.95 }] });
		const got = placeBar([gappy], 10)!;
		expect(got.system).toBe(gappy);
		expect(got.placement).toMatchObject({ x0: 0.2, x1: 0.35, how: 'borrowed' });
	});

	it('row 3: before its system\'s first sounding bar with no kept system ending before it (bars 1 to 7), at the start of the first system that begins after it, unmarked and unplaced', () => {
		for (const bar of [1, 3, 7]) {
			const got = placeBar(all, bar)!;
			expect(got.system).toBe(a);
			expect(got.placement).toMatchObject({ x0: 0.2, x1: 0.35, how: 'unplaced' });
		}
	});

	it('row 4: in the gap between two kept systems, or after the last, on the last system ending before it, at its last bar; and it wins over row 3 wherever both could match', () => {
		const gap = placeBar(all, 11)!;
		expect(gap.system).toBe(a);
		expect(gap.placement).toMatchObject({ x0: 0.6, x1: 0.9, how: 'unplaced' });
		// Bar 17 lies between page 1's last system and page 2's first: both a system ending before it (b) and one starting after it (c) could match. The one ending before wins.
		const between = placeBar(all, 17)!;
		expect(between.system).toBe(b);
		expect(between.placement.how).toBe('unplaced');
		const after = placeBar(all, 30)!;
		expect(after.system).toBe(c);
		expect(after.placement).toMatchObject({ x0: 0.5, x1: 0.95, how: 'unplaced' });
	});

	it('row 5: a system with no band holds the bar: the page at its top, unmarked, unplaced', () => {
		const none = sys({ page: 1, system: 3, bars: [15, 16], band: undefined, barXs: undefined, why: 'no band' });
		const got = placeBar([a, b, none], 16)!;
		expect(got.system).toBe(none);
		expect(got.placement).toMatchObject({ x0: 0, x1: 1, top: 0, how: 'unplaced' });
		expect(got.placement.foot).toBeGreaterThan(0);
	});

	it('row 6: no kept system holds, precedes, or follows the bar (no system has a band at all): no aperture', () => {
		expect(placeBar([sys({ band: undefined, barXs: undefined, why: 'no band' })], 3)).toBeNull();
		expect(placeBar([], 3)).toBeNull();
	});

	it('row 7: a bar that spans a system break opens on the system whose extents name it, then the earlier', () => {
		const first = sys({ page: 1, system: 1, bars: [8, 9], band, barXs: [{ bar: 8, x0: 0.2, x1: 0.5 }, { bar: 9, x0: 0.5, x1: 0.95 }] });
		const second = sys({ page: 1, system: 2, bars: [9, 10], band: { ...band, y0: 0.5, y1: 0.56 }, barXs: [{ bar: 9, x0: 0.05, x1: 0.3 }, { bar: 10, x0: 0.3, x1: 0.9 }] });
		expect(placeBar([first, second], 9)!.system).toBe(first);
		const onlySecondNames = sys({ ...first, barXs: [{ bar: 8, x0: 0.2, x1: 0.5 }] });
		expect(placeBar([onlySecondNames, second], 9)!.system).toBe(second);
	});

	it('row 8: a bar that spans a page break opens on the page holding its first half', () => {
		const p1 = sys({ page: 1, system: 5, bars: [30, 30], band, barXs: [{ bar: 30, x0: 0.6, x1: 0.95 }] });
		const p2 = sys({ page: 2, system: 1, bars: [30, 31], band: { ...band, y0: 0.3, y1: 0.36 }, barXs: [{ bar: 30, x0: 0.05, x1: 0.2 }, { bar: 31, x0: 0.2, x1: 0.9 }] });
		expect(placeBar([p1, p2], 30)!.system.page).toBe(1);
	});
});

describe('the ratified strings, exactly (strings-row181_r1_2026-11-04.md)', () => {
	it('are as Dann ratified them in English and French', () => {
		expect(t('loupe.stepPrev', 'en')).toBe('Previous bar');
		expect(t('loupe.stepNext', 'en')).toBe('Next bar');
		expect(t('loupe.fillFromPoem', 'en')).toBe('Fill from the poem');
		expect(t('loupe.fillFromPoem', 'fr')).toBe('Compléter à partir du poème');
		expect(t('lyrics.receipt.fromPoemOne', 'en')).toBe('1 syllable filled from your poem');
		expect(t('lyrics.receipt.fromPoemOne', 'fr')).toBe('1 syllabe complétée à partir de votre poème');
		expect(t('lyrics.receipt.fromPoem', 'en').replace('{n}', '6')).toBe('6 syllables filled from your poem');
		expect(t('lyrics.receipt.fromPoem', 'fr').replace('{n}', '6')).toBe('6 syllabes complétées à partir de votre poème');
		expect(t('lyrics.filled.note', 'en').replace('{scan}', 'тсб')).toBe('Filled from your poem. Your score’s print read “тсб”.');
		expect(t('lyrics.filled.note', 'fr').replace('{scan}', 'тсб')).toBe('Complété à partir de votre poème. Votre partition portait « тсб ».');
	});

	it('are as ratified for the banner: Choose, Choisissez, and the last sentence kept', () => {
		expect(t('upload.banner.wordsPartlyRead', 'en')).toBe('Ilya’s reading of printed words is still imperfect; it could not read the words in bars {bars}. Choose a bar to see your score’s print there and fill the missing words. Check every word against your score.');
		expect(t('upload.banner.wordsPartlyReadOne', 'en')).toContain('Choose the bar to see your score’s print there and fill the missing words.');
		expect(t('upload.banner.wordsPartlyRead', 'fr')).toContain('Choisissez une mesure pour voir l’imprimé de votre partition et compléter les paroles manquantes. Vérifiez chaque mot sur votre partition.');
		expect(t('upload.banner.wordsPartlyReadOne', 'fr')).toContain('Choisissez la mesure pour voir l’imprimé de votre partition et compléter les paroles manquantes.');
		expect(t('upload.banner.wordsPartlyRead', 'en')).not.toMatch(/Touch|Type the missing/);
	});
});
