/**
 * A4, ROW E (`docs/sessions/brief-code-loupe-zoom-retirement-and-row-e_r4_2026-12-02.md`, steps 3 to 5; done-whens 2 to 8 and 16).
 * The caret floor binds only under a coarse pointer (E.36); the ring clause binds under every pointer. Each test composes the extracted
 * `assemblePairs` with `deriveMinGap` through a reading function of its own, exactly as `Loupe.svelte` does, on a SYNTHETIC attempt:
 * a figure here is a fixture figure.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assemblePairs, deriveMinGap, spacingKey, warnShort, type PairSource } from './loupe-render';
import { parseDerivations } from '../../../e2e-phone/loupe-rules';

const PAGE = 14;
const SCALE = 2;

/** An attempt at spacing `g`: two carets `caretPer * g` native units apart, and one ring whose room is `ring(g)` of what it needs. */
const attempt = (caretPer: number, ring: (g: number) => number) => (g: number): PairSource => ({
	derivationSets: [[{ after: null, x: 0 }, { after: 'n1', x: caretPer * g }]],
	ringRooms: [{ after: 'n1', room: ring(g) }],
	scale: SCALE,
});
const reading = (at: (g: number) => PairSource, coarse: boolean) => (g: number) => {
	const a = at(g);
	return { ...assemblePairs(a, coarse), scale: a.scale };
};

/** Item 2's fixture: carets crowd at the page's spacing (28 px of 44), every ring clears at every spacing. */
const crowdedRingsClear = attempt(1, () => 2);
/** Item 3's fixture: carets clear (200 px), one ring SHORT AT THE PAGE'S SPACING (0.7) and clearing wider (at g = 20). */
const ringShortThenClears = attempt(100, (g) => g / 20);
/** A ring short at every spacing. */
const ringNeverClears = attempt(100, () => 0.5);

describe('row E: the caret floor binds only under a coarse pointer', () => {
	it('2. coarse, carets crowd, rings clear: above the page\'s minGap', () => {
		const d = deriveMinGap(PAGE, reading(crowdedRingsClear, true));
		expect(d.minGap).toBeGreaterThan(PAGE);
		expect(d.converged).toBe(true);
	});
	it('3. coarse, carets clear, one ring short at the page\'s spacing and clearing wider: above the page\'s', () => {
		const d = deriveMinGap(PAGE, reading(ringShortThenClears, true));
		expect(d.minGap).toBeGreaterThan(PAGE);
		expect(d.converged).toBe(true);
	});
	it('4. fine, the item 2 fixture: equal to the page\'s minGap exactly', () => {
		const d = deriveMinGap(PAGE, reading(crowdedRingsClear, false));
		expect(d.minGap).toBe(PAGE);
		expect(d.converged).toBe(true);
	});
	it('5. fine, the item 3 fixture: above the page\'s', () => {
		const d = deriveMinGap(PAGE, reading(ringShortThenClears, false));
		expect(d.minGap).toBeGreaterThan(PAGE);
		expect(d.converged).toBe(true);
	});
	it('a ring short at every spacing returns the page\'s minGap unconverged, under either pointer', () => {
		for (const coarse of [true, false]) {
			const d = deriveMinGap(PAGE, reading(ringNeverClears, coarse));
			expect(d.minGap).toBe(PAGE);
			expect(d.converged).toBe(false);
			expect(d.stuck).toEqual(['ring n1']);
		}
	});
	it('the pairs: carets only where coarse, rings always', () => {
		const a = crowdedRingsClear(PAGE);
		expect(Object.keys(assemblePairs(a, true).pairs).sort()).toEqual(['head>n1', 'ring n1']);
		expect(Object.keys(assemblePairs(a, false).pairs)).toEqual(['ring n1']);
	});
});

describe('the cache keys answer to the pointer as well as the size', () => {
	const key = (isPhone: boolean, coarse: boolean) => spacingKey({ measure: 3, isPhone, coarse, unitPx: 10, factor: 1.234, stops: 4, pageSvg: '<svg/>' });
	it('6. changes when the coarse state changes and the measure does not, and when isPhone changes and the pointer does not', () => {
		expect(key(false, true)).not.toBe(key(false, false));
		expect(key(true, true)).not.toBe(key(false, true));
		expect(key(false, false)).toBe(key(false, false));
	});
});

describe('the warning tells the truth under each pointer', () => {
	afterEach(() => vi.restoreAllMocks());
	const lines = (coarse: boolean, at: PairSource, derived = deriveMinGap(PAGE, reading(() => at, coarse))): string[] => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		warnShort(1, derived, at, coarse);
		return warn.mock.calls.map((c) => String(c[0]));
	};
	// Carets 28 px apart AND a ring that never clears: the one pair that binds under a fine pointer is the ring.
	const both: PairSource = { derivationSets: [[{ after: null, x: 0 }, { after: 'n1', x: 14 }]], ringRooms: [{ after: 'n1', room: 0.5 }], scale: SCALE };
	it('16. fine: the list names the ring and no caret pair', () => {
		const [line] = lines(false, both);
		expect(line).toContain('ring n1 holds 0.50 of its ring\'s room');
		const list = line.split('floor: ')[1];
		expect(list).not.toContain(' px');
		expect(list).not.toContain('head to');
		expect(list).not.toContain('head>n1');
	});
	it('16. coarse: the line keeps its prefix, its offendingPairs wording and its separator, and the phone\'s parser reads it', () => {
		const [line] = lines(true, both);
		expect(line).toContain('head to n1 28.0 px');
		const parsed = parseDerivations([
			{ type: 'debug', text: '[loupe] m.1 minGap 14.00 (page 14), 3 renders in 5 ms, worst 22.00 px' },
			{ type: 'warning', text: line },
		]);
		// The parser splits on '; ' only, so the set-aside tail rides on the last entry: the line's existing shape, unchanged.
		expect(parsed[0].offending).toEqual(['head to n1 28.0 px (set aside: head>n1, ring n1)']);
	});
});

describe('the wiring, read as source (a unit test cannot see what a component passes in)', () => {
	const source = (name: string) => readFileSync(fileURLToPath(new URL(`./${name}`, import.meta.url)), 'utf8');
	it('8. the song and its drawing receive the live pointer, and its watcher stops with the component', () => {
		const loupe = source('Loupe.svelte');
		expect(loupe).toContain('songKey(bundle.readingScore, window.innerWidth - dockInset, isPhone, coarsePointer)');
		expect(loupe).toContain('const page: LoupePage = { container, bundle, font: notationFont, unitPx, isPhone, coarsePointer, dockInset };');
		expect(loupe).toContain('const unwatchPointer = watchCoarsePointer((coarse) => (coarsePointer = coarse));');
		expect(loupe).toMatch(/return \(\) => \{\n\t\t\talive = false;\n\t\t\tunwatchPointer\(\);/);
	});
	it('9. the spacing key, the pairs, and the warning receive it too', () => {
		const engraver = source('loupe-engraver.ts');
		expect(engraver).toContain('const { bundle, coarsePointer: coarse, isPhone, unitPx } = page;');
		expect(engraver).toContain('spacingKey({ measure: hold.measure, isPhone, coarse,');
		expect(engraver).toContain('assemblePairs(pairs, coarse)');
		expect(engraver).toContain('warnShort(hold.measure, derived, at(derived.minGap), coarse)');
	});
	it('the music does not follow the zoom, and the zoom needs a phone and a scan', () => {
		expect(source('Loupe.svelte')).toContain('engraver.draw(page, hold, songSizes.get(song),');
		const bar = source('LoupeModeBar.svelte');
		expect(bar).toContain('{#if isPhone && loupePrint.hasScan()}');
		expect(bar).toContain('!loupeZoom.canOut || !loupePrint.reach.out');
		expect(bar).toContain('!loupeZoom.canIn || !loupePrint.reach.in');
	});
});
