/**
 * The long-dash log: the desk reads it, no rule does. If it fails, the console stops listing the long dashes the desk judges
 * against the print, or prints lines for a page that has none.
 */
import { describe, expect, it } from 'vitest';
import { dashJoins, dashLines } from './underlay-dash-join';

const band = { inkHeight: 32, pad: 16 };
const t = (text: string, x0: number, x1: number, extra: object = {}) => ({ text, x0, x1, ...extra });

describe('dashJoins', () => {
	const isWord = (w: string) => ['за', 'чем', 'зачем', 'выйди'].includes(w);
	const joins = (units: ReturnType<typeof t>[]) => [...dashJoins(units, new Set(), isWord, { system: 1, row: 1, band }).joins];

	it('joins over two long hyphens in a row, as the print sets them where the notes stand far apart', () => {
		expect(joins([t('за', 0, 20), t('', 50, 75, { longDash: true }), t('', 110, 135, { longDash: true }), t('чем', 160, 190)])).toEqual([2]);
	});

	it('joins nothing over a line that sustains the vowel, though the two halves make a word', () => {
		const units = [t('за', 0, 20), t('', 30, 60, { longDash: true }), t('чем', 160, 190)];
		const got = dashJoins(units, new Set(), isWord, { system: 1, row: 1, band, line: (a, b) => a.text === 'за' && b.text === 'чем' });
		expect([...got.joins]).toEqual([]);
		expect(got.entries.map((e) => e.refused)).toEqual(['line']);
	});

	it('ends the word at its comma, whatever hyphen was seen after it', () => {
		expect(joins([t('вый', 0, 20), t('', 30, 55, { longDash: true }), t('ди,', 60, 80), t('-', 90, 95), t('се', 100, 120)])).toEqual([1]);
	});
});

describe('dashLines', () => {
	it('prints nothing for a page whose seated rows hold no long dash', () => {
		expect(dashLines([], [])).toEqual([]);
	});

	it('lists every dash, then counts those the dictionary alone refused, with the segments of each run it refused', () => {
		const units = [t('яр', 0, 20), t('', 30, 50, { longDash: true, y0: 30, y1: 34 }), t('ким', 60, 90), t('', 100, 120, { longDash: true, y0: 44, y1: 48 }), t('я', 130, 140)];
		const got = dashJoins(units, new Set(), (w) => ['яр', 'ярким'].includes(w), { system: 2, row: 1, band });
		expect([...got.joins]).toEqual([1]);
		const lines = dashLines(got.entries, got.refusedRuns);
		expect(lines).toEqual([
			'[omr] underlay: long dashes in the seated rows: 2, 1 joined, 0 at a row\'s edge; s2r1 «яр» + «ким»: join, segments яр|ким|я, sewing ярким|я, gaps 10/10 px, mid 0.5; s2r1 «ким» + «я»: no join (dictionary), segments яр|ким|я, sewing ярким|я, gaps 10/10 px, mid 0.94',
			'[omr] underlay: long dashes refused by the dictionary alone: 1; runs: s2r1 яр|ким|я',
		]);
	});
});
