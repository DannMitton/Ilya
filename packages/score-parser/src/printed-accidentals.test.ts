/**
 * A7 (N.190, part 1), lane 111: MELODY draws the accidentals a MusicXML voice part prints.
 * Rulings: Dann 2026-10-19 13:09 (replicate the score's notation, a redundant sign included),
 * 2026-10-19 15:28 (a parenthesized sign is one glyph), and 2026-12-07 02:38 (on a score that
 * prints its signs, no courtesy of Ilya's own). Brief: `brief-code-accidentals-as-printed_r3_2026-12-07.md`.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont } from './smufl-metadata';
import { columnInk, inkMetrics, newAccidentalCarry, renderAnalyzedStaff } from './staff-renderer';
import { doubleAccidentalsDrawn, engraveInKey, transposeScore } from './transposition';
import { renderSystemSlice } from './page-layout';
import type { ParsedScore, ParseWarning } from './types';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const maestro = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), prepareSmuflFont(readJson('bravura/bravura_metadata.json')));
const OPTS = { font: maestro, fontFamily: 'Finale Maestro', lineGap: 12, staffMidY: 60, clef: 'treble' as const };

async function parseText(xml: string): Promise<{ score: ParsedScore; warnings: ParseWarning[] }> {
	const r = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never);
	return { score: r.score, warnings: r.warnings };
}
const FIXTURE = readFileSync(new URL('./fixtures/a7-printed-accidentals.musicxml', import.meta.url), 'utf8');
const SUN3_2 = readFileSync(new URL('../../../apps/web/src/lib/omr/fixtures/sun3-2.musicxml', import.meta.url), 'utf8');
const analyse = (s: ParsedScore) => analyzeScore(s, { fR1: {} }, () => undefined, { generatedAt: '2026-12-07T00:00:00.000Z' });
const draw = (s: ParsedScore): string => renderAnalyzedStaff(s, analyse(s), OPTS);

/** SMuFL names by codepoint: Maestro's bare signs, the registry parentheses, and Maestro's five one-glyph parenthesized signs. */
const NAME: Record<number, string> = {
	0xe260: 'accidentalFlat', 0xe261: 'accidentalNatural', 0xe262: 'accidentalSharp', 0xe263: 'accidentalDoubleSharp', 0xe264: 'accidentalDoubleFlat',
	0xe26a: 'accidentalParensLeft', 0xe26b: 'accidentalParensRight',
	0xf5d5: 'accidentalFlatParens', 0xf5d6: 'accidentalNaturalParens', 0xf5d7: 'accidentalSharpParens', 0xf5d8: 'accidentalDoubleSharpParens', 0xf5d9: 'accidentalDoubleFlatParens',
};
/** Each accidental-family glyph a note draws, by its id, in document order. */
function drawnBy(svg: string): Record<string, string[]> {
	const out: Record<string, string[]> = {};
	for (const m of svg.matchAll(/<text data-of-event="([^"]+)"[^>]*>([^<])<\/text>/gu)) {
		const name = NAME[m[2].codePointAt(0)!];
		if (name) (out[m[1]] ??= []).push(name);
	}
	return out;
}

describe('the parser keeps what the voice part prints (step 2)', () => {
	it('reads each sign, its parentheses, an unknown value as none with a warning, and print-object="no" as none', async () => {
		const { score, warnings } = await parseText(FIXTURE);
		const print = Object.fromEntries(score.vocalLine.map((e) => [e.id, e.accidentalDisplay?.print]));
		expect(print['m0-0-1']).toEqual({ alter: -1, parens: false });
		expect(print['m0-1-2']).toEqual({ alter: -2, parens: false });
		expect(print['m1-0-1']).toEqual({ alter: 0, parens: false }); // cautionary="yes" changes nothing drawn
		expect(print['m1-1-4']).toEqual({ alter: 0, parens: true });
		expect(print['m1-1-2']).toEqual({ alter: 1, parens: false }); // natural-sharp: the older cancelling form of a sharp
		expect(print['m1-3-4']).toBe('none'); // no <accidental>: no sign, not an explicit natural
		expect(print['m2-3-4']).toBe('none'); // print-object="no"
		expect(warnings.filter((w) => w.message.startsWith('Accidental'))).toEqual([]);
	});

	it.each([['sharp-sharp', 2], ['double-flat', -2], ['natural-flat', -1]])('reads %s as the sign it stands for', async (value, alter) => {
		const { score } = await parseText(FIXTURE.replace('>natural-sharp<', `>${value}<`));
		expect(score.vocalLine.find((e) => e.id === 'm1-1-2')!.accidentalDisplay?.print).toEqual({ alter, parens: false });
	});

	it('reads a sign it cannot draw as none, with a warning', async () => {
		const { score, warnings } = await parseText(FIXTURE.replace('>natural-sharp<', '>quarter-sharp<'));
		expect(score.vocalLine.find((e) => e.id === 'm1-1-2')!.accidentalDisplay?.print).toBe('none');
		expect(warnings.filter((w) => w.message.includes("'quarter-sharp'"))).toHaveLength(1);
	});

	it('marks no note where the part prints no sign at all (a scan, the Tchaikovsky fixture)', async () => {
		const { score } = await parseText(FIXTURE.replace(/<accidental[^>]*>[^<]*<\/accidental>/g, ''));
		expect(score.vocalLine.some((e) => e.accidentalDisplay !== undefined)).toBe(false);
		const homr = await parseText(SUN3_2);
		expect(homr.score.vocalLine.some((e) => e.accidentalDisplay !== undefined)).toBe(false);
	});
});

describe('MELODY draws what the part prints (step 3, done-when 2)', () => {
	it('draws every printed case of the fixture, glyph by glyph', async () => {
		const { score } = await parseText(FIXTURE);
		const got = drawnBy(draw(score));
		expect(got).toEqual({
			'm0-0-1': ['accidentalFlat'], // required
			'm0-1-4': ['accidentalFlat'], // redundant, as printed
			'm0-1-2': ['accidentalDoubleFlat'], // required
			'm0-3-4': ['accidentalDoubleFlat'], // a redundant double flat, as printed
			'm1-0-1': ['accidentalNatural'], // cautionary printed bare: bare, no parenthesis of either kind
			'm1-1-4': ['accidentalNaturalParens'], // a parenthesized sign, one glyph
			'm1-1-2': ['accidentalSharp'], // natural-sharp: a sharp
			'm2-1-8': ['accidentalNatural'], // `<accidental>natural</accidental>` on an unaltered D; the D beside it draws nothing
			'm2-1-4': ['accidentalSharp'],
			'm2-1-2': ['accidentalSharp'],
			// m2-0-1 (D, no sign): nothing. m2-3-4 (C sharp, print-object="no"): nothing. m3-0-1 (C natural after
			// bar 3's C sharp, no sign): nothing, where the rule alone would draw its courtesy (ruling 3).
		});
	});

	it('draws the rule whole where the part prints nothing', async () => {
		const { score } = await parseText(FIXTURE.replace(/<accidental[^>]*>[^<]*<\/accidental>/g, ''));
		expect(drawnBy(draw(score))).toEqual({
			'm0-0-1': ['accidentalFlat'],
			'm0-1-2': ['accidentalDoubleFlat'],
			'm1-0-1': ['accidentalNaturalParens'], // the rule's courtesy, one glyph
			'm1-1-2': ['accidentalSharp'],
			'm2-1-4': ['accidentalSharp'],
			'm2-1-2': ['accidentalSharp'],
			'm3-0-1': ['accidentalNaturalParens'],
		});
	});
});

describe('the width twin agrees (done-when 5)', () => {
	it("gives a redundant printed flat its sign's width on the left", async () => {
		const { score } = await parseText(FIXTURE);
		const M = inkMetrics(OPTS);
		const carry = newAccidentalCarry(0);
		const turning: Record<string, number> = {};
		columnInk(score.vocalLine[0], undefined, carry, turning, OPTS);
		const ink = columnInk(score.vocalLine[1], undefined, carry, turning, OPTS);
		expect(ink.left).toBeCloseTo(M.headHalfW('quarter') + 1.5 + M.accidentalW(-1), 6);
		expect(M.accidentalW(-1)).toBeGreaterThan(0);
	});
});

describe('a drawing in another key takes the rule whole (step 4, done-when 4)', () => {
	it('draws through engraveInKey exactly what the rule alone draws, at every stop but home', async () => {
		const { score } = await parseText(FIXTURE);
		const { score: bare } = await parseText(FIXTURE.replace(/<accidental[^>]*>[^<]*<\/accidental>/g, ''));
		for (const choice of [{ semitones: 2, fifths: 2 }, { semitones: -3, fifths: -3 }, { semitones: 1, fifths: -5 }]) {
			const moved = engraveInKey(score, choice);
			expect(moved.vocalLine.some((e) => e.accidentalDisplay?.print !== undefined)).toBe(false);
			expect(drawnBy(draw(moved))).toEqual(drawnBy(draw(engraveInKey(bare, choice))));
			expect(doubleAccidentalsDrawn(moved)).toEqual(doubleAccidentalsDrawn(engraveInKey(bare, choice)));
		}
		expect(engraveInKey(score, { semitones: 0, fifths: 0 })).toBe(score); // home draws the print
		expect(transposeScore(score, 3).vocalLine.some((e) => e.accidentalDisplay?.print !== undefined)).toBe(false);
	});

	it("keeps the singer's bracket record through a transposition, on the moved pitch's own sign", async () => {
		const { score } = await parseText(FIXTURE);
		const marked: ParsedScore = { ...score, vocalLine: score.vocalLine.map((e) => (e.id === 'm1-3-4' ? { ...e, accidentalDisplay: { ...e.accidentalDisplay, form: 'parens' as const } } : e)) };
		const up = transposeScore(marked, 1); // A4 to A sharp 4 (or B flat 4)
		expect(up.vocalLine.find((e) => e.id === 'm1-3-4')!.accidentalDisplay).toEqual({ form: 'parens' });
		expect(drawnBy(draw(up))['m1-3-4']).toHaveLength(1);
		expect(drawnBy(draw(up))['m1-3-4'][0]).toMatch(/Parens$/);
	});
});

describe('a scan read draws as it did, but for the one-glyph courtesy (done-when 10)', () => {
	it('sun3-2.musicxml (homr, 0 <accidental>, 122 <alter>): the glyph sequence measured on the cut, a6ae4644', async () => {
		expect((SUN3_2.match(/<accidental/g) ?? []).length).toBe(0);
		expect((SUN3_2.match(/<alter>/g) ?? []).length).toBe(122);
		const { score } = await parseText(SUN3_2);
		const SHORT: Record<string, string> = { accidentalFlat: 'b', accidentalNatural: 'n', accidentalSharp: '#', accidentalNaturalParens: '(n)', accidentalSharpParens: '(#)', accidentalFlatParens: '(b)' };
		const svg = renderAnalyzedStaff(score, analyzeScore(score, { label: 'x' } as never, () => undefined, { generatedAt: '2026-12-07T00:00:00.000Z' }), { font: maestro, fontFamily: 'Finale Maestro', lineGap: 12, staffMidY: 60 });
		const seq = [...svg.matchAll(/<text data-of-event="([^"]+)"[^>]*>([^<])<\/text>/gu)]
			.filter((m) => NAME[m[2].codePointAt(0)!])
			.map((m) => `${m[1]}:${SHORT[NAME[m[2].codePointAt(0)!]] ?? NAME[m[2].codePointAt(0)!]}`)
			.join(' ');
		// On the cut the courtesy at m2-11-16 was three glyphs, `( n )`; every other glyph is the same.
		expect(seq).toBe(SUN3_2_SEQUENCE);
	});
});

const SUN3_2_SEQUENCE =
	'm0-1-4:# m0-5-8:n m0-3-4:b m1-0-1:b m1-1-4:b m1-1-2:b m2-0-1:b m2-11-16:(n) m4-0-1:b m4-3-4:b m4-5-4:n m5-0-1:b m6-0-1:b m6-3-4:b m6-5-4:n m7-0-1:b m8-0-1:b m9-0-1:b m10-1-2:b m11-3-4:b';

/*
 * A7 r2 item 6: the Loupe draws one bar at a time through `renderSystemSlice(m, m)` (`apps/web/src/lib/score/loupe-render.ts`), with the
 * closing state of the bar before it handed in. Sunless no. 1 (`sunless-01-engraved.musicxml`) prints its signs, so bars 3 and 6, the two
 * where the rule drew a courtesy on the base (step 1's table), draw none in the Loupe either. The same bars with the print stripped draw
 * the rule's courtesy, so the test sees the difference.
 */
const SUNLESS = readFileSync(new URL('../../../apps/web/src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml', import.meta.url), 'utf8');
describe("Sunless bars 3 and 6 through the Loupe's slice (A7 r2)", () => {
	const slice = (s: ParsedScore, m: number) => drawnBy(renderSystemSlice(s, analyse(s), OPTS, m, m, { finalBarline: false, courtesy: false }));
	it('draws no courtesy on either bar; with the print stripped, the rule draws one on each', async () => {
		const { score } = await parseText(SUNLESS);
		const { score: bare } = await parseText(SUNLESS.replace(/<accidental[^>]*>[^<]*<\/accidental>/g, ''));
		for (const [m, id, sign] of [[2, 'm2-0-1', 'accidentalNaturalParens'], [5, 'm5-1-4', 'accidentalSharpParens']] as const) {
			const printed = slice(score, m);
			expect(Object.values(printed).flat().filter((n) => n.endsWith('Parens'))).toEqual([]);
			expect(printed[id]).toBeUndefined();
			expect(slice(bare, m)[id]).toEqual([sign]);
		}
	});
});
