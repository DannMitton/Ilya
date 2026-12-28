/**
 * QUEUE row 66: what the round 2 page says, block by block. The model is built
 * from the test's own notes (as `insights.test.ts` builds it); the comments are
 * stand-ins holding only what the builder reads.
 */
import { describe, expect, it } from 'vitest';
import type { Measure, ParsedScore, Pitch, VocalLineEvent, VoiceProfileSnapshot } from '@ilya/score-parser';
import { stringKeys, t } from '$lib/i18n';
import { buildInsights } from './insights';
import { verdictLine } from './verdict';
import { joinList } from '$lib/phrasing';
import { singerBlocks, type BlockInputs, type Block } from './singer-blocks';
import type { KeyWords } from './key-lines';
import type { RenderedComment } from './comment-text';
import { scoreWith } from '../score/empty-score.support';

const P = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter });
const QUARTER = { base: 'quarter' as const, dots: 0, fraction: { numerator: 1, denominator: 4 } };

function score(pitches: Pitch[]): ParsedScore {
	const vocalLine: VocalLineEvent[] = pitches.map((p, i) => ({
		id: `n${i}`,
		type: 'note',
		measureIndex: Math.floor(i / 4),
		rhythmicPosition: { fraction: { numerator: i % 4, denominator: 4 } },
		duration: QUARTER,
		pitch: p,
	}));
	return scoreWith({
		measures: Array.from({ length: Math.ceil(pitches.length / 4) }, (_, i) => ({ index: i, number: String(i + 1), timeSignature: { beats: 4, beatType: 4 }, expectedDuration: { numerator: 1, denominator: 1 } })) as Measure[],
		vocalLine,
	});
}

const profile: VoiceProfileSnapshot = {
	fR1: { a: 650, u: 300 },
	range: { lowest: P('G', 2), highest: P('F', 4) },
	tessitura: { low: P('C', 3), high: P('A', 3) },
	passaggio: { primo: P('A', 3), secondo: P('D', 4) },
};

const comment = (id: string, approach: boolean, extras = false): RenderedComment =>
	({
		comment: { eventId: id, measureIndex: 0, vowel: 'u', ...(approach ? { resonance: { side: 'under', fR1Hz: 300, cents: -50 } } : {}) },
		frame: [{ text: 'This [u] is sustained.' }],
		consequence: [],
		visible: approach ? [{ id: 's1', runs: [{ text: 'Try this.' }] }] : [],
		hidden: extras ? [{ id: 's2', runs: [{ text: 'Or this.' }] }] : [],
		otherApproaches: extras ? [{ text: 'There is another way in.' }] : [],
		rows: extras ? ['RMR-057'] : [],
		printedRows: [],
		namedFR1: false,
	}) as unknown as RenderedComment;

function inputs(sc: ParsedScore, over: Partial<BlockInputs> = {}): BlockInputs {
	const model = buildInsights({ analysisScore: sc, profile, watchList: null });
	return {
		language: 'en',
		model,
		profile,
		verdict: verdictLine(model, false),
		noneFlagged: true,
		held: null,
		outside: null,
		keys: null,
		comments: [],
		more: [],
		hiddenBySettings: 0,
		tagOf: (r) => `m. 1 · ${r.comment.eventId}`,
		barOf: () => '1',
		pitchOf: () => 'E4',
		phonationHeadline: null,
		untrustedLine: null,
		split: null,
		cycles: null,
		turns: null,
		...over,
	};
}

const fitting = score([P('E', 3), P('F', 3), P('G', 3), P('E', 3)]);
const kinds = (bs: { block: Block }[]) => bs.map((b) => b.block.kind);

describe('the song whose notes fit and whose line lies high (Dann, 2026-12-26)', () => {
	const conclusionOf = (out: { block: Block }[]) => out.map((b) => b.block).find((b): b is Extract<Block, { kind: 'conclusion' }> => b.kind === 'conclusion')!.paragraph;
	// The typed zone ends at A3; the range ends at F4.
	const high = score([P('A', 3), P('B', 3), P('B', 3), P('B', 3)]);
	const base = t('insights.verdict.outsideTessitura', 'en');

	it('prints the share and Faure in place of the verdict on the zone, in both languages, and lists his book', () => {
		const en = singerBlocks(inputs(high, { noneFlagged: false }), String);
		expect(conclusionOf(en)).toBe(t('insights.verdict.highLine', 'en').replace('{share}', '75%'));
		expect(conclusionOf(singerBlocks(inputs(high, { noneFlagged: false, language: 'fr' }), String))).toBe(t('insights.verdict.highLine', 'fr').replace('{share}', '75\u00a0%'));
		const notes = en.map((b) => b.block).filter((b): b is Extract<Block, { kind: 'endnote' }> => b.kind === 'endnote');
		expect(notes.map((n) => n.reference.map((r) => r.text).join(''))).toEqual([expect.stringContaining('La voix et le chant')]);
		expect(notes[0].sharedTopic).toBe(t('insights.event.readingTopic.song', 'en'));
	});
	it('keeps the verdict on the zone where the song lies low', () => {
		const low = singerBlocks(inputs(score([P('B', 2), P('B', 2), P('B', 2), P('C', 3)]), { noneFlagged: false }), String);
		expect(conclusionOf(low)).toBe(base);
		expect(kinds(low)).not.toContain('endnote');
	});
	it('leaves a song past the range, and one that fits, to their own verdicts', () => {
		for (const sc of [score([P('A', 4), P('A', 4), P('A', 4), P('A', 4)]), fitting]) expect(conclusionOf(singerBlocks(inputs(sc), String))).not.toContain('Faure');
	});
});

describe('the round 2 page, block by block', () => {
	it('runs the frame, the conclusion, the moments, the totals, then the sources', () => {
		const out = singerBlocks(inputs(fitting, { comments: [comment('a', true, true)] }), String);
		const runs = out.map((b) => b.group).filter((g, k, all) => k === 0 || g !== all[k - 1] || g === 'free');
		expect(runs).toEqual(['free', 'free', 'moments', 'totals', 'sources']);
		expect(kinds(out).slice(0, 3)).toEqual(['frame', 'conclusion', 'comment']);
		expect((out[0].block as Extract<Block, { kind: 'frame' }>).text).toBe(t('insights.r2.frame', 'en'));
	});

	it('ends the moments by asking for the passaggi while either is blank, after "more", or alone under the heading; and never once both are typed', () => {
		const { passaggio: _both, ...blank } = profile;
		const moments = (over: Partial<BlockInputs>) => singerBlocks(inputs(fitting, over), String).filter((b) => b.group === 'moments').map((b) => b.block);
		for (const language of ['en', 'fr'] as const) {
			const text = t('insights.r2.needPassaggi', language);
			const full = moments({ language, profile: blank, comments: [comment('a', true)], more: [comment('b', true)] });
			expect(full.map((b) => b.kind)).toEqual(['comment', 'more', 'ask']);
			expect(full[2]).toEqual({ kind: 'ask', text });
			expect(moments({ language, profile: blank })).toEqual([{ kind: 'ask', heading: t('insights.r2.moments', language), text }]);
			expect(moments({ language })).toEqual([]);
		}
	});

	it('puts teacher line A on a comment that suggests an approach, and on no comment that only describes', () => {
		const out = singerBlocks(inputs(fitting, { comments: [comment('a', true), comment('b', false)] }), String);
		const cs = out.map((b) => b.block).filter((b): b is Extract<Block, { kind: 'comment' }> => b.kind === 'comment');
		expect(cs.map((c) => c.teacher)).toEqual([t('insights.r2.teacherA', 'en'), undefined]);
	});

	it('puts the plural teacher line A on an observation with other approaches, and the singular on one without, in both languages, on the page and in "more"', () => {
		const plain = comment('a', true);
		const withHidden = comment('b', true, true);
		for (const language of ['en', 'fr'] as const) {
			const one = t('insights.r2.teacherA', language);
			const many = t('insights.r2.teacherA.many', language);
			expect(many).not.toBe(one);
			const out = singerBlocks(inputs(fitting, { language, comments: [plain, withHidden], more: [withHidden, plain] }), String);
			const cs = out.map((b) => b.block).filter((b): b is Extract<Block, { kind: 'comment' }> => b.kind === 'comment');
			expect(cs.map((c) => c.teacher)).toEqual([one, many]);
			const more = out.map((b) => b.block).find((b): b is Extract<Block, { kind: 'more' }> => b.kind === 'more')!;
			expect(more.comments.map((c) => c.teacher)).toEqual([many, one]);
		}
	});
	it('puts no teacher line A on an observation that only describes, hidden suggestions or not', () => {
		const out = singerBlocks(inputs(fitting, { comments: [comment('a', false)] }), String);
		const cs = out.map((b) => b.block).filter((b): b is Extract<Block, { kind: 'comment' }> => b.kind === 'comment');
		expect(cs[0].teacher).toBeUndefined();
	});
	it('opens the sources with teacher line C, and lists only works an observation cites', () => {
		const out = singerBlocks(inputs(fitting, { comments: [comment('a', true, true), comment('b', false)] }), String);
		const notes = out.map((b) => b.block).filter((b): b is Extract<Block, { kind: 'endnote' }> => b.kind === 'endnote');
		expect(notes).toHaveLength(1);
		expect(notes[0].topics).toHaveLength(1);
		expect(notes[0].teacher).toBe(t('insights.r2.teacherC', 'en'));
		expect(notes[0].heading).toBe(t('comment.tap', 'en'));
	});

	it('carries no suggestion in an endnote: the hidden ones print in the observation\'s second paragraph', () => {
		const out = singerBlocks(inputs(fitting, { comments: [comment('a', true, true)] }), String);
		const note = out.map((b) => b.block).find((b) => b.kind === 'endnote')!;
		expect('suggestions' in note).toBe(false);
	});

	it('builds one endnote per work, in author order, with the heading and teacher line C on the first only', () => {
		const withRows = (id: string, rows: string[]) => ({ ...comment(id, true), rows }) as RenderedComment;
		const bars: Record<string, string> = { a: '3', b: '5' };
		const out = singerBlocks(
			inputs(fitting, { comments: [withRows('a', ['REID-054']), withRows('b', ['KVP2-037', 'REID-057'])], barOf: (r) => bars[r.comment.eventId] }),
			String,
		);
		const notes = out.map((b) => b.block).filter((b): b is Extract<Block, { kind: 'endnote' }> => b.kind === 'endnote');
		expect(notes).toHaveLength(2);
		expect(notes.map((n) => n.topics.length)).toEqual([1, 2]);
		expect(notes[0].topics[0][0].text).toMatch(/^\[u\] on E4, bar 5: pp\.\s18 to 19,/);
		expect(notes[1].topics.map((x) => x[0].text.slice(0, 19))).toEqual(['[u] on E4, bar 3: p', '[u] on E4, bar 5: p']);
		expect(notes[0].heading).toBe(t('comment.tap', 'en'));
		expect(notes[0].teacher).toBe(t('insights.r2.teacherC', 'en'));
		expect(notes[1].heading).toBeUndefined();
		expect(notes[1].teacher).toBeUndefined();
	});

	it('prints the verdict and "nothing flagged" as one paragraph for a key that fits', () => {
		const out = singerBlocks(inputs(fitting), String);
		const c = out[1].block as Extract<Block, { kind: 'conclusion' }>;
		expect(c.paragraph).toBe(`${t('insights.verdict.fit', 'en')} ${t('insights.findings.none', 'en')}`);
		expect(c.forward).toBeNull();
	});

	it('words the unlikely case with the ratified sentence when both reasons exist, and says so when no key is workable', () => {
		// Inside the typed range, but the band (C4 to E4) passes the typed tessitura (C3 to A3) by far more than a whole tone.
		const high = score([P('C', 4), P('D', 4), P('E', 4), P('E', 4), P('E', 4), P('D', 4)]);
		const held = { eventId: 'n2', measure: '1', pitch: P('E', 4), vowel: 'i', seconds: 4.2 };
		const keys: KeyWords = { kind: 'noWorkable', lines: [], note: t('insights.key.noWorkable', 'en'), reveal: null };
		const out = singerBlocks(inputs(high, { held, keys }), String);
		const c = out[1].block as Extract<Block, { kind: 'conclusion' }>;
		expect(c.paragraph).toContain('In this key, 100 percent of the singing lies at or above your primo passaggio, A3, and bar 1 holds an E4 [i] for about 4 seconds, above your secondo passaggio, D4.');
		expect(c.paragraph).toContain(t('insights.r2.unlikely.together', 'en'));
		expect(c.forward).toEqual({ lines: [], note: t('insights.key.noWorkable', 'en'), teacher: t('insights.r2.teacherA', 'en') });
	});

	it('a key that is only too low does not give the share above the primo as a reason', () => {
		const low = score([P('B', 1), P('B', 3), P('B', 3), P('B', 3)]);
		const deep = { ...profile, range: { lowest: P('E', 2), highest: P('F', 4) }, passaggio: { primo: P('A', 3), secondo: P('D', 4) } };
		const model = { ...inputs(low).model, range: { ...inputs(low).model.range, flag: 'below' as const }, tessitura: { ...inputs(low).model.tessitura, flag: 'contained' as const }, verdict: 'outside-range' as const };
		const out = singerBlocks(inputs(low, { model, profile: deep, outside: { eventId: 'n0', measure: '1', pitch: P('B', 1), vowel: 'i', direction: 'below' } }), String);
		const c = out[1].block as Extract<Block, { kind: 'conclusion' }>;
		expect(c.paragraph).not.toContain('primo passaggio');
		expect(c.paragraph).toContain(t('insights.r2.unlikely.alone', 'en'));
	});

	it('walk 5: after a transposition the unlikely line says "in this key", never "as written" (EN and FR)', () => {
		const high = score([P('C', 4), P('D', 4), P('E', 4), P('E', 4), P('E', 4), P('D', 4)]);
		const held = { eventId: 'n2', measure: '1', pitch: P('E', 4), vowel: 'i', seconds: 4.2 };
		for (const language of ['en', 'fr'] as const) {
			const c = singerBlocks(inputs(high, { held, language, transposed: true }), String)[1].block as Extract<Block, { kind: 'conclusion' }>;
			expect(c.paragraph).toContain(t('insights.r2.unlikely.together.inKey', language));
			expect(c.paragraph).not.toContain(t('insights.r2.unlikely.together', language));
		}
		expect(t('insights.r2.unlikely.together.inKey', 'fr')).toBe('Ces éléments font que cette pièce, dans cette tonalité, a peu de chances de convenir à votre voix.');
		expect(t('insights.r2.unlikely.alone.inKey', 'fr')).toBe('Cet élément fait que cette pièce, dans cette tonalité, a peu de chances de convenir à votre voix.');
	});

	it('lists the bars near the passaggio in words and with an Oxford comma', () => {
		const sc = fitting;
		const i = inputs(sc);
		i.model = { ...i.model, passaggioBars: ['11', '18', '64'] };
		const c = singerBlocks(i, String)[1].block as Extract<Block, { kind: 'conclusion' }>;
		expect(c.reasons.flatMap((r) => r.lines)).toContain('Notes in three bars sit near your passaggio: 11, 18, and 64.');
		expect(joinList(['11', '18', '64'], 'fr')).toBe('11, 18 et 64');
	});
});

describe('placeholders (QUEUE row 69)', () => {
	const sc = score([P('C', 3), P('D', 3), P('E', 3), P('F', 3)]);
	const commentsOf = (blocks: ReturnType<typeof singerBlocks>) =>
		blocks.map((b) => b.block).filter((b): b is Extract<Block, { kind: 'comment' }> => b.kind === 'comment');

	it('a comment that reads a synthetic fR1 says so in its own sentence (C8)', () => {
		const [c] = commentsOf(singerBlocks(inputs(sc, { comments: [comment('n1', true)], placeholders: ['u'] }), String));
		expect(c.placeholder).toBe('This finding rests on a synthetic value for [u]. To replace it with your own value, sample [u] in vocal fry.');
	});

	it('in French too (ratified 19:49)', () => {
		const [c] = commentsOf(singerBlocks(inputs(sc, { language: 'fr', comments: [comment('n1', true)], placeholders: ['u'] }), String));
		expect(c.placeholder).toBe('Ce constat repose sur une valeur de synthèse pour la voyelle [u]. Pour obtenir votre propre valeur, échantillonnez [u] en friture vocale.');
	});

	it('a voice-type view: the finding stays dashed and carries no sentence, since the lede says it once (C9 retired); a personal voice keeps the whole', () => {
		const generic = (language: 'en' | 'fr') => commentsOf(singerBlocks(inputs(sc, { language, comments: [comment('n1', true)], placeholders: ['u'], generic: true }), String))[0];
		for (const language of ['en', 'fr'] as const) {
			expect(generic(language).placeholder).toBeUndefined();
			expect(generic(language).dashed).toBe(true);
		}
		const mixed = commentsOf(singerBlocks(inputs(sc, { comments: [comment('n1', true)], placeholders: ['u'], generic: false }), String))[0].placeholder;
		expect(mixed).toMatch(/sample \[u\] in vocal fry\./);
	});

	/* QUEUE row 130: a placeholder sentence prints once per vowel on the page; every finding on a placeholder keeps its dashed rule. */
	it('a second finding on the same placeholder vowel keeps its dashed rule and drops the repeated sentence; a new vowel prints its own', () => {
		const n2 = { ...comment('n2', true), comment: { ...comment('n2', true).comment, eventId: 'n2' } } as RenderedComment;
		const i = { ...comment('n3', true), comment: { ...comment('n3', true).comment, eventId: 'n3', vowel: 'i' } } as RenderedComment;
		const cs = commentsOf(singerBlocks(inputs(sc, { comments: [comment('n1', true), n2, i], placeholders: ['u', 'i'] }), String));
		expect(cs.map((c) => !!c.dashed)).toEqual([true, true, true]);
		expect(cs.map((c) => !!c.placeholder)).toEqual([true, false, true]);
		expect(cs[2].placeholder).toMatch(/\[i\]/);
	});

	it('says nothing when the vowel was sampled, or when the comment reads no resonance', () => {
		expect(commentsOf(singerBlocks(inputs(sc, { comments: [comment('n1', true)], placeholders: ['a'] }), String))[0].placeholder).toBeUndefined();
		expect(commentsOf(singerBlocks(inputs(sc, { comments: [comment('n1', false)], placeholders: ['u'] }), String))[0].placeholder).toBeUndefined();
	});

	it('the vowel figure dashes a row whose turn rests on a placeholder, and says so', () => {
		const turns = {
			maxShare: 0.6,
			pastShare: 0.2,
			rows: [
				{ vowel: 'a', sung: true, share: 0.6, pastShare: 0.1, seconds: null, past: null, turn: P('E', 4) },
				{ vowel: 'u', sung: true, share: 0.4, pastShare: 0.1, seconds: null, past: null, turn: P('E', 3) },
			],
		} as unknown as BlockInputs['turns'];
		const v = singerBlocks(inputs(sc, { turns, placeholders: ['u'] }), String)
			.map((b) => b.block)
			.find((b): b is Extract<Block, { kind: 'vowels' }> => b.kind === 'vowels')!;
		expect(v.rows.map((r) => !!r.placeholder)).toEqual([false, true]);
		expect(v.placeholder).toBe('The turn of [u] rests on a synthetic value, so its bar is drawn dashed.');
		// A voice-type view keeps the dashed bar and names nothing (the lede says it once).
		const g = singerBlocks(inputs(sc, { turns, placeholders: ['u'], generic: true }), String)
			.map((b) => b.block)
			.find((b): b is Extract<Block, { kind: 'vowels' }> => b.kind === 'vowels')!;
		expect(g.rows.map((r) => !!r.placeholder)).toEqual([false, true]);
		expect(g.placeholder ?? null).toBeNull();
	});

	it('a time whose two ends read the same prints one figure, in each language (beta check, 2026-12-17, item 5)', () => {
		const row = { vowel: 'a', sung: true, share: 0.6, pastShare: 0.1, turn: P('E', 4), seconds: { kind: 'range', low: 2.9, high: 3.1 }, past: { kind: 'range', low: 1, high: 2 } };
		const text = (language: 'en' | 'fr') =>
			(singerBlocks(inputs(sc, { language, turns: { maxShare: 0.6, pastShare: 0.2, rows: [row] } as unknown as BlockInputs['turns'] }), (n) => `${Math.round(n)} s`).map((b) => b.block).find((b) => b.kind === 'vowels') as Extract<Block, { kind: 'vowels' }>).rows[0].text;
		expect(text('en')).toBe(t('insights.r2.vowels.somePast', 'en').replace('{s}', '3 s').replace('{p}', '1 s to 2 s'));
		expect(text('fr')).toBe(t('insights.r2.vowels.somePast', 'fr').replace('{s}', '3 s').replace('{p}', '1 s à 2 s'));
	});

	/* Closing polish lane, step 2 (Amendment 5): the chart's caption on a placeholder page names the generic voice type; with no label it keeps the old line. */
	it('the vowel figure\u2019s caption names the generic voice type on a placeholder page, and keeps the old line with no label', () => {
		const turns = { maxShare: 0.6, pastShare: 0.2, rows: [{ vowel: 'a', sung: true, share: 0.6, pastShare: 0.1, seconds: null, past: null, turn: P('E', 4) }] } as unknown as BlockInputs['turns'];
		const sub = (over: Partial<BlockInputs>, language: 'en' | 'fr' = 'en') =>
			(singerBlocks(inputs(sc, { turns, language, ...over }), String).map((b) => b.block).find((b) => b.kind === 'vowels') as Extract<Block, { kind: 'vowels' }>).sub;
		// C13 (RATIFIED 2026-12-16 18:35 UTC).
		expect(sub({ generic: true, voiceTypeLabel: 'baritone' })).toBe('where each vowel changes timbre in a baritone voice');
		expect(sub({ generic: true, voiceTypeLabel: 'basse' }, 'fr')).toBe('où chaque voyelle change de timbre pour le type de voix basse');
		expect(sub({ generic: true })).toBe(t('insights.r2.vowels.against', 'en'));
		expect(sub({ generic: false, voiceTypeLabel: 'baritone' })).toBe(t('insights.r2.vowels.against', 'en'));
	});
});

describe('the notes are endnotes (QUEUE row 79, rule 7)', () => {
	it('stand unboxed after the totals and before the sources, the footnote first and the method line last', () => {
		const out = singerBlocks(inputs(fitting, { comments: [comment('a', true, true)], method: 'Method: the line.', footnote: 'Tessitura by Pacheco.' }), String);
		const k = out.findIndex((b) => b.block.kind === 'notes');
		expect(k).toBeGreaterThan(0);
		expect(out[k].group).toBe('free');
		expect(out.slice(0, k).some((b) => b.group === 'totals')).toBe(true);
		expect(out.slice(k + 1).every((b) => b.group === 'sources')).toBe(true);
		expect(out.slice(k + 1).length).toBeGreaterThan(0);
		expect(out[k].block).toEqual({ kind: 'notes', heading: 'Notes', footnote: 'Tessitura by Pacheco.', method: 'Method: the line.' });
	});

	it('are headed « Notes » in French, and absent where no method line is given', () => {
		const fr = singerBlocks(inputs(fitting, { language: 'fr', method: 'Méthode.' }), String).find((b) => b.block.kind === 'notes');
		expect((fr!.block as Extract<Block, { kind: 'notes' }>).heading).toBe('Notes');
		expect(singerBlocks(inputs(fitting), String).some((b) => b.block.kind === 'notes')).toBe(false);
	});
});

describe('the way forward: the key lines (N.182, row 71)', () => {
	const stop = { semitones: -2, fifths: -2 };
	const line = { text: 'Down a whole tone \u00b7 C minor: stays inside your range.', stop };
	const keys = (over: Partial<KeyWords> = {}): KeyWords => ({ kind: 'keys', lines: [line], note: null, reveal: null, ...over });
	const conclusion = (over: Partial<BlockInputs>) => singerBlocks(inputs(fitting, over), String)[1].block as Extract<Block, { kind: 'conclusion' }>;

	it('carries the lines, with the stop each one offers, and no teacher line', () => {
		expect(conclusion({ keys: keys() }).forward).toEqual({ lines: [line] });
	});
	it('says the one-line answer, and no teacher line, for a key that fits', () => {
		const note = t('insights.key.suits.primo', 'en');
		expect(conclusion({ keys: keys({ kind: 'suits', lines: [], note }) }).forward).toEqual({ lines: [], note });
	});
	it('walk 5: drops "no better key … these challenges" when nothing is flagged, and keeps it when something is', () => {
		const note = t('insights.key.noneBetter', 'en');
		expect(conclusion({ keys: keys({ kind: 'noneBetter', lines: [], note }), noneFlagged: true }).forward).toBeNull();
		expect(conclusion({ keys: keys({ kind: 'noneBetter', lines: [], note }), noneFlagged: false }).forward).toEqual({ lines: [], note });
	});
	it('walk 5: drops "Nothing … is flagged" when places are named under "Where this piece meets your voice"', () => {
		const none = t('insights.findings.none', 'en');
		const event = { notes: [{ order: 0, item: 'whoop', rows: [], paragraphs: ['A note.'] }], joins: new Map(), hidden: 0 } as unknown as BlockInputs['events'];
		expect(conclusion({ noneFlagged: true }).paragraph ?? '').toContain(none);
		expect(conclusion({ noneFlagged: true, events: event }).paragraph ?? '').not.toContain(none);
	});
	it('says nothing when there is no search, and prints the verdict as before', () => {
		expect(conclusion({ keys: null }).forward).toBeNull();
		expect(conclusion({ keys: keys({ kind: 'keys', lines: [], note: null }) }).forward).toBeNull();
	});
	it('puts "Show keys that reach higher" directly after the conclusion, on screen only, and nowhere else', () => {
		const reveal = { label: t('insights.key.reveal.higher', 'en'), lines: [{ text: 'Up a tritone \u00b7 F\u266f minor: reaches above your range in bar 4, by a tritone.' }] };
		const out = singerBlocks(inputs(fitting, { keys: keys({ reveal }) }), String);
		expect(out[2]).toEqual({ group: 'free', screenOnly: true, block: { kind: 'keyreveal', ...reveal } });
		expect(singerBlocks(inputs(fitting, { keys: keys() }), String).some((b) => b.block.kind === 'keyreveal')).toBe(false);
	});
	it('has retired the six strings that named one key as the better one (CONTRACT section 1, item 11a)', () => {
		const have = new Set(stringKeys());
		for (const k of ['noBetterKey', 'better.tone', 'better.interval', 'compare', 'inKey', 'inKeyShare']) expect(have.has(`insights.r2.${k}`), k).toBe(false);
		expect(have.has('insights.r2.teacherA')).toBe(true);
	});
});

describe('the quiet octave line (QUEUE row 47)', () => {
	const kinds = (over: Partial<BlockInputs>) => singerBlocks(inputs(fitting, over), String).map((b) => b.block.kind);

	it('sits directly under the phonation sentence, in the totals', () => {
		const out = singerBlocks(inputs(fitting, { phonationHeadline: 'The vowels are sung.', octave: { shift: 1, applied: true } }), String);
		const at = out.findIndex((b) => b.block.kind === 'octave');
		expect(at).toBeGreaterThan(0);
		expect(out[at - 1].block).toEqual({ kind: 'prose', text: 'The vowels are sung.' });
		expect(out[at].group).toBe('totals');
		expect(out[at].block).toEqual({ kind: 'octave', shift: 1, applied: true });
	});

	it('is followed by the sources line, whatever the sentence above it says', () => {
		const out = singerBlocks(inputs(fitting, { phonationHeadline: 'x', octave: { shift: -1, applied: false } }), String);
		const at = out.findIndex((b) => b.block.kind === 'octave');
		expect(out[at + 1].block).toMatchObject({ kind: 'prose', text: t('insights.r2.sourcesLine', 'en'), small: true });
	});

	it('is absent where no shift applies, and where the input is missing or null', () => {
		expect(kinds({})).not.toContain('octave');
		expect(kinds({ octave: null })).not.toContain('octave');
	});

	it('still follows the sentence position when there is no sentence', () => {
		const out = singerBlocks(inputs(fitting, { phonationHeadline: null, octave: { shift: 1, applied: true } }), String);
		const at = out.findIndex((b) => b.block.kind === 'octave');
		expect(at).toBeGreaterThan(0);
		expect(out[at + 1].block.kind).toBe('prose');
	});
});

describe('the tempo link (QUEUE row 48)', () => {
	it('rides on the phonation sentence, as its "Change the tempo" tap', () => {
		const out = singerBlocks(inputs(fitting, { phonationHeadline: 'A sentence.', tempoLink: t('tempo.change', 'en') }), String);
		const at = out.findIndex((b) => b.block.kind === 'prose' && (b.block as { text: string }).text === 'A sentence.');
		expect(at).toBeGreaterThan(-1);
		expect(out[at].block).toEqual({ kind: 'prose', text: 'A sentence.', link: 'Change the tempo' });
	});

	it('is absent without the label, and never on the sources line', () => {
		const out = singerBlocks(inputs(fitting, { phonationHeadline: 'A sentence.', tempoLink: null }), String);
		expect(out.filter((b) => b.block.kind === 'prose' && 'link' in b.block)).toEqual([]);
	});

	it('leaves the octave line directly after the sentence, as row 47 built it', () => {
		const out = singerBlocks(inputs(fitting, { phonationHeadline: 'A sentence.', tempoLink: 'x', octave: { shift: 1, applied: true } }), String);
		const at = out.findIndex((b) => b.block.kind === 'octave');
		expect(out[at - 1].block).toMatchObject({ kind: 'prose', text: 'A sentence.', link: 'x' });
	});
});
