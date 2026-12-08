/**
 * A8 rule (Dann, 2026-12-08): a slur bows one way only. Ilya draws a single vocal line on one staff,
 * so no slur needs an S bend (those clarify two melodies on one staff, or a slur between staves).
 *
 * Walks every slur, printed (`data-slur-printed`) and derived (`data-slur`), in every score fixture,
 * and checks that the outer edge's curvature, the sign of B'(u) x B''(u), never changes along the curve.
 * It reads the four control points straight from the path, so it guards any future control layout.
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont } from './smufl-metadata';
import { renderAnalyzedStaff } from './staff-renderer';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const maestro = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), prepareSmuflFont(readJson('bravura/bravura_metadata.json')));

const N = '(-?[\\d.]+)';
const OUTER = new RegExp(`^M${N} ${N} C ${N} ${N} ${N} ${N} ${N} ${N}`);
const dir = new URL('./fixtures/', import.meta.url);
const fixtures = readdirSync(dir).filter((f) => /\.(musicxml|xml)$/.test(f)).sort();

/** The signs the outer edge's curvature takes along the curve, ignoring points where it is nearly straight. */
export function curvatureSigns(d: string): Set<number> {
	const m = d.match(OUTER);
	if (!m) throw new Error(`not a slur outline: ${d}`);
	const [x0, y0, x1, y1, x2, y2, x3, y3] = m.slice(1, 9).map(Number);
	const signs = new Set<number>();
	const tol = 1e-6 * Math.hypot(x3 - x0, y3 - y0) ** 2;
	for (let i = 0; i <= 400; i++) {
		const u = i / 400;
		const dx = 3 * ((1 - u) ** 2 * (x1 - x0) + 2 * u * (1 - u) * (x2 - x1) + u * u * (x3 - x2));
		const dy = 3 * ((1 - u) ** 2 * (y1 - y0) + 2 * u * (1 - u) * (y2 - y1) + u * u * (y3 - y2));
		const ddx = 6 * ((1 - u) * (x2 - 2 * x1 + x0) + u * (x3 - 2 * x2 + x1));
		const ddy = 6 * ((1 - u) * (y2 - 2 * y1 + y0) + u * (y3 - 2 * y2 + y1));
		const cross = dx * ddy - dy * ddx;
		if (Math.abs(cross) > tol) signs.add(Math.sign(cross));
	}
	return signs;
}

async function render(xml: string): Promise<string> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never);
	const analyzed = analyzeScore(res.score, { fR1: {} }, () => undefined, { generatedAt: '2026-12-08T00:00:00.000Z' });
	return renderAnalyzedStaff(res.score, analyzed, { font: maestro, fontFamily: 'Finale Maestro', lineGap: 5.5, staffMidY: 60, pxPerWhole: 110, minGap: 14 });
}

describe('A8 rule: no slur has an S bend', () => {
	it('the check itself sees an S bend', () => {
		expect(curvatureSigns('M0 0 C 30 -20 70 20 100 0').size).toBe(2);
		expect(curvatureSigns('M0 0 C 30 -20 70 -20 100 0').size).toBe(1);
	});

	let total = 0;
	it.each(fixtures)('%s', async (name) => {
		const svg = await render(readFileSync(new URL(name, dir), 'utf8'));
		const slurs = [...svg.matchAll(/<path d="([^"]*)" fill="#1a1612" (data-slur-printed|data-slur)="([^"]*)"/g)];
		total += slurs.length;
		for (const [, d, kind, id] of slurs) expect(curvatureSigns(d).size, `${kind} ${id}`).toBeLessThanOrEqual(1);
	});

	it('walked some slurs', () => expect(total).toBeGreaterThan(0));
});
