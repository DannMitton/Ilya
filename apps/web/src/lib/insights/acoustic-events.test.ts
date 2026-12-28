/**
 * The acoustic events (brief r3, items 4 to 9), their words, and their citation slots.
 *
 * Each item fires on a constructed case, stays silent on its near miss, and stays silent for a voice type it does
 * not belong to. The tests read the constants (`acoustic-events.ts`), never a literal threshold, so a later ruling
 * moves the constant and the tests follow.
 */
import { fill } from '$lib/phrasing';
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aggregatePhonation, CROSSING_TOLERANCE_CENTS, type NoteCondition, type ParsedScore, type Pitch, type VoiceProfileSnapshot } from '@ilya/score-parser';
import { t } from '$lib/i18n';
import { COMMENT_DEFAULTS, noteFacts, type NoteComment } from './comments';
import {
	ACOUSTIC_CLOSE_VOWELS,
	HANDOFF_SPAN,
	LONG_CLIMB_SEMITONES,
	MEZZO_ZONE,
	MEZZO_ZONE_SHARE_THRESHOLD,
	MEZZO_ZONE_WIDTH,
	ON_TURN_CENTS,
	SUSTAINED_QUAVERS_NO_TEMPO,
	acousticEvents,
	headsOf,
	isSustained,
	landmarksFor,
	mezzoZone,
	withoutReplaced,
	type AcousticEvents,
	type EventItem,
} from './acoustic-events';
import { eventPage, placed, runsText } from './acoustic-event-text';
import { EVENT_CITATIONS, OWED_EVENT_CITATIONS, type EventLine } from './acoustic-event-sources';
import { ROWS, WORKS, pagesOf, pagesText, shortCitations, type CitedRow } from './comment-sources';
import { scoreFromText } from '../score/ingestion/parse-score.support';

const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
let SCORE: ParsedScore;
beforeAll(async () => {
	const rel = 'packages/score-parser/src/fixtures/key-changes.musicxml';
	const xml = readFileSync(join(ROOT, rel), 'utf8');
	SCORE = await scoreFromText(xml, rel);
});

const P = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter });
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** fR1 values that put each test's note where the test needs it. */
const FR1 = { a: 700, ɑ: 700, ɛ: 600, e: 420, i: 300, u: 330, ɨ: 360, o: 480 };
const TREBLE: VoiceProfileSnapshot = { fR1: FR1, passaggio: { primo: P('E', 4, -1), secondo: P('F', 5) } };
const MEN: VoiceProfileSnapshot = { fR1: FR1, passaggio: { primo: P('D', 3), secondo: P('E', 4) } };

interface N {
	midi: number;
	vowel?: string;
	band?: NoteCondition['fR1Band'];
	held?: boolean;
	basis?: NoteCondition['heldBasis'];
	quavers?: number;
	leap?: number;
	phrase?: number;
}

function notes(rows: N[]): NoteCondition[] {
	return rows.map((r, i) => ({
		eventId: `e${i}`,
		order: i,
		measureIndex: i,
		midi: r.midi,
		...(r.vowel ? { vowel: r.vowel } : {}),
		...(r.band ? { fR1Band: r.band } : {}),
		held: r.held ?? false,
		heldBasis: r.basis ?? 'is-long-sustain',
		...(r.leap !== undefined ? { approach: { semitones: Math.abs(r.leap), band: r.leap >= COMMENT_DEFAULTS.leapSemitones ? 'leap-up' : r.leap > 0 ? 'step-up' : 'step-down', afterRest: false } } : {}),
		phrase: { index: r.phrase ?? 0, position: 'middle', quavers: 0 },
		quavers: r.quavers ?? 1,
		onsetPhonationQuavers: i,
	})) as NoteCondition[];
}

function run(rows: N[], voiceType: string | undefined, profile: VoiceProfileSnapshot = voiceType && ['tenor', 'baritone', 'bass', 'bass-baritone'].includes(voiceType) ? MEN : TREBLE): AcousticEvents {
	return acousticEvents({ facts: noteFacts(notes(rows), profile), profile, voiceType, time: aggregatePhonation(SCORE) });
}
const items = (e: AcousticEvents): EventItem[] => e.places.map((p) => p.item);

/** The MIDI number whose 2fo sits closest to fR1 for this vowel. */
const turnMidi = (vowel: keyof typeof FR1) => Math.round(69 + 12 * Math.log2(FR1[vowel] / 2 / 440));

describe('sustained (DESK answer 3)', () => {
	const head = (n: N) => headsOf(noteFacts(notes([n]), TREBLE))[0];
	it('is `held` where the score states a tempo', () => {
		expect(isSustained(head({ midi: 60, vowel: 'a', held: true }))).toBe(true);
		expect(isSustained(head({ midi: 60, vowel: 'a', held: false, quavers: SUSTAINED_QUAVERS_NO_TEMPO * 4 }))).toBe(false);
	});
	it('is a dotted quarter or longer where the score gives no metronome mark', () => {
		const basis = 'inferred-tempo';
		expect(isSustained(head({ midi: 60, vowel: 'a', basis, quavers: SUSTAINED_QUAVERS_NO_TEMPO }))).toBe(true);
		expect(isSustained(head({ midi: 60, vowel: 'a', basis, quavers: SUSTAINED_QUAVERS_NO_TEMPO - 0.5 }))).toBe(false);
	});
	it('sums the tie chain', () => {
		const facts = noteFacts(notes([{ midi: 60, vowel: 'a', basis: 'inferred-tempo', quavers: SUSTAINED_QUAVERS_NO_TEMPO - 1 }, { midi: 60, vowel: 'a', basis: 'inferred-tempo', quavers: 1 }]), TREBLE);
		facts[1].chainHead = false;
		facts[1].headIndex = 0;
		expect(isSustained(headsOf(facts)[0])).toBe(true);
	});
});

describe('item 4: the whoop note', () => {
	it('fires on a ringed note, for every voice type', () => {
		for (const v of ['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass', undefined]) {
			expect(items(run([{ midi: 72, vowel: 'a', band: 'crossing' }], v))).toEqual(['whoop']);
		}
	});
	it('is silent above or below the ring', () => {
		expect(items(run([{ midi: 72, vowel: 'a', band: 'above' }], 'soprano'))).toEqual([]);
		expect(items(run([{ midi: 72, vowel: 'a', band: 'open' }], 'bass'))).toEqual([]);
	});
	it('takes its cue from the voice type, and from `isTreble` with none', () => {
		expect(landmarksFor('soprano', TREBLE).cue).toBe('treble');
		expect(landmarksFor('bass', MEN)).toMatchObject({ cue: 'men', bassFact: false }); // no range typed (lane 180)
		expect(landmarksFor('bass', { ...MEN, range: { lowest: P('E', 2), highest: P('E', 4) } })).toMatchObject({ cue: 'men', bassFact: true });
		expect(landmarksFor('baritone', MEN).bassFact).toBe(false);
		expect(landmarksFor(undefined, TREBLE).cue).toBe('treble');
		expect(landmarksFor(undefined, { fR1: FR1 }).cue).toBe('none');
	});
	it('replaces comment 3 on its notes, and keeps the rest of the comment', () => {
		const e = run([{ midi: 72, vowel: 'u', band: 'crossing' }], 'soprano');
		const c = { eventId: 'e0', kinds: ['closedU', 'sustained'], challenges: ['closedU'] } as unknown as NoteComment;
		const gone = { eventId: 'e0', kinds: ['closedU'], challenges: ['closedU'] } as unknown as NoteComment;
		const out = withoutReplaced([c, gone], e.replaces);
		expect(out).toHaveLength(1);
		expect(out[0].kinds).toEqual(['sustained']);
	});
});

describe('item 5: the soprano hand-off', () => {
	const at = (midi: number, vowel = 'a', held = true): N => ({ midi, vowel, held, band: 'open' });
	it('fires on a sustained open vowel in the span', () => {
		expect(items(run([at(HANDOFF_SPAN.low)], 'soprano'))).toEqual(['handoff']);
		expect(items(run([at(HANDOFF_SPAN.high)], 'mezzo-soprano'))).toEqual(['handoff']);
	});
	it('is silent just outside the span, on a close vowel, or unsustained', () => {
		expect(items(run([at(HANDOFF_SPAN.low - 1)], 'soprano'))).toEqual([]);
		expect(items(run([at(HANDOFF_SPAN.high + 1)], 'soprano'))).toEqual([]);
		expect(items(run([at(HANDOFF_SPAN.low, 'i')], 'soprano'))).toEqual([]);
		expect(items(run([at(HANDOFF_SPAN.low, 'a', false)], 'soprano'))).toEqual([]);
	});
	it('is silent for a tenor', () => {
		expect(items(run([at(HANDOFF_SPAN.low)], 'tenor'))).toEqual([]);
	});
});

describe('item 6: the mezzo zone', () => {
	const close = [...ACOUSTIC_CLOSE_VOWELS][0];
	const at = (midi: number, vowel = close, held = true): N => ({ midi, vowel, held, band: 'close' });
	it('names a sustained close vowel in the zone', () => {
		expect(items(run([at(MEZZO_ZONE.low)], 'mezzo-soprano'))).toEqual(['mezzoPlace']);
		expect(items(run([at(MEZZO_ZONE.high)], 'mezzo-soprano'))).toEqual(['mezzoPlace']);
		// A contralto has her own line (`voice-lines.test.ts`); the mezzo's zone is not hers.
		expect(items(run([at(MEZZO_ZONE.high)], 'contralto'))).toEqual([]);
	});
	it('is silent outside the zone, on an open vowel, or unsustained', () => {
		expect(items(run([at(MEZZO_ZONE.high + 1)], 'mezzo-soprano'))).toEqual([]);
		expect(items(run([at(MEZZO_ZONE.low - 1)], 'mezzo-soprano'))).toEqual([]);
		expect(items(run([at(MEZZO_ZONE.low, 'a')], 'mezzo-soprano'))).toEqual([]);
		expect(items(run([at(MEZZO_ZONE.low, close, false)], 'mezzo-soprano'))).toEqual([]);
	});
	it('is silent for a soprano', () => {
		expect(items(run([at(MEZZO_ZONE.low)], 'soprano'))).toEqual([]);
	});
	it('prints over the whoop note on the same place', () => {
		expect(items(run([{ ...at(MEZZO_ZONE.low), band: 'crossing' }], 'mezzo-soprano'))).toEqual(['mezzoPlace']);
	});
	it('follows a typed primo, a span of the same width (Dann 21:50)', () => {
		const primo = P('F', 4);
		const z = mezzoZone({ ...TREBLE, passaggio: { primo, secondo: P('F', 5) } });
		expect(z).toMatchObject({ low: 65, high: 65 + MEZZO_ZONE_WIDTH, moved: true });
		expect(z.highPitch).toEqual(P('A', 4));
		expect(mezzoZone({ fR1: FR1 })).toMatchObject({ low: MEZZO_ZONE.low, high: MEZZO_ZONE.high, moved: false });
		const profile = { ...TREBLE, passaggio: { primo, secondo: P('F', 5) } };
		expect(items(run([at(65 + MEZZO_ZONE_WIDTH)], 'mezzo-soprano', profile))).toEqual(['mezzoPlace']);
		expect(items(run([at(MEZZO_ZONE.low)], 'mezzo-soprano', profile))).toEqual([]);
	});
});

describe('item 7: the colour change', () => {
	const m = turnMidi('a');
	it('the test note sits within ON_TURN_CENTS, and its near miss outside', () => {
		expect(Math.abs(1200 * Math.log2((2 * hz(m)) / FR1.a))).toBeLessThanOrEqual(ON_TURN_CENTS);
		expect(Math.abs(1200 * Math.log2((2 * hz(m - 1)) / FR1.a))).toBeGreaterThan(ON_TURN_CENTS);
		expect(ON_TURN_CENTS).toBe(CROSSING_TOLERANCE_CENTS);
	});
	it('fires on a sustained note on the turn, for the men', () => {
		for (const v of ['tenor', 'baritone', 'bass-baritone', 'bass']) expect(items(run([{ midi: m, vowel: 'a', held: true, band: 'open' }], v))).toEqual(['colour']);
	});
	it('fires at the top of a long climb', () => {
		const climb: N[] = [{ midi: m - LONG_CLIMB_SEMITONES, vowel: 'a', band: 'open' }, { midi: m - 3, vowel: 'a', band: 'open' }, { midi: m, vowel: 'a', band: 'open' }];
		expect(items(run(climb, 'baritone'))).toEqual(['colour']);
		const short: N[] = [{ midi: m - LONG_CLIMB_SEMITONES + 1, vowel: 'a', band: 'open' }, { midi: m, vowel: 'a', band: 'open' }];
		expect(items(run(short, 'baritone'))).toEqual([]);
	});
	it('is silent off the turn, or short and not climbing', () => {
		expect(items(run([{ midi: m - 1, vowel: 'a', held: true, band: 'open' }], 'baritone'))).toEqual([]);
		expect(items(run([{ midi: m, vowel: 'a', held: false, band: 'open' }], 'baritone'))).toEqual([]);
	});
	it('is silent for a soprano', () => {
		expect(items(run([{ midi: m, vowel: 'a', held: true, band: 'open' }], 'soprano'))).toEqual([]);
	});
	it('replaces comment 2 on its notes', () => {
		expect(run([{ midi: m, vowel: 'a', held: true, band: 'open' }], 'tenor').replaces.get('e0')).toEqual(['turning']);
	});
});

describe('item 8: the tenor close vowel', () => {
	it('fires where a close vowel passes above its fR1', () => {
		expect(items(run([{ midi: 64, vowel: 'e', band: 'close' }, { midi: 67, vowel: 'i', band: 'above' }], 'tenor'))).toEqual(['tenorClose']);
	});
	it('is silent when the note before it was already above, or on an open vowel', () => {
		// The phrase's first note enters above itself; the second, already above, is not a change.
		const ids = (e: AcousticEvents) => e.places.flatMap((p) => p.heads.map((h) => h.f.note.eventId));
		expect(ids(run([{ midi: 66, vowel: 'i', band: 'above' }, { midi: 67, vowel: 'i', band: 'above' }], 'tenor'))).toEqual(['e0']);
		expect(items(run([{ midi: 64, vowel: 'e', band: 'close' }, { midi: 67, vowel: 'a', band: 'above' }], 'tenor'))).toEqual([]);
	});
	it('is silent for a baritone', () => {
		expect(items(run([{ midi: 64, vowel: 'e', band: 'close' }, { midi: 67, vowel: 'i', band: 'above' }], 'baritone'))).toEqual([]);
	});
});

describe('item 9: the leap across a resonance change', () => {
	// fR1 of [a] is 700 Hz: the turning pitch is 350 Hz, near F4 (65).
	const L = COMMENT_DEFAULTS.leapSemitones;
	it('fires on a leap of leapSemitones that arrives past the turning pitch, for any voice', () => {
		for (const v of ['soprano', 'bass', undefined]) expect(items(run([{ midi: 66 - L, vowel: 'a', band: 'open' }, { midi: 66, vowel: 'a', band: 'open', leap: L }], v))).toEqual(['leap']);
	});
	it('is silent on a smaller leap, or one that stays below the change', () => {
		expect(items(run([{ midi: 66 - (L - 1), vowel: 'a', band: 'open' }, { midi: 66, vowel: 'a', band: 'open', leap: L - 1 }], 'soprano'))).toEqual([]);
		expect(items(run([{ midi: 64 - L, vowel: 'a', band: 'open' }, { midi: 64, vowel: 'a', band: 'open', leap: L }], 'soprano'))).toEqual([]);
	});
});

describe('the words', () => {
	const ruled: Array<[string, string]> = [
		['insights.event.whoop.treble.fact', "Here the pitch reaches the vowel’s first resonance."],
		['insights.event.whoop.treble.question', 'What helps the vowel open as the pitch rises?'],
		['insights.event.whoop.men.fact', "Here the pitch reaches the vowel’s first resonance, and the sound tends to grow rounder (a “hooty” quality)."],
		['insights.event.whoop.men.question', 'What helps the vowel keep its own colour here?'],
		['insights.event.whoop.bass.fact', 'This note also sits near the top of your range.'],
		['insights.event.whoop.close', 'For close vowels such as [i] and [u], this point comes at a lower pitch than for open vowels.'],
		['insights.event.handoff.fact', "Here the sustained vowel sits where the strongest part of the tone passes from the vowel’s second resonance to its first."],
		['insights.event.handoff.question', 'What helps the tone stay even through the change?'],
		['insights.event.mezzo.question', 'What helps you move through this zone with ease?'],
		['insights.event.mezzo.place', "Here a sustained {vowel} sits where your register changes and the pitch reaches the vowel’s first resonance."],
		['insights.event.colour.fact', "Here the octave above the sung pitch reaches the vowel’s first resonance, and the vowel tends to shift toward a closer vowel."],
		['insights.event.colour.question', 'What helps the colour change smoothly?'],
		['insights.event.tenorClose.fact', 'Here a close vowel sits above its first resonance, where vowels become harder to tell apart.'],
		['insights.event.tenorClose.question', 'What helps the word stay clear?'],
		['insights.event.leap.fact', 'This leap crosses a resonance change for the vowel.'],
		['insights.event.leap.question', 'What helps the vowel carry across the leap?'],
		['insights.event.pointer', 'Explore these questions in your practice and with your teacher.'],
		['insights.event.pencil.many', 'Mark these notes in your score.'],
		['insights.event.pencil.one', 'Mark this note in your score.'],
	];
	it.each(ruled)('%s is the ruled line, exactly', (key, line) => {
		// A "Here" sentence keeps its opening as a blank, which `placed` fills with the bars.
		expect(fill(t(key, 'en'), { where: 'Here' })).toBe(line);
	});

	it('places the ruled "Here" sentence (Dann 21:48)', () => {
		expect(placed('insights.event.whoop.treble.fact', { labels: ['15'], many: false }, 'en')).toBe("In bar 15, the pitch reaches the vowel’s first resonance.");
		expect(placed('insights.event.whoop.treble.fact', { labels: ['15', '31', '39'], many: true }, 'en')).toBe("In bars 15, 31, and 39, the pitch reaches the vowel’s first resonance.");
		expect(placed('insights.event.whoop.treble.fact', { labels: ['15'], many: false }, 'fr')).toBe('À la mesure 15, la hauteur atteint la première résonance de la voyelle.');
		expect(placed('insights.event.whoop.treble.fact', { labels: ['15', '31'], many: true }, 'fr')).toBe('Aux mesures 15 et 31, la hauteur atteint la première résonance de la voyelle.');
	});

	/** A line's text with its citation, as `withCite` sets it: before a full stop, after a question mark. */
	const cited = (text: string, slot: EventLine) => {
		const c = runsText(shortCitations(EVENT_CITATIONS[slot], 'en'));
		return text.endsWith('.') ? `${text.slice(0, -1)} ${c}.` : `${text} ${c}`;
	};
	const page = (share: number, moved: boolean, rows: N[] = []) => {
		const zone = moved ? mezzoZone({ fR1: FR1, passaggio: { primo: P('F', 4), secondo: P('F', 5) } }) : mezzoZone({ fR1: FR1 });
		const e = run(rows, 'mezzo-soprano');
		return eventPage({ events: { ...e, mezzoShare: { share, zone } }, language: 'en', barOf: (k) => String(k + 1), commentIds: new Set() });
	};
	it("the mezzo zone sentence with Bozeman's zone is the ruled text, with its citations", () => {
		const p = page(0.36, false);
		expect(p.notes).toHaveLength(1);
		expect(runsText(p.notes[0].paragraphs[0])).toBe(
			`${cited('In this song, about 36% of your sung time falls between E♭4 and G4, where your register changes and the colour of your vowels changes too.', 'mezzo.fact')} ${cited('What helps you move through this zone with ease?', 'mezzo.question')}`,
		);
	});
	it('the moved zone carries the comparison note', () => {
		const line = runsText(page(0.4, true).notes[0].paragraphs[0]);
		expect(line).toContain('between F4 and A4');
		expect(line.endsWith(t('insights.event.mezzo.moved', 'en').replace('{low}', 'E♭4').replace('{high}', 'G4'))).toBe(true);
	});
	it('the share line sits in the section, leading the first mezzo place, which does not repeat its question (DESK answer 2)', () => {
		const close = [...ACOUSTIC_CLOSE_VOWELS][0];
		const rows: N[] = [{ midi: MEZZO_ZONE.low, vowel: close, held: true, band: 'close' }];
		const p = page(0.4, false, rows);
		const q = t('insights.event.mezzo.question', 'en');
		expect(p.notes).toHaveLength(1);
		expect(p.notes[0].paragraphs).toHaveLength(2);
		expect(runsText(p.notes[0].paragraphs[0])).toContain(q);
		expect(runsText(p.notes[0].paragraphs[1])).not.toContain(q);
		expect(p.budgetSlots).toBe(1);
		const alone = eventPage({ events: { ...run(rows, 'mezzo-soprano'), mezzoShare: null }, language: 'en', barOf: (k) => String(k + 1), commentIds: new Set() });
		expect(runsText(alone.notes[0].paragraphs[0])).toContain(q);
	});
	it('the share line prints from the threshold', () => {
		expect(MEZZO_ZONE_SHARE_THRESHOLD).toBeGreaterThan(0);
		expect(run([{ midi: 40, vowel: 'a' }], 'soprano').mezzoShare).toBeNull();
	});

	it('consolidates the whoop note, and ends the section with the pointer and the pencil', () => {
		const e = run(
			[
				{ midi: 72, vowel: 'a', band: 'crossing' },
				{ midi: 60, vowel: 'a', band: 'open', phrase: 1 },
				{ midi: 72, vowel: 'a', band: 'crossing', phrase: 1 },
			],
			'soprano',
		);
		const p = eventPage({ events: e, language: 'en', barOf: (k) => String(k + 1), commentIds: new Set() });
		expect(p.notes).toHaveLength(1);
		expect(p.notes[0].paragraphs.map(runsText)).toEqual([`${cited("In bars 1 and 3, the pitch reaches the vowel’s first resonance.", 'whoop.treble.fact')} ${cited('What helps the vowel open as the pitch rises?', 'whoop.treble.question')}`]);
		expect(runsText(p.notes[0].close!)).toBe('Explore these questions in your practice and with your teacher. Mark these notes in your score.');
		expect(p.budgetSlots).toBe(0);
	});
	// QUEUE row 130, item D: the question's citation is the fact's, word for word, so it prints once.
	it('item 9 joins the comment at its arrival note, else takes a budget slot', () => {
		const L = COMMENT_DEFAULTS.leapSemitones;
		const e = run([{ midi: 66 - L, vowel: 'a', band: 'open' }, { midi: 66, vowel: 'a', band: 'open', leap: L }], 'soprano');
		const joined = eventPage({ events: e, language: 'en', barOf: (k) => String(k + 1), commentIds: new Set(['e1']) });
		expect(joined.notes).toHaveLength(0);
		expect(runsText(joined.joins.get('e1')!)).toBe(`${cited('This leap crosses a resonance change for the vowel.', 'leap.fact')} What helps the vowel carry across the leap?`);
		const alone = eventPage({ events: e, language: 'en', barOf: (k) => String(k + 1), commentIds: new Set() });
		expect(alone.budgetSlots).toBe(1);
		expect(runsText(alone.notes[0].paragraphs[0])).toBe(`${cited('In bar 2, the leap crosses a resonance change for the vowel.', 'leap.fact')} What helps the vowel carry across the leap?`);
	});
	it('a Q6 topic set to no hides its notes', () => {
		const e = run([{ midi: HANDOFF_SPAN.low, vowel: 'a', held: true, band: 'open' }], 'soprano');
		const p = eventPage({ events: e, language: 'en', barOf: (k) => String(k + 1), commentIds: new Set(), intake: { topics: { passaggi: false } } as never });
		expect(p.notes).toHaveLength(0);
		expect(p.hidden).toBe(1);
	});
});

describe('the citation slots', () => {
	it("each slot is owed, or names rows that exist, and every row's work is registered", () => {
		for (const [slot, rows] of Object.entries(EVENT_CITATIONS) as Array<[EventLine, readonly string[]]>) {
			if (rows.length === 0) expect(OWED_EVENT_CITATIONS[slot], slot).toBeTruthy();
			for (const id of rows) {
				expect(ROWS[id], `${slot}: ${id}`).toBeDefined();
				expect(WORKS[ROWS[id].work], `${slot}: ${id} -> ${ROWS[id].work}`).toBeDefined();
			}
		}
	});
	it("holds Dann's two citation rulings (2026-12-09)", () => {
		const works = (slot: EventLine) => EVENT_CITATIONS[slot].map((id) => ROWS[id].work);
		expect(works('tenorClose.fact')).toEqual(['miller2008']);
		expect(EVENT_CITATIONS['tenorClose.fact'].map((id) => ROWS[id].pages)).toEqual([[70, 70]]);
		expect(works('tenorClose.question')).toEqual(['miller1993', 'miller1993', 'miller1993', 'miller1993']);
		expect(EVENT_CITATIONS['leap.fact'].map((id) => [ROWS[id].work, ROWS[id].pages])).toEqual([['bozeman2010', [295, 295]]]);
		expect(EVENT_CITATIONS['tenorClose.question'].flatMap((id) => ROWS[id].pages ?? [])).not.toContain(48);
		expect(EVENT_CITATIONS['leap.question'].map((id) => [ROWS[id].work, ROWS[id].pages])).toEqual([['bozeman2010', [295, 295]]]);
	});
	it('cites Garnier p. 3778 nowhere, and Henrich 2011 only on the [u] line', () => {
		const all = Object.values(EVENT_CITATIONS).flat();
		expect(all.filter((id) => ROWS[id].work === 'garnier2010' && ROWS[id].pages?.includes(3778))).toEqual([]);
		expect(all.filter((id) => ROWS[id].work === 'henrich2011').map((id) => ROWS[id].pages)).toEqual([[1030, 1031]]);
	});
	it('prints the short citation after its line', () => {
		expect(runsText(shortCitations(EVENT_CITATIONS['leap.question'], 'en'))).toBe('(Bozeman 2010, p.\u00a0295)');
		expect(runsText(shortCitations(EVENT_CITATIONS['tenorClose.question'], 'en'))).toBe('(Miller 1993, pp. 42 and 45 to 47)');
		expect(runsText(shortCitations(EVENT_CITATIONS['handoff.fact'], 'en'))).toBe('(Miller 2008, pp. 70 and 71)');
	});
	it('a locator prints in place of pages', () => {
		const row: CitedRow = { id: 'X', work: Object.values(ROWS)[0].work, pages: null, locator: 'ch. 9, Fig. 9.1', heading: null, quote: null };
		expect(pagesText(row, 'en')).toBe('ch. 9, Fig. 9.1');
		const paged: CitedRow = { ...row, id: 'Y', pages: [12, 12] };
		expect(pagesOf([paged, row], 'en')).toBe('p.\u00a012, ch. 9, Fig. 9.1');
	});
});
