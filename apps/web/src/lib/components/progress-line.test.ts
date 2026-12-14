/** Lane 147: the shared progress line's arithmetic and its rendered forms (named pages, ticks, decorative, tones). */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import ProgressLine from './ProgressLine.svelte';
import { lineColumns, placeFill, type LinePart } from './progress-line';

const pages = (n: number): LinePart[] => Array.from({ length: n }, (_, i) => ({ id: `page-${i + 1}`, label: `Page ${i + 1}`, weight: 1 }));

describe('the progress line arithmetic', () => {
	it('places one overall fill on equal parts', () => {
		expect(placeFill(pages(2), 0)).toEqual({ current: 'page-1', within: 0 });
		expect(placeFill(pages(2), 0.25)).toEqual({ current: 'page-1', within: 0.5 });
		expect(placeFill(pages(2), 0.5)).toEqual({ current: 'page-2', within: 0 });
		expect(placeFill(pages(2), 1)).toEqual({ current: 'page-2', within: 1 });
		expect(placeFill([], 0.5)).toEqual({ current: null, within: 0 });
	});
	it('keeps labels whole for VOICE and lets pages shrink', () => {
		expect(lineColumns(pages(2), 'whole')).toBe('minmax(min-content, 1fr) minmax(min-content, 1fr)');
		expect(lineColumns(pages(2), 'shrink')).toBe('minmax(0, 1fr) minmax(0, 1fr)');
	});
});

describe('the progress line, as rendered', () => {
	const html = (props: Record<string, unknown>) => render(ProgressLine, { props: { parts: pages(2), current: 'page-2', within: 0.5, label: 'Reading', ...props } as never }).body;
	it('is one progressbar, its value the overall percent and its text the step', () => {
		const h = html({ valueText: 'Reading staff 3 of 6' });
		expect(h.match(/role="progressbar"/g)).toHaveLength(1);
		expect(h).toContain('aria-valuenow="75"');
		expect(h).toContain('aria-valuetext="Reading staff 3 of 6"');
	});
	it('exposes no progressbar when decorative', () => {
		const h = html({ decorative: true });
		expect(h).not.toContain('role="progressbar"');
		expect(h).toContain('aria-hidden="true"');
	});
	it('takes its tone\'s desk and jewel', () => {
		expect(html({ tone: 'lavender' })).toContain('--pl-track: var(--lavender-desk); --pl-fill: var(--lavender-jewel)');
	});
	it('draws ticks on a single unlabelled track for a long score', () => {
		const h = html({ parts: [{ id: 'all', label: '', weight: 1 }], current: 'all', within: 0.3, ticks: [0.25, 0.5, 0.75] });
		expect(h.match(/class="tick/g)).toHaveLength(3);
		expect(h).not.toContain('class="name');
	});
});
