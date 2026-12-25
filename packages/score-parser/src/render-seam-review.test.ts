/**
 * After the desk's review of strophic lane A (Fable's as-built review, 2026-11-16): three defects at the seam and the
 * renderer, each shown here by a test written before its fix.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { paginateScore } from './page-layout';
import { layoutColumns, TACET_REST } from './staff-renderer';
import { renderScoreOf, derivedId } from './render-score';
import { systemSeam, VERSE_LABEL } from './render-seam';
import type { ParsedScore } from './types';

async function load(name: string): Promise<ParsedScore> {
	const xml = readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
	return (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never)).score;
}
const TEXT = { label: (k: number) => `Verse ${k}`, tag: (bar: string, k: number) => `${bar} · verse ${k}` };
const labels = (svg: string) => [...svg.matchAll(/<text data-verse-label="(\d+)" x="([-\d.]+)"/g)].map((m) => ({ k: Number(m[1]), x: Number(m[2]) }));

function pages(score: ParsedScore, width: number) {
	const r = renderScoreOf(score);
	const analyzed = analyzeScore(r.score, { fR1: {} }, () => undefined, { generatedAt: '2026-11-16T00:00:00.000Z' });
	const out = paginateScore(r.score, analyzed, { pageWidth: width, pageHeight: 4000, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0, breakRunsAt: r.boundaries, seam: systemSeam(r.bars, TEXT, r.liveIds) });
	return { r, out };
}

describe('fix 1: the label over a pass that begins on a rest', () => {
	it('stands at the rest, not at the system edge', async () => {
		const p = await load('strophic-repeat.musicxml');
		// the passage's first note (source bar 3, first event) becomes a rest, in every verse
		const first = p.vocalLine.find((e) => e.measureIndex === 3)!;
		const at = p.vocalLine.indexOf(first);
		const { syllable: _s, pitch: _p, ...rest } = first;
		void _s;
		void _p;
		p.vocalLine[at] = { ...rest, type: 'rest' } as never;
		const { r, out } = pages(p, 624);
		const found = out.systems.flatMap((s) => labels(s.svg));
		expect(found.map((l) => l.k)).toEqual([2, 3]);
		for (const l of found) {
			const id = derivedId(first.id, l.k);
			const sys = out.systems.find((s) => s.svg.includes(`data-verse-hit="${id}"`))!;
			const i = sys.svg.indexOf(`data-verse-hit="${id}"`);
			const body = sys.svg.slice(i, sys.svg.indexOf('</g>', i));
			const glyph = Number(/<rect x="([-\d.]+)"|<text [^>]*?\bx="([-\d.]+)"/.exec(body.replace(/<rect data-verse-hit[^>]*>/, ''))!.slice(1).find(Boolean));
			expect(l.x, `label ${l.k} at the rest's own ink`).toBeCloseTo(glyph, 1);
			expect(l.x).toBeGreaterThan(0);
		}
		expect(r.bars[9].first).toBeTruthy();
	});
});

describe('fix 2: the label over a tacet bar in a system that does not start at bar 0', () => {
	it('stands over the tacet bar at a narrow page', async () => {
		const p = await load('strophic-tacet-boundary.musicxml');
		const { r, out } = pages(p, 200);
		const k2 = out.systems.filter((s) => labels(s.svg).some((l) => l.k === 2));
		expect(k2).toHaveLength(1);
		const sys = k2[0];
		expect(sys.fromMeasure, 'the system is not the first').toBeGreaterThan(0);
		expect(r.bars[sys.fromMeasure + 0].source).toBeDefined();
		const labelBar = r.bars.findIndex((b) => b.label === 2);
		const tacet = new RegExp(`<g data-tacet="${labelBar}-`).exec(sys.svg);
		expect(tacet, 'the tacet group of the labelled bar is in this system, by its printed index').not.toBeNull();
		const body = sys.svg.slice(tacet!.index, sys.svg.indexOf('</g>', tacet!.index));
		const left = Math.min(...[...body.matchAll(/\s(?:x|x1)="([-\d.]+)"/g)].map((m) => Number(m[1])));
		expect(labels(sys.svg)[0].x).toBeCloseTo(left, 1);
		expect(labels(sys.svg)[0].x).toBeGreaterThan(0);
	});
});

describe('fix 3: two tacet bars that meet at a pass boundary', () => {
	it('the second tacet column pays the width the first one owes', async () => {
		const p = await load('strophic-tacet-boundary.musicxml');
		const r = renderScoreOf(p);
		const lineGap = 12;
		const { columns } = layoutColumns(r.score, { lineGap, breakRunsAt: r.boundaries });
		const tacetAt = columns.map((c, i) => (c.tacet ? i : -1)).filter((i) => i >= 0);
		const pair = tacetAt.find((i, k) => tacetAt[k + 1] === i + 1);
		expect(pair, 'two tacet columns are adjacent').toBeDefined();
		expect(columns[pair! + 1].advance).toBeGreaterThanOrEqual(TACET_REST.measureSp * lineGap);
	});
});

describe('follow-up fix 4: a bar printed only as a later pass stays live', () => {
	it('the second ending is live under its source ids, and its system names its source bar', async () => {
		const p = await load('strophic-volta.musicxml');
		const { r, out } = pages(p, 624);
		expect(r.bars.map((b) => b.live ?? false)).toEqual([false, false, false, false, false, false, false, true, false]);
		const ending = p.vocalLine.filter((e) => e.measureIndex === 4).map((e) => e.id);
		const svg = out.pages.join('\n');
		for (const id of ending) {
			expect(svg).toContain(`data-hit="${id}"`);
			expect(svg).not.toContain(`data-verse-hit="${id}~v2"`);
			expect(svg).not.toContain(`data-hit="${id}~v2"`);
		}
		// a later copy of a bar that has a live copy stays inert
		const first = p.vocalLine.find((e) => e.measureIndex === 0)!.id;
		expect(svg).toContain(`data-verse-hit="${first}~v2"`);
		// printed bars 0 to 3 are pass 1, 4 to 6 the first three bars of pass 2, 7 the second ending (source 4, live), 8 the bar after it (source 5)
		expect(out.systems.map((s) => [s.fromMeasure, s.toMeasure, s.attr])).toEqual([
			[0, 1, 'data-system="0-1"'],
			[2, 3, 'data-system="2-3"'],
			[4, 5, 'data-verse-system="4-5"'],
			[6, 7, 'data-system="4-4"'], // a later-pass bar (source 2) and the live ending (source 4): it names source 4 alone
			[8, 8, 'data-system="5-5"'],
		]);
	});
});

describe('follow-up 2, fix 1: an ending sung on two later passes has one live copy', () => {
	it('endings "1" and "2, 3": the second ending prints on passes 2 and 3, and only its first copy is live', async () => {
		const p = await load('strophic-volta-23.musicxml');
		const { r, out } = pages(p, 624);
		expect(r.bars.map((b) => b.source)).toEqual([0, 1, 2, 3, 0, 1, 2, 4, 0, 1, 2, 4, 5]);
		expect(r.bars.map((b) => b.live ?? false)).toEqual([false, false, false, false, false, false, false, true, false, false, false, false, false]);
		const ending = p.vocalLine.filter((e) => e.measureIndex === 4).map((e) => e.id);
		const svg = out.pages.join('\n');
		for (const id of ending) {
			expect(svg.split(`data-hit="${id}"`).length - 1, `one live ${id}`).toBe(1);
			expect(svg).toContain(`data-verse-hit="${id}~v3"`); // the copy on pass 3 is inert
		}
		// printed bars 7 (pass 2) is the live copy of source 4; 11 (pass 3) is its inert copy, in a system of later-pass bars only
		expect(out.systems.map((s) => [s.fromMeasure, s.toMeasure, s.attr])).toEqual([
			[0, 1, 'data-system="0-1"'],
			[2, 3, 'data-system="2-3"'],
			[4, 5, 'data-verse-system="4-5"'],
			[6, 7, 'data-system="4-4"'],
			[8, 9, 'data-verse-system="8-9"'],
			[10, 11, 'data-verse-system="10-11"'], // source 2 and the second, inert copy of source 4
			[12, 12, 'data-system="5-5"'],
		]);
	});
});

describe('the verse label in its squircle (Dann, 2026-12-02 20:09)', () => {
	const box = (svg: string) => [...svg.matchAll(/<rect data-verse-label-box="\d+" x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"[^>]*\/>\n<text data-verse-label="\d+" x="([-\d.]+)" y="([-\d.]+)"/g)].map((m) => m.slice(1).map(Number));
	const staffTop = (svg: string) => Math.min(...[...svg.matchAll(/<line x1="0" y1="([-\d.]+)" x2="[\d.]+" y2="\1"/g)].map((m) => Number(m[1])));

	it('stands half as far above the staff as it did, with its text inside it', async () => {
		const { out } = pages(await load('strophic-repeat.musicxml'), 624);
		const held = out.systems.filter((s) => labels(s.svg).length > 0);
		expect(held).toHaveLength(2);
		for (const s of held) {
			const [[x, y, w, h, tx, ty]] = box(s.svg);
			expect(staffTop(s.svg) - ty).toBeCloseTo(VERSE_LABEL.aboveStaff, 1);
			expect(tx - x).toBeCloseTo(VERSE_LABEL.padX, 1);
			expect(x + w).toBeLessThanOrEqual(624);
			expect(y).toBeGreaterThan(s.minY);
			expect(ty).toBeLessThan(y + h);
		}
	});

	it('rises clear of a high note under it, and no higher than the system asks', async () => {
		const p = await load('strophic-repeat.musicxml');
		for (const e of p.vocalLine) if (e.pitch) e.pitch = { ...e.pitch, octave: 6 };
		const { out } = pages(p, 624);
		const held = out.systems.filter((s) => labels(s.svg).length > 0);
		expect(held.length).toBeGreaterThan(0);
		for (const s of held) {
			const [[x, y, w, h]] = box(s.svg);
			const heads = [...s.svg.matchAll(/<ellipse cx="([-\d.]+)" cy="([-\d.]+)" rx="([-\d.]+)" ry="([-\d.]+)"/g)]
				.map((m) => m.slice(1).map(Number))
				.filter(([cx, , rx]) => cx + rx > x && cx - rx < x + w);
			expect(heads.length).toBeGreaterThan(0);
			for (const [, cy, , ry] of heads) expect(y + h).toBeLessThan(cy - ry);
			expect(staffTop(s.svg) - (y + h)).toBeGreaterThan(VERSE_LABEL.aboveStaff);
		}
	});
});
