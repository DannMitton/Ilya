/**
 * Lane 118: two marks on one note, the order and the spacing
 * (`docs/sessions/brief-code-mark-order_r3_2026-12-07.md`, done-when 1, 2, 4, 5).
 *
 * The fixture is `fixtures/mark-order.musicxml`: a head on every step from C4
 * (two ledger steps below the stave) to A5 (two above), each bar carrying five
 * notes: staccato and accent, staccato and tenuto, tenuto and accent, a printed
 * detached-legato, and a lone accent. Where a note has two marks the file writes
 * the far one first, so the drawn order is never the file's. Each staff is drawn
 * twice, every stem forced up and then every stem forced down.
 *
 * The font is Finale Maestro, the default; every "does not cross" claim is for
 * Maestro (brief, Definitions).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont, type PreparedSmuflFont, type RequiredGlyphName } from './smufl-metadata';
import { renderAnalyzedStaff, type StaffRenderOptions } from './staff-renderer';
import { besideOrder, drawMarkings } from './markings';
import type { ParsedScore, VocalLineEvent } from './types';
import type { AnalyzedEvent, AnalyzedScore } from './analysis-types';

// ── Reading the marks back out of a drawn staff ─────────────────────────────
//
// Every figure is in stave spaces, y UP from the middle line, so the top
// stave-line is at 2 and the bottom at -2. The stem is forced by the analysis's
// timbre (`stemUpFor`, `staff-renderer.ts`: close is stem up, open stem down).

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const bravura: PreparedSmuflFont = prepareSmuflFont(readJson('bravura/bravura_metadata.json'));
const maestro: PreparedSmuflFont = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), bravura);

const LINE_GAP = 12;
const MID = 60;
const OPTS: StaffRenderOptions = { font: maestro, fontFamily: 'Finale Maestro', lineGap: LINE_GAP, staffMidY: MID };

const FIXTURE = readFileSync(new URL('./fixtures/mark-order.musicxml', import.meta.url), 'utf8');

async function parseText(xml: string): Promise<ParsedScore> {
	const r = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never);
	return r.score;
}

const analyse = (parsed: ParsedScore): AnalyzedScore =>
	analyzeScore(parsed, { fR1: {} }, () => undefined, { generatedAt: '2026-12-08T00:00:00.000Z' });

/**
 * The analysis with every note's stem forced one way. The fixture's analysis
 * holds no events (no voice profile), so each note gets a minimal one whose
 * only job is its timbre; the turning pitch is the note's own, so nothing turns.
 */
function withStems(parsed: ParsedScore, analyzed: AnalyzedScore, up: boolean): AnalyzedScore {
	const events: AnalyzedScore['events'] = {};
	for (const ev of parsed.vocalLine) {
		if (ev.type !== 'note' || !ev.pitch) continue;
		events[ev.id] = {
			eventId: ev.id,
			timbre: up ? 'close' : 'open',
			turningPitch: ev.pitch,
			crossing: false,
			aboveFirstResonance: false,
			phonationBreak: false,
		} as unknown as AnalyzedEvent;
	}
	return { ...analyzed, events };
}

/** One mark as drawn: its kind, its glyph, its ink in stave spaces up from the middle line, and its centre x in px. */
interface DrawnMark {
	kind: string;
	glyph: RequiredGlyphName;
	bottom: number;
	top: number;
	cx: number;
}

const ARTIC: readonly RequiredGlyphName[] = [
	'articAccentAbove', 'articAccentBelow', 'articMarcatoAbove', 'articMarcatoBelow', 'articStaccatoAbove', 'articStaccatoBelow',
	'articTenutoAbove', 'articTenutoBelow', 'articTenutoStaccatoAbove', 'articTenutoStaccatoBelow', 'articStaccatissimoAbove',
	'articStaccatissimoBelow', 'articStressAbove', 'articStressBelow', 'articUnstressAbove', 'articUnstressBelow',
];

/** Every articulation mark in a drawn staff (fermatas and breath marks left out). */
function drawnMarks(svg: string, font: PreparedSmuflFont = maestro): DrawnMark[] {
	const byChar = new Map<string, RequiredGlyphName>();
	for (const n of ARTIC) byChar.set(font.glyph(n).char, n);
	const out: DrawnMark[] = [];
	for (const m of svg.matchAll(/<text data-marking="([^"]*)" x="([^"]*)" y="([^"]*)"[^>]*>([^<]*)<\/text>/g)) {
		const glyph = byChar.get(m[4]);
		if (!glyph) continue;
		const g = font.glyph(glyph);
		const baseline = Number(m[3]);
		const bottomPx = baseline - LINE_GAP * g.bBoxSW[1];
		const topPx = bottomPx - LINE_GAP * (g.bBoxNE[1] - g.bBoxSW[1]);
		out.push({
			kind: m[1],
			glyph,
			bottom: (MID - bottomPx) / LINE_GAP,
			top: (MID - topPx) / LINE_GAP,
			cx: Number(m[2]) + LINE_GAP * (g.bBoxSW[0] + g.bBoxNE[0]) / 2,
		});
	}
	return out;
}

/**
 * The marks grouped by note, in the score's order, each group nearest the
 * notehead first. Groups are found by centre x (every mark is centred on its
 * head), so this holds only where every note carries at least one mark, as on
 * the fixture.
 */
function marksByNote(svg: string, font: PreparedSmuflFont = maestro): DrawnMark[][] {
	const all = drawnMarks(svg, font).sort((a, b) => a.cx - b.cx);
	const groups: DrawnMark[][] = [];
	for (const m of all) {
		const last = groups[groups.length - 1];
		if (last && Math.abs(last[0].cx - m.cx) < 2) last.push(m);
		else groups.push([m]);
	}
	return groups.map((g) => {
		// Marks above the head (or above the stave) are ordered upward; marks below the head, downward.
		const below = g.every((m) => m.glyph.endsWith('Below'));
		return g.sort((a, b) => (below ? b.top - a.top : a.bottom - b.bottom));
	});
}

/** The y of a treble-clef pitch in stave spaces up from the middle line (B4). */
function pitchSp(step: string, octave: number): number {
	const idx = 'CDEFGAB'.indexOf(step) + 7 * octave;
	const b4 = 'CDEFGAB'.indexOf('B') + 7 * 4;
	return (idx - b4) / 2;
}

/** Where the stave-lines' ink is: each line's centre plus or minus half its thickness. */
function lineInk(font: PreparedSmuflFont = maestro): Array<[number, number]> {
	const h = font.engravingDefaults.staffLineThickness / 2;
	return [-2, -1, 0, 1, 2].map((l) => [l - h, l + h]);
}

/** How far a mark's ink overlaps the worst stave-line's ink, in stave spaces; 0 or less is no overlap. */
function lineOverlap(m: { bottom: number; top: number }, font: PreparedSmuflFont = maestro): number {
	let worst = -Infinity;
	for (const [lo, hi] of lineInk(font)) worst = Math.max(worst, Math.min(m.top, hi) - Math.max(m.bottom, lo));
	return worst;
}

/** On the stave: the ink overlaps the band from the bottom line's ink to the top line's ink. */
function onStave(m: { bottom: number; top: number }, font: PreparedSmuflFont = maestro): boolean {
	const h = font.engravingDefaults.staffLineThickness / 2;
	return m.top > -2 - h && m.bottom < 2 + h;
}

// ── The tests ───────────────────────────────────────────────────────────────

const PITCHES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'];
const COMBOS = ['staccato and accent', 'staccato and tenuto', 'tenuto and accent', 'detached-legato', 'lone accent'] as const;
/** The glyph kinds nearest the head first, per combination (Above or Below dropped). */
const ORDER: Record<(typeof COMBOS)[number], string[]> = {
	'staccato and accent': ['Staccato', 'Accent'],
	'staccato and tenuto': ['Staccato', 'Tenuto'],
	'tenuto and accent': ['Tenuto', 'Accent'],
	'detached-legato': ['Staccato', 'Tenuto'],
	'lone accent': ['Accent'],
};
/** SOURCED to Finale Maestro's combined glyphs (`markings.ts`, `pairGapSp`). */
const GAP: Record<string, number> = { 'Staccato>Accent': 0.124, 'Staccato>Tenuto': 0.312, 'Tenuto>Accent': 0.208 };
/** The four kinds that centre in a space on the stave (brief step 2). */
const CENTRED = new Set(['Staccato', 'Staccatissimo', 'Tenuto', 'Accent']);
/** Crossing tolerance, Maestro (brief, Definitions). */
const CROSS_TOL = 0.02;

const shape = (m: DrawnMark): string => m.glyph.replace(/^artic/, '').replace(/(Above|Below)$/, '');

interface Case {
	up: boolean;
	pitch: string;
	combo: (typeof COMBOS)[number];
	marks: DrawnMark[];
}

async function cases(xml = FIXTURE): Promise<{ svg: Record<'up' | 'down', string>; all: Case[] }> {
	const score = await parseText(xml);
	const analyzed = analyse(score);
	const svg = { up: '', down: '' };
	const all: Case[] = [];
	for (const up of [true, false]) {
		const s = renderAnalyzedStaff(score, withStems(score, analyzed, up), OPTS);
		svg[up ? 'up' : 'down'] = s;
		const groups = marksByNote(s);
		expect(groups).toHaveLength(PITCHES.length * COMBOS.length);
		groups.forEach((marks, i) => all.push({ up, pitch: PITCHES[Math.floor(i / COMBOS.length)], combo: COMBOS[i % COMBOS.length], marks }));
	}
	return { svg, all };
}

describe('lane 118: the order of two marks beside one head', () => {
	it('lays the smallest sign nearest the head, at every position, stem up and stem down', async () => {
		const { all } = await cases();
		for (const c of all) expect(c.marks.map(shape), `${c.up ? 'up' : 'down'} ${c.pitch} ${c.combo}`).toEqual(ORDER[c.combo]);
	});

	it('draws the same staff whichever order the file writes the marks in', async () => {
		const reversed = FIXTURE.replace(/<articulations>((?:<[a-z-]+\/>)+)<\/articulations>/g, (_m, inner: string) => {
			const kids = inner.match(/<[a-z-]+\/>/g)!;
			return `<articulations>${[...kids].reverse().join('')}</articulations>`;
		});
		expect(reversed).not.toBe(FIXTURE);
		const a = await cases();
		const b = await cases(reversed);
		expect(b.svg.up).toBe(a.svg.up);
		expect(b.svg.down).toBe(a.svg.down);
	});

	it('the sort is by kind alone and stable within a rank', () => {
		const tags = (xs: Parameters<typeof besideOrder>[0]): string[] => besideOrder(xs).map((b) => `${b.art}/${b.tag}`);
		expect(tags(['strong-accent', 'accent', 'stress', 'tenuto', 'staccato'])).toEqual(['staccato/staccato', 'tenuto/tenuto', 'stress/stress', 'accent/accent', 'strong-accent/strong-accent']);
		expect(tags(['staccatissimo', 'staccato'])).toEqual(['staccatissimo/staccatissimo', 'staccato/staccato']);
		expect(tags(['unstress', 'stress'])).toEqual(['unstress/unstress', 'stress/stress']);
	});
});

describe('lane 118: on the stave, every mark centres in a space of its own', () => {
	it('no staccato, tenuto, or accent on the stave crosses a stave-line (Maestro, 0.02 sp tolerance)', async () => {
		const { all } = await cases();
		for (const c of all)
			for (const m of c.marks)
				if (CENTRED.has(shape(m)) && onStave(m)) expect(lineOverlap(m), `${c.up ? 'up' : 'down'} ${c.pitch} ${c.combo} ${m.glyph}`).toBeLessThanOrEqual(CROSS_TOL);
	});

	it('each of those marks on the stave is centred in a space', async () => {
		const { all } = await cases();
		for (const c of all)
			for (const m of c.marks) {
				if (!CENTRED.has(shape(m)) || !onStave(m)) continue;
				const centre = (m.top + m.bottom) / 2;
				expect(Math.abs(centre - Math.floor(centre) - 0.5), `${c.up ? 'up' : 'down'} ${c.pitch} ${c.combo} ${m.glyph}`).toBeLessThan(0.01);
			}
	});

	it('never puts two marks in one space, and no two marks of a note touch', async () => {
		const { all } = await cases();
		for (const c of all) {
			const spaces = c.marks.filter((m) => onStave(m)).map((m) => Math.floor((m.top + m.bottom) / 2));
			expect(new Set(spaces).size, `${c.up ? 'up' : 'down'} ${c.pitch} ${c.combo}`).toBe(spaces.length);
			for (let i = 1; i < c.marks.length; i++) {
				const [a, b] = [c.marks[i - 1], c.marks[i]];
				expect(Math.min(a.top, b.top) - Math.max(a.bottom, b.bottom)).toBeLessThan(0);
			}
		}
	});
});

describe('lane 118: off the stave, each pair stands at Finale’s gap', () => {
	it('every pair wholly off the stave stands at its table gap, within 0.01 sp', async () => {
		const { all } = await cases();
		let seen = 0;
		for (const c of all) {
			for (let i = 1; i < c.marks.length; i++) {
				const [near, far] = [c.marks[i - 1], c.marks[i]];
				if (onStave(near) || onStave(far)) continue;
				const above = near.glyph.endsWith('Above');
				const gap = above ? far.bottom - near.top : near.bottom - far.top;
				expect(gap, `${c.up ? 'up' : 'down'} ${c.pitch} ${c.combo}`).toBeCloseTo(GAP[`${shape(near)}>${shape(far)}`], 2);
				seen++;
			}
		}
		expect(seen).toBeGreaterThan(40);
	});

	it('a lone mark off the stave keeps today’s place: an accent stands 0.3 sp clear of its head', async () => {
		const { all } = await cases();
		const head = maestro.glyph('noteheadBlack');
		// stem down, E5 to A5: the accent is off the stave, on the head's side away from the stem
		for (const c of all.filter((x) => !x.up && x.combo === 'lone accent' && ['E5', 'F5', 'G5', 'A5'].includes(x.pitch))) {
			const p = pitchSp(c.pitch[0], Number(c.pitch[1]));
			expect(c.marks[0].bottom).toBeCloseTo(p + head.bBoxNE[1] + 0.3, 2);
		}
	});
});

describe('lane 118: stem up, nothing hangs below the stave', () => {
	it('no mark of a stem-up note stands below the bottom line’s ink', async () => {
		const { all } = await cases();
		const lowest = -2 - maestro.engravingDefaults.staffLineThickness / 2;
		for (const c of all.filter((x) => x.up)) for (const m of c.marks) expect(m.bottom, `${c.pitch} ${c.combo}`).toBeGreaterThanOrEqual(lowest - 0.01);
	});
});

describe('lane 118: the printed detached-legato', () => {
	it('draws two glyphs, a dot and a line, each tagged detached-legato, each centred in a space where on the stave', async () => {
		const { all } = await cases();
		for (const c of all.filter((x) => x.combo === 'detached-legato')) {
			expect(c.marks.map((m) => m.kind)).toEqual(['detached-legato', 'detached-legato']);
			expect(c.marks.map(shape)).toEqual(['Staccato', 'Tenuto']);
			for (const m of c.marks.filter((m) => onStave(m))) {
				const centre = (m.top + m.bottom) / 2;
				expect(Math.abs(centre - Math.floor(centre) - 0.5)).toBeLessThan(0.01);
			}
		}
	});

	it('beside a plain staccato or tenuto, the shared part is drawn once and keeps the plain kind', async () => {
		const xml = (arts: string): string =>
			FIXTURE.replace(/<measure number="2">[\s\S]*$/, '</part></score-partwise>').replace(
				/(<measure number="1">[\s\S]*?)<note>[\s\S]*<\/note>/,
				`$1<note><pitch><step>C</step><octave>5</octave></pitch><duration>5</duration><type>whole</type><notations><articulations>${arts}</articulations></notations></note>`,
			);
		const kinds = async (arts: string): Promise<string[]> => {
			const score = await parseText(xml(arts));
			const svg = renderAnalyzedStaff(score, withStems(score, analyse(score), false), OPTS);
			return drawnMarks(svg).sort((a, b) => a.bottom - b.bottom).map((m) => `${m.kind}:${shape(m)}`);
		};
		expect(await kinds('<detached-legato/>')).toEqual(['detached-legato:Staccato', 'detached-legato:Tenuto']);
		expect(await kinds('<detached-legato/><staccato/>')).toEqual(['staccato:Staccato', 'detached-legato:Tenuto']);
		expect(await kinds('<tenuto/><detached-legato/>')).toEqual(['detached-legato:Staccato', 'tenuto:Tenuto']);
		expect(await kinds('<staccato/><detached-legato/><tenuto/>')).toEqual(['staccato:Staccato', 'tenuto:Tenuto']);
	});
});

describe('lane 118: the slur reads every mark drawn', () => {
	it('out.top and out.bottom bound every mark of each note, after the sort and the expansion', async () => {
		const score: ParsedScore = await parseText(FIXTURE);
		for (const up of [true, false]) {
			const placed = score.vocalLine.map((ev, i) => ({ ev, x: 40 + 30 * i }));
			const yOf = (ev: VocalLineEvent): number => MID - LINE_GAP * pitchSp(ev.pitch!.step, ev.pitch!.octave);
			const head = maestro.glyph('noteheadBlack');
			const out = drawMarkings({
				parsed: score,
				font: maestro,
				fontFamily: 'Finale Maestro',
				glyphSize: 4 * LINE_GAP,
				lineGap: LINE_GAP,
				staffMidY: MID,
				placed,
				yFor: (p) => MID - LINE_GAP * pitchSp(p.step, p.octave),
				headOf: (_ev, y) => ({ top: y - LINE_GAP * head.bBoxNE[1], bottom: y - LINE_GAP * head.bBoxSW[1], halfW: 7 }),
				stemOf: (ev) => ({ up, tipY: yOf(ev) + (up ? -3.5 : 3.5) * LINE_GAP }),
			});
			const marks = drawnMarks(out.parts.join(''));
			for (const { ev, x } of placed) {
				const own = marks.filter((m) => Math.abs(m.cx - x) < 1);
				expect(own.length).toBeGreaterThan(0);
				const topPx = Math.min(...own.map((m) => MID - LINE_GAP * m.top));
				const bottomPx = Math.max(...own.map((m) => MID - LINE_GAP * m.bottom));
				expect(out.top.get(ev.id)).toBeCloseTo(topPx, 1);
				expect(out.bottom.get(ev.id)).toBeCloseTo(bottomPx, 1);
			}
		}
	});
});
