/**
 * Marks the page drew wrongly, found by the code audit (N.204 units b and c), each from a small score written here.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont } from './smufl-metadata';
import { renderSystemSlice } from './page-layout';
import { transposeScore } from './transposition';
import { feltBeat } from './tempo-seam';
import { shiftVocalOctave } from './vocal-octave';
import { estimateCyrillicWidthPx } from './underlay-widths';
import type { ParsedScore } from './types';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const maestro = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), prepareSmuflFont(readJson('bravura/bravura_metadata.json')));
const OPTS = { font: maestro, fontFamily: 'Finale Maestro', lineGap: 12, staffMidY: 60 };

const pitch = (p: string): string => {
	const [, step, sign, octave] = p.match(/^([A-G])([#b]?)(\d)$/)!;
	return `<pitch><step>${step}</step>${sign ? `<alter>${sign === '#' ? 1 : -1}</alter>` : ''}<octave>${octave}</octave></pitch>`;
};
/** 24 divisions to a quarter. `more` goes in after `<type>`, where `<accidental>` and `<time-modification>` stand. */
const note = (p: string, duration: number, type: string, more = ''): string => `<note>${pitch(p)}<duration>${duration}</duration><type>${type}</type>${more}</note>`;
const grace = (p: string, type = 'eighth', more = ''): string => `<note><grace/>${pitch(p)}<type>${type}</type>${more}</note>`;
const TRIPLET = '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes><normal-type>eighth</normal-type></time-modification>';

async function score(beats: number, unit: number, ...bars: string[]): Promise<ParsedScore> {
	const measures = bars.map((notes, i) => {
		const attributes = i === 0 ? `<attributes><divisions>24</divisions><key><fifths>0</fifths></key><time><beats>${beats}</beats><beat-type>${unit}</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>` : '';
		return `<measure number="${i + 1}">${attributes}${notes}</measure>`;
	});
	const xml = `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${measures.join('')}</part></score-partwise>`;
	return (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never)).score;
}
const draw = (s: ParsedScore, options: Record<string, unknown> = OPTS): string =>
	renderSystemSlice(s, analyzeScore(s, { fR1: {} }, () => undefined, { generatedAt: '2026-12-24T00:00:00.000Z' }), options, 0, s.measures.length - 1, { finalBarline: true });
const count = (svg: string, re: RegExp): number => (svg.match(re) ?? []).length;

describe('a tuplet is a span of time, not a count of notes (unit c, D3)', () => {
	const long = note('G4', 16, 'quarter', TRIPLET) + note('A4', 8, 'eighth', TRIPLET);
	const even = [1, 2, 3].map(() => note('G4', 8, 'eighth', TRIPLET)).join('');
	it('brackets each quarter-and-eighth triplet of a 2/4 bar', async () => {
		expect(count(draw(await score(2, 4, long + long)), /data-tuplet="3"/g)).toBe(2);
	});
	it('does the same where the file names no note value for the tuplet', async () => {
		const bare = (long + long).replaceAll('<normal-type>eighth</normal-type>', '');
		expect(count(draw(await score(2, 4, bare)), /data-tuplet="3"/g)).toBe(2);
	});
	it('still brackets plain eighth triplets one by one, beside each other or beside a mixed one', async () => {
		expect(count(draw(await score(2, 4, even + even)), /data-tuplet="3"/g)).toBe(2);
		expect(count(draw(await score(2, 4, even + long)), /data-tuplet="3"/g)).toBe(2);
	});
	it('keeps a quarter-note triplet whose middle quarter is two eighths as one', async () => {
		const q = TRIPLET.replace('eighth', 'quarter');
		const bar = note('G4', 16, 'quarter', q) + note('A4', 8, 'eighth', q) + note('G4', 8, 'eighth', q) + note('G4', 16, 'quarter', q);
		expect(count(draw(await score(2, 4, bar)), /data-tuplet="3"/g)).toBe(1);
	});
});

describe('a bar of 3/8 beams as one group (unit c, D7)', () => {
	const eighths = (n: number): string => Array.from({ length: n }, () => note('G4', 12, 'eighth')).join('');
	it.each([[3, 8, 3, 1], [6, 8, 6, 2], [2, 4, 4, 2], [3, 4, 6, 3]])('%i/%i', async (beats, unit, notes, beams) => {
		expect(count(draw(await score(beats, unit, eighths(notes))), /data-beam/g)).toBe(beams);
	});
});

describe('a grace note draws the sign the score prints (unit c, D9)', () => {
	const char = (alter: number): string => maestro.parens!(alter)!.char;
	const graceOf = (svg: string): string => svg.match(/<g data-grace="[\s\S]*?data-grace-slur/)![0];
	const natural = maestro.glyph('accidentalNatural').char;
	it('keeps the parentheses of a printed courtesy', async () => {
		const s = await score(4, 4, note('F#4', 96, 'whole', '<accidental>sharp</accidental>'), grace('F4', 'eighth', '<accidental parentheses="yes">natural</accidental>') + note('G4', 96, 'whole'));
		expect(s.graceNotes![0].print).toEqual({ alter: 0, parens: true });
		const drawn = graceOf(draw(s));
		expect(drawn).toContain(char(0));
		expect(drawn).not.toContain(natural);
	});
	it('adds no courtesy of its own where the part prints its signs, and one in parentheses where it prints none', async () => {
		const bars = (sharp: string): string[] => [note('F#4', 96, 'whole', sharp), grace('F4') + note('G4', 96, 'whole')];
		const printed = graceOf(draw(await score(4, 4, ...bars('<accidental>sharp</accidental>'))));
		expect(printed).not.toContain(natural);
		expect(printed).not.toContain(char(0));
		expect(graceOf(draw(await score(4, 4, ...bars(''))))).toContain(char(0));
	});
	it('counts a sign printed only on a grace note as the part printing signs', async () => {
		const s = await score(4, 4, grace('F#4', 'eighth', '<accidental>sharp</accidental>') + note('G4', 96, 'whole'));
		expect(s.vocalLine[0].accidentalDisplay?.print).toBe('none');
	});
	it('takes the rule whole in another key, as every note does', async () => {
		const s = await score(4, 4, grace('F#4', 'eighth', '<accidental parentheses="yes">sharp</accidental>') + note('G4', 96, 'whole'));
		expect(transposeScore(s, 2).graceNotes![0].print).toBeUndefined();
	});
});

describe('a lone grace note carries its own number of flags (unit c, D10)', () => {
	it.each([['eighth', 'flag8thUp'], ['16th', 'flag16thUp'], ['32nd', 'flag32ndUp']] as const)('%s', async (type, glyph) => {
		expect(draw(await score(4, 4, grace('A4', type) + note('G4', 96, 'whole')))).toContain(maestro.glyph(glyph).char);
	});
});

describe('grace notes move with the line when it is read in another octave (unit b, D2)', () => {
	it('an octave down', async () => {
		const down = shiftVocalOctave(await score(4, 4, grace('A4') + note('G4', 96, 'whole')), -1);
		expect([down.graceNotes![0].pitch.octave, down.vocalLine[0].pitch!.octave]).toEqual([3, 3]);
	});
});

describe('the felt beat names its own note (unit b, D4)', () => {
	it.each([[2, 2, '\u{1D15E}'], [2, 1, '\u{1D15D}'], [4, 4, '♩']])('%i/%i', (beats, beatType, glyph) => {
		expect(feltBeat({ beats, beatType } as never).glyph).toBe(glyph);
	});
});

describe('a syllable with punctuation or an old letter takes its own width (unit c, D8)', () => {
	it.each(['нет!', 'нет?', 'нет;', 'нет:'])('%s is wider than «нет» by less than a letter', (text) => {
		expect(estimateCyrillicWidthPx(text) - estimateCyrillicWidthPx('нет')).toBeLessThan(estimateCyrillicWidthPx('н'));
	});
	it.each(['нѣтъ', 'міръ', 'миѳъ', 'мiръ'])('%s is no wider than the same word in modern letters and a ъ', (text) => {
		expect(estimateCyrillicWidthPx(text)).toBeLessThan(estimateCyrillicWidthPx('шшшш'));
		for (const letter of text) expect(estimateCyrillicWidthPx(letter)).toBeLessThan(estimateCyrillicWidthPx('ш'));
	});
});

describe('a tie over a line break (unit c, D1)', () => {
	const tied = (p: string, type: 'start' | 'stop'): string =>
		`<note>${pitch(p)}<duration>96</duration><tie type="${type}"/><type>whole</type><notations><tied type="${type}"/></notations></note>`;
	const system = (s: ParsedScore, bar: number, options: Record<string, unknown> = OPTS, extra: Record<string, unknown> = {}): string =>
		renderSystemSlice(s, analyzeScore(s, { fR1: {} }, () => undefined, { generatedAt: '2026-12-24T00:00:00.000Z' }), options, bar, bar, { finalBarline: false, ...extra });
	const ends = (svg: string): { x1: number; y1: number; bow: number; x2: number } => {
		const m = svg.match(/<path d="M([\d.-]+) ([\d.-]+) Q ([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+)[^"]*"[^>]*data-tie-half/)!;
		return { x1: Number(m[1]), y1: Number(m[2]), bow: Math.sign(Number(m[4]) - Number(m[2])), x2: Number(m[5]) };
	};
	it('draws one half on each system, bowing the same way, the first short of the barline', async () => {
		const s = await score(4, 4, tied('G4', 'start'), tied('G4', 'stop'));
		const [left, right] = [system(s, 0), system(s, 1)];
		expect(count(left, /data-tie-half="out"/g)).toBe(1);
		expect(count(right, /data-tie-half="in"/g)).toBe(1);
		expect(ends(left).bow).toBe(ends(right).bow);
		expect(ends(left).x2).toBeLessThan(Number(left.match(/viewBox="0 [\d.-]+ ([\d.]+)/)![1]));
		expect(ends(right).x2).toBeGreaterThan(ends(right).x1);
	});
	it('stops the arriving half short of an accidental on the note it reaches', async () => {
		const plain = ends(system(await score(4, 4, tied('G4', 'start'), tied('G4', 'stop')), 1));
		const sharp = ends(system(await score(4, 4, tied('G#4', 'start'), tied('G#4', 'stop')), 1));
		expect(sharp.x2).toBeLessThan(plain.x2);
		expect(sharp.x2).toBeGreaterThan(sharp.x1);
	});
	it('draws the whole tie and no halves where both notes are on one system', async () => {
		const svg = draw(await score(4, 4, tied('G4', 'start'), tied('G4', 'stop')));
		expect([count(svg, /data-tie="/g), count(svg, /data-tie-half/g)]).toEqual([1, 0]);
	});
	it('draws nothing for a tie marked between two pitches, and nothing arriving in the Loupe', async () => {
		expect(system(await score(4, 4, tied('G4', 'start'), tied('A4', 'stop')), 1)).not.toContain('data-tie-half');
		expect(system(await score(4, 4, tied('G4', 'start'), tied('G4', 'stop')), 1, { ...OPTS, runOnTieSp: 3 }, { courtesy: false })).not.toContain('data-tie-half');
	});
	it('gives an arriving slur that ends on the first note a length', async () => {
		const slurred = (p: string, type: 'start' | 'stop'): string => `<note>${pitch(p)}<duration>96</duration><type>whole</type><notations><slur number="1" type="${type}"/></notations></note>`;
		const m = system(await score(4, 4, slurred('G4', 'start'), slurred('A4', 'stop')), 1).match(/<path d="M([\d.-]+) [^"C]*C [\d.-]+ [\d.-]+ [\d.-]+ [\d.-]+ ([\d.-]+) [^"]*"[^>]*data-slur-half="in"/)!;
		expect(Number(m[2]) - Number(m[1])).toBeGreaterThan(OPTS.lineGap);
	});
});

describe('a tie keeps its shape at every stave size (unit c, D12)', () => {
	const tied = (p: string, type: string): string => `<note>${pitch(p)}<duration>48</duration><tie type="${type}"/><type>half</type><notations><tied type="${type}"/></notations></note>`;
	const shape = (svg: string, gap: number): { rise: number; bend: number } => {
		const m = svg.match(/<path d="M[\d.-]+ ([\d.-]+) Q [\d.-]+ ([\d.-]+) [^"]*"[^>]*data-tie="/)!;
		const head = Number(svg.match(/data-event-id="[^"]*"[\s\S]*?<text x="[\d.-]+" y="([\d.-]+)"/)![1]);
		return { rise: (Number(m[1]) - head) / gap, bend: (Number(m[2]) - Number(m[1])) / gap };
	};
	it('scales with the stave', async () => {
		const s = await score(4, 4, tied('A4', 'start') + tied('A4', 'stop'));
		const [small, large] = [5.5, 11].map((lineGap) => shape(draw(s, { ...OPTS, lineGap }), lineGap));
		expect(large.rise).toBeCloseTo(small.rise, 1);
		expect(large.bend).toBeCloseTo(small.bend, 1);
	});
	it('clears the stave line above as it clears the one below', async () => {
		const bend = async (p: string): Promise<number> => Math.abs(shape(draw(await score(4, 4, tied(p, 'start') + tied(p, 'stop')), { ...OPTS, lineGap: 5.5 }), 5.5).bend);
		// G4 and D5 stand on lines, two each side of the middle: their ties bow opposite ways and meet a line at the same depth.
		expect(await bend('D5')).toBeCloseTo(await bend('G4'), 1);
	});
});

describe('the words clear a low grace note after the last note (unit c, D11)', () => {
	it('moves the IPA line down', async () => {
		const bar = (after: string): string => note('G4', 96, 'whole', '<lyric><syllabic>single</syllabic><text>да</text></lyric>') + after;
		const lyricY = async (after: string): Promise<number> => Number(draw(await score(4, 4, bar(after))).match(/<text x="[\d.-]+" y="([\d.-]+)"[^>]*>да<\/text>/)![1]);
		expect(await lyricY(grace('C3'))).toBeGreaterThan(await lyricY(''));
	});
});

describe('two voices that start together keep two ids (unit b, D5)', () => {
	it('gives the second voice its own, and leaves the first voice\'s as it was', async () => {
		const s = await score(4, 4, note('G4', 96, 'whole') + '<backup><duration>96</duration></backup>' + note('E4', 48, 'half') + note('E4', 48, 'half'));
		expect(s.vocalLine.map((e) => e.id)).toEqual(['m0-0-1', 'm0-0-1~v2', 'm0-1-2']);
	});
});
