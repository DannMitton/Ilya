/**
 * The take line's arithmetic, and the component rendered on the server for what a singer would read (four named parts, one
 * progressbar for the whole take, the current part as its value text, a distinct hold, every label whole in both languages).
 */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import TakeLine from './TakeLine.svelte';
import { overallPercent, partFills, takeDots, takePartIds, takePartKey, TAKE_WEIGHTS, type FryCount, type TakePart } from './take-line';
import { TAKE_SECONDS, TICK_MS } from './count-in';
import { GATE_WINDOW_MS, SWEEP_MS } from './engine/clock';
import { tv, type Language } from '$lib/i18n';

/** The circle-back's line, of one fry, unless a test asks for the take's own. */
const parts = (language: Language, frys: FryCount = 1): TakePart[] => takePartIds(frys).map((id) => ({ id, label: tv(takePartKey(id), language), weight: TAKE_WEIGHTS[id] }));
const html = (props: Partial<{ current: string | null; within: number; holding: boolean; reducedMotion: boolean; language: Language }> = {}) =>
	render(TakeLine, {
		props: { parts: parts(props.language ?? 'en'), current: props.current ?? null, within: props.within ?? 0, holding: props.holding, reducedMotion: props.reducedMotion, label: 'Progress of this take' }
	}).body;

describe('the take line arithmetic', () => {
	const P = parts('en');
	it('has six parts for a take of two frys, a breath between them, named as the first ones are', () => {
		expect(parts('en', 2).map((p) => [p.label, p.weight])).toEqual([['Breathe', 2], ['Sing', 4], ['Shape', 2], ['Fry', 4], ['Breathe', 4], ['Fry', 4]]);
		expect(parts('fr', 2).map((p) => p.label)).toEqual(['Respiration', 'Chant', 'Forme', 'Friture', 'Respiration', 'Friture']);
		expect(overallPercent(parts('en', 2), 'fry', 1)).toBe(60); // 12 of 20
	});
	it('has four parts in the proportion 2, 4, 2, 4 for a take of one', () => {
		expect(P.map((p) => [p.id, p.weight])).toEqual([['breathe', 2], ['sing', 4], ['shape', 2], ['fry', 4]]);
	});
	it('fills the parts before the current one, a fraction of it, and none after', () => {
		expect(partFills(P, 'sing', 0.5)).toEqual([1, 0.5, 0, 0]);
		expect(partFills(P, 'fry', 1)).toEqual([1, 1, 1, 1]);
		expect(partFills(P, null, 0.7)).toEqual([0, 0, 0, 0]);
		expect(partFills(P, 'breathe', 3)).toEqual([1, 0, 0, 0]); // clamped
	});
	it('reports the whole take as a percentage by weight', () => {
		expect(overallPercent(P, 'breathe', 0)).toBe(0);
		expect(overallPercent(P, 'sing', 0)).toBe(17); // 2 of 12
		expect(overallPercent(P, 'shape', 0)).toBe(50); // 6 of 12
		expect(overallPercent(P, 'fry', 0)).toBe(67); // 8 of 12
		expect(overallPercent(P, 'fry', 1)).toBe(100);
	});
	it('takes any parts: three for the test fry', () => {
		const three: TakePart[] = [{ id: 'quiet', label: 'Quiet', weight: 1 }, { id: 'breathe', label: 'Breathe', weight: 1 }, { id: 'fry', label: 'Fry', weight: 3 }];
		expect(overallPercent(three, 'fry', 0)).toBe(40);
	});
});

describe('the take line, as rendered', () => {
	it('names the four parts, in order, in English', () => {
		const h = html();
		const names = [...h.matchAll(/class="name[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1]);
		expect(names).toEqual(['Breathe', 'Sing', 'Shape', 'Fry']);
	});
	it('names them whole in French: Respiration, Chant, Forme, Friture', () => {
		const names = [...html({ language: 'fr' }).matchAll(/class="name[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1]);
		expect(names).toEqual(['Respiration', 'Chant', 'Forme', 'Friture']);
	});
	it('is one progressbar for the whole take, its value text the current part', () => {
		const h = html({ current: 'shape', within: 0.5 });
		expect(h.match(/role="progressbar"/g)).toHaveLength(1);
		expect(h).toContain('aria-valuenow="58"');
		expect(h).toContain('aria-valuetext="Shape"');
		expect(h).toContain('aria-label="Progress of this take"');
	});
	it('gives each part a column at least as wide as its own word, in the proportion of its weight', () => {
		expect(html()).toContain('grid-template-columns: minmax(min-content, 2fr) minmax(min-content, 4fr) minmax(min-content, 2fr) minmax(min-content, 4fr)');
	});
	it('marks the hold, and the reduced-motion form of it', () => {
		expect(html({ current: 'fry', within: 0.25, holding: true })).toMatch(/class="take-line[^"]*holding/);
		expect(html({ current: 'fry', within: 0.25, holding: true, reducedMotion: true })).toMatch(/class="take-line[^"]*holding[^"]*reduced|class="take-line[^"]*reduced[^"]*holding/);
		expect(html({ current: 'fry', within: 0.25 })).not.toMatch(/class="take-line[^"]*holding/);
	});
});

describe('the dots (Dann 2026-12-02 20:32 and 20:35): one a second through every part', () => {
	const lit = (part: 'breathe' | 'sing' | 'shape' | 'fry', within: number, holding = false) => Object.values(takeDots({ part, within, holding })).map((d) => d.lit).slice(0, 4);
	it('has one for each second, in the proportion of the line', () => {
		expect(Object.values(takeDots(null))).toEqual([2, 4, 2, 4, 4, 4].map((count) => ({ count, lit: 0 })));
		expect(TAKE_SECONDS).toEqual(TAKE_WEIGHTS);
		expect(TAKE_SECONDS.fry * TICK_MS).toBe(GATE_WINDOW_MS + SWEEP_MS);
	});
	it('lights a dot as its second begins, and keeps the finished parts lit', () => {
		expect(lit('breathe', 0)).toEqual([1, 0, 0, 0]);
		expect(lit('breathe', 0.48)).toEqual([1, 0, 0, 0]);
		expect(lit('breathe', 0.5)).toEqual([2, 0, 0, 0]);
		expect(lit('sing', 0)).toEqual([2, 1, 0, 0]);
		expect(lit('sing', 0.749)).toEqual([2, 4, 0, 0]); // a timer 4 ms early still lights its own dot
		expect(lit('shape', 1)).toEqual([2, 4, 2, 0]);
		expect(lit('fry', 0)).toEqual([2, 4, 2, 1]);
		expect(lit('fry', 1)).toEqual([2, 4, 2, 4]);
	});
	it('runs through the breath and the second fry the same way', () => {
		expect(Object.values(takeDots({ part: 'breathe2', within: 0.5, holding: false })).map((d) => d.lit)).toEqual([2, 4, 2, 4, 3, 0]);
		expect(Object.values(takeDots({ part: 'fry2', within: 0.25, holding: true })).map((d) => d.lit)).toEqual([2, 4, 2, 4, 4, 1]);
	});
	it('waits on the first dot of Fry for steady fry, and lights the second when the sweep starts', () => {
		expect(lit('fry', 0.25, true)).toEqual([2, 4, 2, 1]);
		expect(lit('fry', 0.25)).toEqual([2, 4, 2, 2]);
	});
	it('draws them above every part, hidden from a screen reader, with the line still one progressbar', () => {
		const h = render(TakeLine, { props: { parts: parts('fr'), current: 'sing', within: 0.5, label: 'x', dots: takeDots({ part: 'sing', within: 0.5, holding: false }) } }).body;
		expect(h.match(/class="beats[^"]*" aria-hidden="true"/g)).toHaveLength(4);
		expect(h.match(/class="beat [^"]*"/g)).toHaveLength(12);
		expect(h.match(/class="beat [^"]*lit[^"]*"/g)).toHaveLength(5);
		expect(h.match(/class="wire/g)).toHaveLength(4);
		expect(h.match(/role="progressbar"/g)).toHaveLength(1);
	});
	it('draws none where none are given (the test fry, a score read)', () => {
		expect(html({ current: 'sing', within: 0.5 })).not.toContain('class="beats');
	});
});
