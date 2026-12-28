/** Time above the primo, and the longest stretch there (`primo-load.ts`). The sentences are Dann's ruled text, 2026-12-24, letter for letter. */
import { describe, expect, it } from 'vitest';
import type { ParsedScore, Pitch, VocalLineEvent, VoiceProfileSnapshot } from '@ilya/score-parser';
import { buildInsights } from './insights';
import { verdictLine } from './verdict';
import { longestStretch, primoLoad, primoLoadText } from './primo-load';
import { singerBlocks, type Block, type BlockInputs } from './singer-blocks';

const P = (step: Pitch['step'], octave: number): Pitch => ({ step, octave, alter: 0 });
const HIGH = P('B', 3);
const LOW = P('E', 3);
type Cell = 'h' | 'l' | 'r' | 'c' | 'b' | 'f';
/** Four quarters a bar: h above the primo, l below it, r a rest; c, b, f a high note with a caesura, a breath mark, a fermata. A space is skipped. */
function song(cells: string): ParsedScore {
	const list = [...cells.replace(/ /g, '')] as Cell[];
	const vocalLine = list.map((c, i) => ({
		id: `e${i}`,
		type: c === 'r' ? 'rest' : 'note',
		measureIndex: Math.floor(i / 4),
		rhythmicPosition: { fraction: { numerator: i % 4, denominator: 4 } },
		duration: { base: 'quarter', dots: 0, fraction: { numerator: 1, denominator: 4 } },
		...(c === 'r' ? {} : { pitch: c === 'l' ? LOW : HIGH }),
		...(c === 'c' ? { articulations: ['caesura'] } : c === 'b' ? { articulations: ['breath-mark'] } : c === 'f' ? { fermata: {} } : {}),
	})) as unknown as VocalLineEvent[];
	return {
		source: { format: 'mnx', fidelity: 'native', origin: 'mnx-direct', sourceWarnings: [] },
		vocalPart: { partId: 'P1', partName: 'Voice' },
		measures: Array.from({ length: Math.ceil(list.length / 4) }, (_, i) => ({ index: i, number: String(i + 12), timeSignature: { beats: 4, beatType: 4 }, expectedDuration: { numerator: 1, denominator: 1 } })),
		keySignatures: [],
		timeSignatures: [],
		tempoMarkings: [],
		vocalLine,
	} as unknown as ParsedScore;
}
const profile: VoiceProfileSnapshot = { fR1: {}, range: { lowest: P('G', 2), highest: P('F', 4) }, tessitura: { low: P('E', 3), high: P('C', 4) }, passaggio: { primo: P('A', 3), secondo: P('D', 4) } };
const MOSTLY = 'hhhh hhhr hlll lllh'; // 9 high of 15 sung: 60 percent; the longest stretch is bars 12 to 13

function conclusion(sc: ParsedScore, p: VoiceProfileSnapshot, language: 'en' | 'fr', voiceType: string | undefined = 'baritone', all = false) {
	const model = buildInsights({ analysisScore: sc, profile: p, watchList: null });
	const i = { language, model, profile: p, verdict: verdictLine(model, false), noneFlagged: true, held: null, outside: null, keys: null, comments: [], more: [], hiddenBySettings: 0, tagOf: () => '', barOf: () => '1', pitchOf: () => '', phonationHeadline: null, untrustedLine: null, split: null, cycles: null, turns: null, load: primoLoad(sc, model, p, voiceType) } as BlockInputs;
	const blocks = singerBlocks(i, String).map((b) => b.block);
	const c = blocks.find((b) => b.kind === 'conclusion') as Extract<Block, { kind: 'conclusion' }>;
	return all ? { c, blocks } : { c, blocks: [] };
}

describe('the ruled paragraph', () => {
	const load = { share: 0.6, from: '12', to: '19' };
	it('is Dann’s, letter for letter, in both languages', () => {
		expect(primoLoadText(load, 'suits', 'en').replace(/\u00a0/g, ' ')).toBe('This song seems to suit your range. That being said, about 60 percent of your sung time lies at or above your primo passaggio, and you can see the longest stretch without a rest in bars 12 to 19. Staying long in this part of the voice can tire some singers (Saenger 1916, p. 18). It may be useful to plan where you can release and renew your breath along the way.');
		expect(primoLoadText(load, 'suits', 'fr').replace(/\u00a0/g, ' ')).toBe('Cette pièce semble convenir à votre étendue. Cela dit, environ 60 % de votre temps chanté se situe à la hauteur de votre *primo passaggio* ou au-dessus, et le plus long passage sans silence se trouve aux mesures 12 à 19. Rester longtemps dans cette partie de la voix peut fatiguer certaines voix (Saenger 1916, p. 18). Il peut être utile de prévoir où vous pourrez relâcher et renouveler votre souffle en cours de route.');
	});
	it('names one bar as one bar', () => {
		expect(primoLoadText({ ...load, to: '12' }, 'alone', 'en')).toContain('without a rest in bar 12.');
		expect(primoLoadText({ ...load, to: '12' }, 'alone', 'fr')).toContain('se trouve à la mesure 12.');
	});
});

describe('the longest stretch', () => {
	const at = (cells: string, place?: (k: number) => number) => longestStretch(song(cells), 57, place);
	it('ends at a rest and at a note below the primo', () => {
		expect(at('hhrh hhhh hllh')).toEqual({ from: 0, to: 2 });
		expect(at('hhlh hhhr')).toEqual({ from: 0, to: 1 });
	});
	it('ends at a caesura; a breath mark and a fermata do not end it', () => {
		expect(at('hhhc hhhh hrrr')).toEqual({ from: 1, to: 2 });
		expect(at('hhhb hhhf hrrr')).toEqual({ from: 0, to: 2 });
	});
	it('ends at a bar with no note in it, and at a new verse', () => {
		const gap = song('hhhh hhhh hhhh');
		gap.vocalLine = gap.vocalLine.filter((e) => e.measureIndex !== 1);
		expect(longestStretch(gap, 57)).toEqual({ from: 0, to: 0 });
		expect(at('hhhh hhhh hhhh', (k) => (k < 1 ? 1 : 2))).toEqual({ from: 1, to: 2 });
	});
	it('takes the first of equals, and nothing where nothing lies there', () => {
		expect(at('hhhh rrrr hhhh')).toEqual({ from: 0, to: 0 });
		expect(at('llll')).toBeNull();
	});
});

describe('when it speaks', () => {
	const load = (cells: string, voice?: string) => {
		const sc = song(cells);
		return primoLoad(sc, buildInsights({ analysisScore: sc, profile, watchList: null }), profile, voice);
	};
	it('for the tenor, baritone, bass-baritone, and bass, and no other voice', () => {
		for (const v of ['tenor', 'baritone', 'bass-baritone', 'bass']) expect(load(MOSTLY, v)).toEqual({ share: 0.6, from: '12', to: '13' });
		for (const v of ['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'not-sure', undefined]) expect(load(MOSTLY, v)).toBeNull();
	});
	it('above half, not at half', () => {
		expect(load('hhll', 'tenor')).toBeNull();
		expect(load('hhhl', 'tenor')).not.toBeNull();
	});
});

describe('on the page', () => {
	it('opens the conclusion where the range fits, in place of "a good fit" and "nothing is flagged"', () => {
		const { c, blocks } = conclusion(song(MOSTLY), profile, 'en', 'baritone', true);
		expect(c.paragraph).toMatch(/^This song seems to suit your range\. That being said, about 60 percent/);
		expect(c.paragraph).not.toContain('flagged');
		expect(c.load).toBeUndefined();
		const notes = blocks.filter((b) => b.kind === 'endnote');
		expect(notes).toHaveLength(1);
		expect(JSON.stringify(notes)).toContain('fatiguing');
	});
	it('leaves every other verdict as it was and follows it, never saying the range suits', () => {
		const tight = conclusion(song(MOSTLY), { ...profile, tessitura: { low: P('E', 3), high: P('A', 3) } }, 'en').c;
		expect(tight.paragraph).toContain('comfortable working zone');
		expect(tight.load).toMatch(/^About 60 percent of your sung time/);
		const out = conclusion(song(MOSTLY), { ...profile, range: { lowest: P('G', 2), highest: P('A', 3) } }, 'en').c;
		expect(out.paragraph).toContain('60 percent');
		expect(out.load).toMatch(/^You can see the longest stretch without a rest in bars 12 to 13\. Staying long/);
		const { range: _, ...noRange } = profile;
		const unknown = conclusion(song(MOSTLY), noRange as VoiceProfileSnapshot, 'fr').c;
		expect([unknown.offer, unknown.paragraph]).toEqual([true, null]);
		expect(unknown.load).toMatch(/^Environ 60/);
	});
	it('changes nothing where it does not speak', () => {
		expect(conclusion(song(MOSTLY), profile, 'en', 'soprano').c.paragraph).toMatch(/^This key seems like a good fit/);
	});
});
