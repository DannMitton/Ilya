/**
 * QUEUE row 130: explain a demand once, in full, then point back to it by bar (`explain-once.ts`). Brief r2,
 * `insights/row-130/brief-code-insights-explain-once_r2_2026-12-14.md` in the project files.
 */
import { describe, expect, it } from 'vitest';
import { demandKey, explainOnce, pointBackRuns } from './explain-once';
import { runsText, type RenderedComment } from './comment-text';
import { COMMENT_DEFAULTS, selectComments, type NoteComment } from './comments';
import { t } from '$lib/i18n';

function note(order: number, over: Partial<NoteComment> = {}): NoteComment {
	return {
		eventId: `e${order}`, order, measureIndex: order, midi: 62, vowel: 'u', phraseIndex: order, treble: false,
		kinds: ['closedU'], hiddenKinds: [], sustained: false, phraseTop: true, ceiling: false, descent: false, challenges: ['closedU'],
		...over,
	};
}

/** A rendered comment: `frame` is the note's own sentence; suggestions by id, with the pitch where it names one. */
function rendered(c: NoteComment, frame: string, suggestions: string[] = ['lean', 'decrescendo', 'preface']): RenderedComment {
	const s = (id: string) => ({ id, kind: 'vowel-modification' as const, runs: [{ text: `${id} sentence.` }] });
	return {
		comment: c,
		frame: [{ text: frame }],
		consequence: [{ text: 'Here the [u] tends to open a little on its own (Miller 1986, p. 158).' }],
		visible: suggestions.slice(0, 1).map(s),
		hidden: suggestions.slice(1).map(s),
		otherApproaches: suggestions.length > 1 ? [{ text: 'There are other ways in.' }] : [],
		rows: ['RMR-057', 'PVA2-C-025', 'REID-057'],
		printedRows: ['RMR-057', 'PVA2-C-025', 'REID-057'],
		namedFR1: false,
	};
}

const bar = (r: RenderedComment) => String(r.comment.measureIndex + 1);
const pitch = (r: RenderedComment) => (r.comment.midi === 62 ? 'D5' : 'C♯5');
const opts = { language: 'en' as const, barOf: bar, pitchOf: pitch };

describe('the demand key', () => {
	it('a turn is one demand whatever its vowel; the closed [u] and the resonance keep their vowel', () => {
		expect(demandKey(note(0, { challenges: ['turn'], vowel: 'ɑ' }))).toBe(demandKey(note(1, { challenges: ['sustain', 'turn'], vowel: 'ʌ' })));
		expect(demandKey(note(0, { challenges: ['resonance'], vowel: 'i' }))).not.toBe(demandKey(note(1, { challenges: ['resonance'], vowel: 'e' })));
		expect(demandKey(note(0))).toBe('closedU|u');
		expect(demandKey(note(0, { challenges: ['sustain'] }))).toBeNull();
	});
});

describe('explain once, then point back', () => {
	const a = rendered(note(10), 'This [u] on D5 sits above the first resonance (fR1) of your [u].');
	const same = rendered(note(47), 'This [u] on D5 sits above the first resonance of your [u].');
	const other = rendered(note(72, { midi: 61 }), 'This [u] on C♯5 sits just above your secondo passaggio.');

	it('the first is the full entry, unchanged but for the later bars', () => {
		const { shown } = explainOnce([a, other], [], opts);
		expect(shown[0].consequence).toEqual(a.consequence);
		expect(shown[0].hidden).toEqual(a.hidden);
		expect(runsText(shown[0].alsoAt!)).toBe('The same approach serves you again in bar 73.');
		expect(runsText(explainOnce([a, same, other], [], { ...opts, foldIdentical: false }).shown[0].alsoAt!)).toBe('The same approach serves you again in bars 48 and 73.');
	});

	it('a later entry keeps its frame, points back by bar, and cites nothing', () => {
		const later = explainOnce([a, other], [], opts).shown[1];
		expect(later.frame).toEqual(other.frame);
		expect(later.consequence).toEqual([]);
		expect(later.visible).toEqual([]);
		expect(later.hidden).toEqual([]);
		expect(later.otherApproaches).toEqual([]);
		expect(later.rows).toEqual([]);
		expect(later.printedRows).toEqual([]);
		expect(runsText(later.pointBack!)).toBe('The observation at bar 11 explains what happens here and offers approaches, with their sources.');
	});

	it('a later note whose frame repeats the full entry’s (the one-time "(fR1)" aside) folds into the bars', () => {
		const r = explainOnce([a, same, other], [], opts);
		expect(r.shown.map((x) => x.comment.eventId)).toEqual(['e10', 'e72']);
		expect(r.folded.map((x) => x.comment.eventId)).toEqual(['e47']);
		expect(runsText(r.shown[0].alsoAt!)).toBe('The same approach serves you again in bars 48 and 73.');
	});

	it('a note that carries an item 9 join keeps an entry of its own', () => {
		const r = explainOnce([a, same], [], { ...opts, keep: new Set(['e47']) });
		expect(r.shown).toHaveLength(2);
		expect(r.folded).toHaveLength(0);
	});

	it('a suggestion the full entry did not print stays on the later entry, with its rows; a legato to another pitch is its own', () => {
		const withLeap = rendered(note(72, { midi: 61 }), 'This [u] on C♯5 leaps.', ['lean', 'decrescendo', 'preface', 'legato']);
		const fullLeap = rendered(note(10), 'This [u] on D5 leaps.', ['lean', 'decrescendo', 'preface', 'legato']);
		const later = explainOnce([fullLeap, withLeap], [], opts).shown[1];
		expect(later.visible.map((s) => s.id)).toEqual(['legato']);
		expect(later.rows).toEqual(['MCK-049']);
		const plain = explainOnce([a, withLeap], [], opts).shown[1];
		expect(plain.visible.map((s) => s.id)).toEqual(['legato']);
	});

	it('where the full entry’s bar holds two entries, the pointer adds the pitch', () => {
		const twin = rendered(note(10, { eventId: 'twin', midi: 61, challenges: ['resonance'], vowel: 'i' }), 'This [i] on C♯5.');
		const later = explainOnce([a, twin, other], [], opts).shown[2];
		expect(runsText(later.pointBack!)).toBe('The observation at bar 11, on D5, explains what happens here and offers approaches, with their sources.');
	});

	it('in French', () => {
		const r = explainOnce([a, other], [], { ...opts, language: 'fr' });
		expect(runsText(r.shown[0].alsoAt!)).toBe('La même approche vous sert encore à la mesure 73.');
		expect(runsText(r.shown[1].pointBack!)).toBe('L’observation de la mesure 11 explique ce qui se passe ici et propose des approches, sources à l’appui.');
	});

	it('lane 151: "bar 11" is its own run, a link to the full entry; joined, the runs are the ruled sentence', () => {
		const r = explainOnce([a, other], [], opts);
		expect(r.shown[1].pointBack!.filter((x) => x.jump)).toEqual([{ text: 'bar 11', jump: 'e10' }]);
		const fr = explainOnce([a, other], [], { ...opts, language: 'fr' });
		expect(fr.shown[1].pointBack!.filter((x) => x.jump)).toEqual([{ text: 'mesure 11', jump: 'e10' }]);
		expect(fr.shown[0].alsoAt!.some((x) => x.jump)).toBe(false);
	});

	it('lane 151: every pointer template, in both languages, names the bar as one word before {bar}', () => {
		for (const k of ['insights.r2.pointBack', 'insights.r2.pointBack.pitched'])
			for (const l of ['en', 'fr'] as const) {
				const template = t(k, l);
				const runs = pointBackRuns(template, { bar: '11 · couplet 2', pitch: 'D5' }, 'x');
				expect(runs.filter((x) => x.jump).map((x) => x.text)).toEqual([l === 'en' ? 'bar 11 · couplet 2' : 'mesure 11 · couplet 2']);
				expect(runsText(runs)).toBe(template.replace('{bar}', '11 · couplet 2').replace('{pitch}', 'D5'));
			}
	});

	it('the new strings are drafts in both languages, with no em dash', () => {
		for (const k of ['insights.r2.alsoAt.one', 'insights.r2.alsoAt.many', 'insights.r2.pointBack', 'insights.r2.pointBack.pitched'])
			for (const l of ['en', 'fr'] as const) expect(t(k, l)).not.toMatch(/—|MISSING/);
	});
});

describe('the budget counts demands (selectComments with groupBy)', () => {
	it('a demand is never split between the page and "more"', () => {
		const cs = [note(0), note(1, { vowel: 'i', challenges: ['resonance'] }), note(2), note(3, { vowel: 'e', challenges: ['resonance'] }), note(4)];
		const sel = selectComments(cs, { phraseCount: 5, defaults: { ...COMMENT_DEFAULTS, budget: 2 }, groupBy: demandKey });
		const keys = (xs: NoteComment[]) => new Set(xs.map(demandKey));
		for (const k of keys(sel.shown)) expect(keys(sel.more).has(k)).toBe(false);
		expect(sel.shown.length + sel.more.length).toBe(5);
		expect(keys(sel.shown).size).toBe(2);
	});
	it('without groupBy, today’s budget', () => {
		const cs = [note(0), note(1), note(2)];
		expect(selectComments(cs, { phraseCount: 3, defaults: { ...COMMENT_DEFAULTS, budget: 2 } }).shown).toHaveLength(2);
	});
});

