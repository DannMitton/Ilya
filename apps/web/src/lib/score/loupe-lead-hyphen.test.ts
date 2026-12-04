/**
 * A3: the Loupe's one bar draws a raised hyphen before a first syllable that
 * continues a word, on the Cyrillic row only, and leaves the string's box alone.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MusicXmlScoreParser, analyzeScore, chooseClef, type ParsedScore } from '@ilya/score-parser';
import { demoProfileUnmeasured } from '../../../../../packages/score-parser/src/demo-fixture';
import { parseXml } from './ingestion/mini-dom';
import { ENGRAVING_DEFAULTS as E } from './engraving';
import { renderLoupeMeasure } from './loupe-render';
import { firstSungSyllable, withLeadingHyphen } from './loupe-lead-hyphen';
import type { LoupeRenderBundle } from './loupe-render-bundle';

const xml = readFileSync(fileURLToPath(new URL('./ingestion/fixtures/sunless-01-engraved.musicxml', import.meta.url)), 'utf8');

async function bundle(types?: (ids: { id: string }[]) => Record<string, 'whole' | 'start' | 'middle' | 'end'>): Promise<LoupeRenderBundle> {
	const { score } = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document, sourcePath: 'sunless-01-engraved.musicxml' });
	const readingScore: ParsedScore = score;
	return {
		readingScore,
		analyzed: analyzeScore(readingScore, demoProfileUnmeasured, () => undefined, { generatedAt: 'x' }),
		clef: chooseClef(readingScore),
		spacing: { lineGap: E.lineGap, pxPerWhole: E.pxPerWhole, minGap: E.minGap, leftMargin: E.leftMargin },
		font: undefined,
		fontFamily: undefined,
		ipaPreview: Object.fromEntries(readingScore.vocalLine.map((e) => [e.id, 'ba'])),
		withheldIpa: undefined,
		cyrPreview: undefined,
		sylTypePreview: types ? types(readingScore.vocalLine) : undefined,
		melismaPreview: undefined,
	};
}

const hyphens = (svg: string): string[] => svg.match(/<line [^>]*data-hyphen="[^"]*"\/>/g) ?? [];
const viewBox = (svg: string): string => svg.match(/viewBox="[^"]*"/)![0];
const ipaTexts = (svg: string): string[] => svg.match(/<text data-ipa-of[^>]*>[^<]*<\/text>/g) ?? [];

/** The first measure that sings, its first sung event, and a bundle forcing that event's word position. */
async function forced(type: 'whole' | 'start' | 'middle' | 'end') {
	const probe = await bundle();
	let m = 0;
	let id = '';
	for (; m < probe.readingScore.measures.length; m++) {
		const s = firstSungSyllable(probe, m);
		if (s) {
			id = s.id;
			break;
		}
	}
	expect(id).not.toBe('');
	const b = await bundle(() => ({ [id]: type }));
	return { b, m, id };
}

/**
 * The string with the word position held at `whole` (so the renderer draws what
 * it would draw with no leading mark), and the same string through
 * `withLeadingHyphen` under a bundle that says `type`. Each comparison is of the
 * string with itself, so only the mark differs.
 */
async function pair(type: 'whole' | 'start' | 'middle' | 'end') {
	const { b, m, id } = await forced(type);
	const raw = renderLoupeMeasure(await bundle(() => ({ [id]: 'whole' })), m, E.minGap)!;
	return { raw, out: withLeadingHyphen(raw.svg, b, m), rendered: renderLoupeMeasure(b, m, E.minGap)!, id, m };
}

describe('A3: a syllable that continues a word carries a hyphen in the Loupe', () => {
	for (const type of ['middle', 'end'] as const) {
		it(`draws a raised hyphen before a first entry of type ${type}`, async () => {
			const { raw, out, rendered, id } = await pair(type);
			const added = hyphens(out).filter((h) => !hyphens(raw.svg).includes(h));
			expect(added).toHaveLength(1);
			expect(added[0]).toContain(`data-hyphen="${id}"`);
			// Raised: 4 px above the Cyrillic baseline, as the renderer's own hyphens are.
			const cyr = out.match(/<text x="(-?[\d.]+)" y="(-?[\d.]+)" text-anchor="(start|middle)" font-size="12.5"/)!;
			expect(Number(added[0].match(/y1="([\d.-]+)"/)![1])).toBe(Number(cyr[2]) - 4);
			// Left of the syllable's ink, and wholly so.
			expect(Number(added[0].match(/x2="([\d.-]+)"/)![1])).toBeLessThanOrEqual(Number(cyr[1]));
			expect(added[0]).toContain('stroke="#1a1612" stroke-width="1"');
			// The Loupe's own render carries the mark.
			expect(hyphens(rendered.svg).some((h) => h.includes(`data-hyphen="${id}"`) && /x1="[\d.-]+"/.test(h))).toBe(true);
		});
	}

	for (const type of ['start', 'whole'] as const) {
		it(`draws no leading mark before a first entry of type ${type}`, async () => {
			const { raw, out, rendered } = await pair(type);
			expect(out).toBe(raw.svg);
			if (type === 'whole') expect(hyphens(rendered.svg)).toEqual(hyphens(raw.svg));
		});
	}

	it('adds nothing to the IPA row', async () => {
		const { raw, out } = await pair('middle');
		expect(ipaTexts(out)).toEqual(ipaTexts(raw.svg));
		expect(ipaTexts(out).length).toBeGreaterThan(0);
		const ipaY = out.match(/<text data-ipa-of[^>]* y="(-?[\d.]+)"/)![1];
		for (const h of hyphens(out)) expect(h).not.toContain(`y1="${ipaY}"`);
	});

	it('keeps the viewBox, and keeps x1 off the left edge', async () => {
		for (const type of ['middle', 'end'] as const) {
			const { raw, out } = await pair(type);
			expect(viewBox(out)).toBe(viewBox(raw.svg));
			expect(out.replace(/<line [^>]*data-hyphen[^>]*\/>(?=<\/svg>$)/, '')).toBe(raw.svg);
			const added = hyphens(out).filter((h) => !hyphens(raw.svg).includes(h));
			expect(Number(added[0].match(/x1="([\d.-]+)"/)![1])).toBeGreaterThanOrEqual(0);
		}
	});

	it('holds the mark at x1 = 0 where the room is tighter than the mark', () => {
		const b = { readingScore: { vocalLine: [{ id: 'e1', measureIndex: 0, syllable: { text: 'бя', type: 'middle' } }] }, sylTypePreview: undefined, cyrPreview: undefined, melismaPreview: undefined } as unknown as LoupeRenderBundle;
		const svg = '<svg viewBox="0 0 10 10" width="10" height="10"><text x="3" y="90" text-anchor="start" font-size="12.5" font-family="serif" fill="#1a1612">бя</text></svg>';
		const out = withLeadingHyphen(svg, b, 0);
		expect(out).toContain('x1="0"');
		expect(out).toContain('x2="5"');
		expect(out).toContain('y1="86"');
	});

	it('leaves the string alone where the first Cyrillic text is not the score\'s syllable', () => {
		const b = { readingScore: { vocalLine: [{ id: 'e1', measureIndex: 0, syllable: { text: 'бя', type: 'end' } }] }, sylTypePreview: undefined, cyrPreview: undefined, melismaPreview: undefined } as unknown as LoupeRenderBundle;
		const svg = '<svg viewBox="0 0 10 10"><text x="30" y="90" text-anchor="middle" font-size="12.5">другое</text></svg>';
		expect(withLeadingHyphen(svg, b, 0)).toBe(svg);
	});
});
