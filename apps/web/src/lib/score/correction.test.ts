/**
 * correction.test.ts — the correction minimum's rules, N.92 first slice.
 *
 * Every case here is one the ship's definition of done or its hard constraints
 * name: a step moves the notehead, a digit sets the base, a dot toggles, a
 * delete removes, and a corrected pitch KEEPS ITS SYLLABLE. The last of those
 * is a constraint rather than a feature, so it is asserted rather than assumed.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
	MusicXmlScoreParser,
	renderAnalyzedStaff,
	type AnalyzedScore,
	type Fraction,
	type NoteBase,
	type Pitch,
	type VocalLineEvent
} from '@ilya/score-parser';
import { parseXml } from './ingestion/mini-dom';
import { t } from '$lib/i18n';
import {
	applyCorrections,
	amendsNote,
	clearCorrection,
	currentDuration,
	currentPitch,
	DIGIT_BASE,
	durationFraction,
	LENGTH_CELLS,
	firstNoteId,
	flatPitch,
	migrateCorrectionIds,
	naturalPitch,
	neighbourId,
	octavePitch,
	orphanIds,
	pitchToMidi,
	semitonePitch,
	sharpPitch,
	stepAllowed,
	stepPitch,
	withCorrection,
	type CorrectionMap
} from './correction';

const P = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter });

function note(
	id: string,
	pitch: Pitch | undefined,
	base: NoteBase = 'quarter',
	dots = 0,
	syllable?: string
): VocalLineEvent {
	const ev: VocalLineEvent = {
		id,
		type: pitch ? 'note' : 'rest',
		measureIndex: 0,
		rhythmicPosition: { fraction: { numerator: 0, denominator: 1 } },
		duration: { base, dots, fraction: durationFraction(base, dots) }
	};
	if (pitch) ev.pitch = pitch;
	if (syllable) {
		ev.syllable = {
			id: `${id}-syl`,
			text: syllable,
			type: 'whole',
			verseNumber: 1,
			wordContext: syllable
		};
	}
	return ev;
}

describe('N.92 pitch operations', () => {
	it('steps one diatonic step and keeps the accidental, so F sharp goes to G sharp', () => {
		expect(stepPitch(P('F', 4, 1), 1)).toEqual(P('G', 4, 1));
	});

	it('carries the octave across the B to C boundary in both directions', () => {
		expect(stepPitch(P('B', 4), 1)).toEqual(P('C', 5));
		expect(stepPitch(P('C', 5), -1)).toEqual(P('B', 4));
	});

	it('moves an octave without touching the spelling', () => {
		expect(octavePitch(P('E', 3, -1), 1)).toEqual(P('E', 4, -1));
		expect(octavePitch(P('E', 3, -1), -1)).toEqual(P('E', 2, -1));
	});

	it('spells a semitone with the app own speller, sharps where nothing says otherwise', () => {
		// With no key and no previous note the policy takes the sharp side, so
		// down from D natural is C sharp. Asserted so the choice is visible.
		expect(semitonePitch(P('D', 4), -1)).toEqual(P('C', 4, 1));
		expect(semitonePitch(P('C', 4, 1), 1)).toEqual(P('D', 4));
	});

	/* N.92 slice 2, and the case Dann ruled from: a nudge in a flat key must
	   land on the note the page would print. */
	it('nudges to the flat side in a flat key, so D down in E flat major is D flat', () => {
		expect(semitonePitch(P('D', 4), -1, { key: { fifths: -3 } })).toEqual(P('D', 4, -1));
	});

	it('nudges to the sharp side in a sharp key', () => {
		expect(semitonePitch(P('G', 4), 1, { key: { fifths: 2 } })).toEqual(P('G', 4, 1));
	});
});

/* THE PITCH LIMITS, C1 AND C7, ratified by Dann 2026-09-27 21:26
   (calm-loupe slice 5). */
describe('pitch limits', () => {
	it('lets a step land on C1 and on C7, and not past either', () => {
		expect(stepAllowed(P('D', 1), stepPitch(P('D', 1), -1))).toBe(true);
		expect(stepAllowed(P('C', 1), stepPitch(P('C', 1), -1))).toBe(false);
		expect(stepAllowed(P('B', 6), stepPitch(P('B', 6), 1))).toBe(true);
		expect(stepAllowed(P('C', 7), stepPitch(P('C', 7), 1))).toBe(false);
	});

	it('bounds the octave and the semitone the same way', () => {
		expect(stepAllowed(P('C', 2), octavePitch(P('C', 2), -1))).toBe(true);
		expect(stepAllowed(P('B', 1), octavePitch(P('B', 1), -1))).toBe(false);
		expect(stepAllowed(P('C', 7), semitonePitch(P('C', 7), 1))).toBe(false);
		expect(stepAllowed(P('C', 1, 1), semitonePitch(P('C', 1, 1), -1))).toBe(true);
	});

	it('reads the sounding pitch, so B sharp 0 is C1 and inside', () => {
		expect(stepAllowed(P('C', 1), P('B', 0, 1))).toBe(true);
		expect(stepAllowed(P('B', 6), P('C', 7, 1))).toBe(false);
	});

	it('lets a note read outside the limits step back toward them, never further out', () => {
		expect(stepAllowed(P('E', 0), P('F', 0))).toBe(true);
		expect(stepAllowed(P('E', 0), P('D', 0))).toBe(false);
		expect(stepAllowed(P('E', 8), P('D', 8))).toBe(true);
		expect(stepAllowed(P('E', 8), P('F', 8))).toBe(false);
	});
});

/**
 * THE ACCIDENTAL VERBS (N.92 slice 2, ruled by Dann 2026-08-24). Cumulative,
 * two clicks reach doubles, a third does nothing, and natural resets.
 */
describe('N.92 accidental verbs', () => {
	it('lowers the spelling one degree per click, B to B flat to B double flat', () => {
		const b = P('B', 4);
		const bFlat = flatPitch(b);
		expect(bFlat).toEqual(P('B', 4, -1));
		expect(flatPitch(bFlat)).toEqual(P('B', 4, -2));
	});

	it('raises the spelling one degree per click, F to F sharp to F double sharp', () => {
		const f = P('F', 4);
		const fSharp = sharpPitch(f);
		expect(fSharp).toEqual(P('F', 4, 1));
		expect(sharpPitch(fSharp)).toEqual(P('F', 4, 2));
	});

	it('caps at a double, so a third click in the same direction does nothing', () => {
		const doubleFlat = P('B', 4, -2);
		expect(flatPitch(doubleFlat)).toBe(doubleFlat);
		const doubleSharp = P('F', 4, 2);
		expect(sharpPitch(doubleSharp)).toBe(doubleSharp);
	});

	it('resets to the plain letter on natural, from either side', () => {
		expect(naturalPitch(P('B', 4, -2))).toEqual(P('B', 4));
		expect(naturalPitch(P('F', 4, 2))).toEqual(P('F', 4));
		// Already plain: the same object, so nothing is recorded.
		const plain = P('G', 4);
		expect(naturalPitch(plain)).toBe(plain);
	});

	it('crosses a verb with a nudge and back, and the note is where it started', () => {
		// Flat then sharp returns the spelling, and the sound follows it.
		expect(sharpPitch(flatPitch(P('B', 4)))).toEqual(P('B', 4));
	});

	it('never moves the letter or the octave, so sound follows spelling', () => {
		const b = P('B', 4);
		expect(pitchToMidi(b) - pitchToMidi(flatPitch(b))).toBe(1);
		expect(flatPitch(b).step).toBe('B');
		expect(flatPitch(b).octave).toBe(4);
	});
});

describe('N.92 durations', () => {
	it('maps Finale digits to bases', () => {
		expect(DIGIT_BASE['3']).toBe('16th');
		expect(DIGIT_BASE['4']).toBe('eighth');
		expect(DIGIT_BASE['5']).toBe('quarter');
		expect(DIGIT_BASE['6']).toBe('half');
		expect(DIGIT_BASE['7']).toBe('whole');
	});

	it('maps 2 to a 32nd and 1 to a 64th, as Finale does (N.183)', () => {
		expect(DIGIT_BASE['2']).toBe('32nd');
		expect(DIGIT_BASE['1']).toBe('64th');
		expect(Object.keys(DIGIT_BASE).sort()).toEqual(['1', '2', '3', '4', '5', '6', '7']);
	});

	it('offers seven lengths on touch, 64th to whole, each a digit\u2019s length with its word (N.183)', () => {
		expect(LENGTH_CELLS.map((c) => c.base)).toEqual(['64th', '32nd', '16th', 'eighth', 'quarter', 'half', 'whole']);
		expect(LENGTH_CELLS.map((c) => c.base)).toEqual(['1', '2', '3', '4', '5', '6', '7'].map((d) => DIGIT_BASE[d]));
		expect(LENGTH_CELLS[0]).toMatchObject({ glyph: '\uE1DD', key: 'correct.len64th' });
		expect(LENGTH_CELLS[1]).toMatchObject({ glyph: '\uE1DB', key: 'correct.len32nd' });
		for (const c of LENGTH_CELLS) {
			expect(t(c.key, 'en'), c.key).not.toMatch(/MISSING/);
			expect(t(c.key, 'fr'), c.key).not.toMatch(/MISSING/);
		}
		expect([t('correct.len32nd', 'en'), t('correct.len32nd', 'fr'), t('correct.len64th', 'en'), t('correct.len64th', 'fr')]).toEqual(['Thirty-second', 'Triple croche', 'Sixty-fourth', 'Quadruple croche']);
		expect(durationFraction('32nd', 0)).toEqual({ numerator: 1, denominator: 32 });
		expect(durationFraction('64th', 1)).toEqual({ numerator: 3, denominator: 128 });
	});

	it('computes a dotted length as half again, reduced', () => {
		expect(durationFraction('quarter', 0)).toEqual({ numerator: 1, denominator: 4 });
		expect(durationFraction('quarter', 1)).toEqual({ numerator: 3, denominator: 8 });
		expect(durationFraction('quarter', 2)).toEqual({ numerator: 7, denominator: 16 });
		expect(durationFraction('whole', 1)).toEqual({ numerator: 3, denominator: 2 });
	});
});

describe('N.92 the correction map', () => {
	it('folds a second change into the same note without losing the first', () => {
		let m: CorrectionMap = {};
		m = withCorrection(m, 'a', { pitch: P('G', 4) });
		m = withCorrection(m, 'a', { base: 'half' });
		expect(m.a).toEqual({ pitch: P('G', 4), base: 'half' });
	});

	it('drops an entry that ends up saying nothing, so an undone edit stores nothing', () => {
		let m: CorrectionMap = withCorrection({}, 'a', { pitch: P('G', 4) });
		expect(Object.keys(m)).toEqual(['a']);
		m = withCorrection(m, 'a', { pitch: undefined });
		expect(m).toEqual({});
	});

	it('clears a whole correction back to what the reader read', () => {
		const m = withCorrection({}, 'a', { deleted: true });
		expect(clearCorrection(m, 'a')).toEqual({});
		expect(clearCorrection({}, 'missing')).toEqual({});
	});

	it('reports the current pitch and duration with the correction folded in', () => {
		const ev = note('a', P('F', 4), 'quarter', 0);
		const m = withCorrection({}, 'a', { pitch: P('G', 4), base: 'half', dots: 1 });
		expect(currentPitch(ev, m)).toEqual(P('G', 4));
		expect(currentDuration(ev, m)).toEqual({ base: 'half', dots: 1 });
		expect(currentPitch(ev, {})).toEqual(P('F', 4));
		expect(currentDuration(ev, {})).toEqual({ base: 'quarter', dots: 0 });
	});
});

describe('N.92 applying corrections to the line', () => {
	const line = [
		note('a', P('F', 4), 'quarter', 0, 'Ком'),
		note('r1', undefined),
		note('b', P('G', 4), 'eighth', 0, 'нат'),
		note('c', P('A', 4), 'eighth', 0, 'ка')
	];

	it('returns the identical array where nothing is corrected', () => {
		expect(applyCorrections(line, {})).toBe(line);
	});

	it('KEEPS THE ATTACHED SYLLABLE through a pitch change, which is the constraint', () => {
		const out = applyCorrections(line, { a: { pitch: P('E', 4) } });
		expect(out[0].pitch).toEqual(P('E', 4));
		expect(out[0].syllable?.text).toBe('Ком');
		expect(out[0].id).toBe('a');
	});

	it('recomputes the sounding fraction when the base or dots move', () => {
		const out = applyCorrections(line, { a: { base: 'half', dots: 1 } });
		expect(out[0].duration).toEqual({
			base: 'half',
			dots: 1,
			fraction: { numerator: 3, denominator: 4 }
		});
	});

	it('removes a deleted note and leaves every other event alone', () => {
		const out = applyCorrections(line, { b: { deleted: true } });
		expect(out.map((e) => e.id)).toEqual(['a', 'r1', 'c']);
	});

	it('does not mutate the events it was given', () => {
		const before = JSON.stringify(line);
		applyCorrections(line, { a: { pitch: P('E', 4), base: 'whole' } });
		expect(JSON.stringify(line)).toBe(before);
	});

	/* N.92 slice 2. THE HAND SPELLING ALWAYS WINS. A singer who wrote G flat in
	   D major, a key whose own spelling of that sound is F sharp, keeps the G
	   flat: the policy is consulted when a nudge has to choose a spelling, and
	   never afterwards. Both the reading and the applied line are asserted,
	   because those are the two places a re-spelling could creep in. */
	it('keeps a hand spelling the policy would have spelled the other way', () => {
		const gFlat = P('G', 4, -1);
		const map: CorrectionMap = { b: { pitch: gFlat } };
		// The policy, asked the same question, says F sharp in D major.
		expect(semitonePitch(P('G', 4), -1, { key: { fifths: 2 } })).toEqual(P('F', 4, 1));
		expect(currentPitch(line[2], map)).toEqual(gFlat);
		expect(applyCorrections(line, map)[2].pitch).toEqual(gFlat);
	});

	it('leaves a tuplet fraction to the parser rather than inventing arithmetic', () => {
		const t: VocalLineEvent = {
			...note('t', P('C', 4), 'eighth', 0),
			duration: {
				base: 'eighth',
				dots: 0,
				tuplet: { actualNotes: 3, normalNotes: 2, normalType: 'eighth' },
				fraction: { numerator: 1, denominator: 12 }
			}
		};
		const out = applyCorrections([t], { t: { base: 'quarter' } });
		expect(out[0].duration.base).toBe('quarter');
		expect(out[0].duration.fraction).toEqual({ numerator: 1, denominator: 12 });
	});
});

describe('N.92 moving along the line', () => {
	const line = [
		note('a', P('F', 4)),
		note('r1', undefined),
		note('b', P('G', 4)),
		note('c', P('A', 4))
	];

	it('skips rests', () => {
		expect(neighbourId(line, {}, 'a', 1)).toBe('b');
		expect(neighbourId(line, {}, 'b', -1)).toBe('a');
	});

	it('skips a note already deleted', () => {
		expect(neighbourId(line, { b: { deleted: true } }, 'a', 1)).toBe('c');
	});

	it('stops at both ends rather than wrapping', () => {
		expect(neighbourId(line, {}, 'a', -1)).toBeNull();
		expect(neighbourId(line, {}, 'c', 1)).toBeNull();
	});

	it('returns null for an id the line does not carry', () => {
		expect(neighbourId(line, {}, 'nope', 1)).toBeNull();
	});

	it('finds the first selectable note, skipping rests and deletions', () => {
		expect(firstNoteId(line, {})).toBe('a');
		expect(firstNoteId(line, { a: { deleted: true } })).toBe('b');
		expect(firstNoteId([note('r', undefined)], {})).toBeNull();
	});
});

/**
 * N.97. The id re-key, its migration, and the thing the whole re-key exists to
 * protect: a correction on a note must survive the removal of an earlier event
 * in its own measure.
 */
describe('N.97 the correction id migration', () => {
	it('strips the two onset segments from an old id', () => {
		expect(migrateCorrectionIds({ 'r3-1-4-1408': { dots: 1 } })).toEqual({
			'r3-1408': { dots: 1 }
		});
	});

	it('strips an abstained onset, which the reader wrote as na-na', () => {
		expect(migrateCorrectionIds({ 'r0-na-na-560': { deleted: true } })).toEqual({
			'r0-560': { deleted: true }
		});
	});

	it('leaves an already-migrated id alone, so a second run changes nothing', () => {
		const once = migrateCorrectionIds({ 'r3-1-4-1408': { dots: 1 }, 'r0-na-na-560': { deleted: true } });
		expect(migrateCorrectionIds(once)).toEqual(once);
		// And a third, because idempotence is the property, not the second run.
		expect(migrateCorrectionIds(migrateCorrectionIds(once))).toEqual(once);
	});

	it('leaves a file’s own four-part note id alone, so a correction to that note survives a reload', () => {
		const map: CorrectionMap = { 'P1-m3-v1-n2': { dots: 1 }, 'note-1-2-3': { deleted: true }, 'r3-a-4-9': { dots: 1 } };
		expect(migrateCorrectionIds(map)).toBe(map);
	});

	it('leaves a collision-suffixed new id alone, three segments and all', () => {
		const map: CorrectionMap = { 'r2-804-2': { base: 'half' }, 'r2-804-3': { base: 'whole' } };
		expect(migrateCorrectionIds(map)).toBe(map);
	});

	it('migrates a mixed map, old entries and new side by side', () => {
		expect(migrateCorrectionIds({ 'r1-0-1-515': { deleted: true }, 'r1-1266': { dots: 1 } })).toEqual({
			'r1-515': { deleted: true },
			'r1-1266': { dots: 1 }
		});
	});

	it('gives the first entry the id on a post-strip collision, and orphans the rest', () => {
		// Two old ids in one measure at one x: only their onsets differed, so
		// they strip to the same new id. First written wins.
		const migrated = migrateCorrectionIds({
			'r4-0-1-796': { base: 'half' },
			'r4-1-4-796': { base: 'whole' }
		});
		expect(migrated).toEqual({ 'r4-796': { base: 'half' } });
	});

	it('returns the same object where nothing needed migrating, so no reactive churn', () => {
		const map: CorrectionMap = { 'r1-1266': { dots: 1 } };
		expect(migrateCorrectionIds(map)).toBe(map);
		const empty: CorrectionMap = {};
		expect(migrateCorrectionIds(empty)).toBe(empty);
	});
});

describe('N.97 orphaned corrections are counted, never silent', () => {
	const line = [note('r0-1266', P('E', 4)), note('r0-1408', P('F', 4))];

	it('counts nothing where every correction lands', () => {
		expect(orphanIds(line, { 'r0-1266': { dots: 1 } })).toEqual([]);
	});

	it('names the corrections the current read no longer carries', () => {
		expect(orphanIds(line, { 'r0-1266': { dots: 1 }, 'r0-9999': { deleted: true } })).toEqual([
			'r0-9999'
		]);
	});

	it('counts a deletion whose target is gone, because that instruction did not land', () => {
		expect(orphanIds(line, { 'r0-515': { deleted: true } })).toEqual(['r0-515']);
	});

	it('costs nothing on a score with no corrections', () => {
		expect(orphanIds(line, {})).toEqual([]);
	});
});

describe('N.97 a correction survives the removal of an earlier event in its measure', () => {
	// Measure 0 as the reader emitted it BEFORE N.97 masked the clef and key
	// ink: two false positives on the G clef and the two sharps, at x 515 and
	// 560, then three real notes. Under the old scheme the ids carried the
	// running onset, so the third real note's id was r0-1-2-1734.
	const singerCorrected = 'r0-1734';

	const afterMasking: VocalLineEvent[] = [
		note('r0-1266', P('E', 4)),
		note('r0-1408', P('F', 4)),
		note('r0-1734', P('G', 4))
	];

	it('lands on the same note after two false positives are removed', () => {
		// The correction was made on the third note when the line still carried
		// the two false positives. x does not move when a neighbour is removed,
		// so the id is the same string on both sides of the removal.
		const map: CorrectionMap = { [singerCorrected]: { base: 'half' } };
		expect(orphanIds(afterMasking, map)).toEqual([]);
		const corrected = applyCorrections(afterMasking, map);
		expect(corrected[2].duration.base).toBe('half');
		expect(corrected[2].id).toBe('r0-1734');
	});

	it('would have been orphaned under the old onset-bearing id', () => {
		// The same correction stored the old way. Every onset after a removed
		// event shifts, so the id it names is not the id the re-read produced.
		// This is the defect the re-key exists to remove, asserted rather than
		// asserted-about.
		const old: CorrectionMap = { 'r0-1-2-1734': { base: 'half' } };
		expect(orphanIds(afterMasking, old)).toEqual(['r0-1-2-1734']);
		// And the migration is what rescues it.
		expect(orphanIds(afterMasking, migrateCorrectionIds(old))).toEqual([]);
	});
});

/* N.128. THE RULE, NOT THE SYMPTOM. A note's beat is where the durations
   before it in its measure put it. A duration correction moves every later
   note of that measure, and the renderer's beam groups read that onset
   (`staff-renderer.ts`, the beam pass's group key), so an onset the correction
   left behind groups a note by a beat it no longer stands on. */
describe('N.128 a corrected duration moves the notes after it in its measure', () => {
	const at = (ev: VocalLineEvent, num: number, den: number, measureIndex = 0): VocalLineEvent => ({
		...ev,
		measureIndex,
		rhythmicPosition: { fraction: { numerator: num, denominator: den } }
	});
	const onsets = (line: VocalLineEvent[]): Fraction[] => line.map((e) => e.rhythmicPosition.fraction);
	const f = (numerator: number, denominator: number): Fraction => ({ numerator, denominator });

	// Measure 1 of the engraved Sunless no. 1 in miniature: two quarters and
	// an eighth, as the file spells them, then an eighth rest.
	const bar = [
		at(note('тес', P('F', 4), 'quarter'), 0, 1),
		at(note('на', P('E', 4), 'quarter'), 1, 4),
		at(note('я', P('E', 4), 'eighth'), 1, 2),
		at(note('r', undefined, 'eighth'), 5, 8)
	];

	it('puts each note after a lengthened first note where the durations say it is', () => {
		const out = applyCorrections(bar, { тес: { dots: 1 }, на: { base: 'eighth' } });
		expect(onsets(out)).toEqual([f(0, 1), f(3, 8), f(1, 2), f(5, 8)]);
	});

	it('moves the later notes when only the first one changes', () => {
		const out = applyCorrections(bar, { тес: { base: 'half' } });
		expect(onsets(out)).toEqual([f(0, 1), f(1, 2), f(3, 4), f(7, 8)]);
	});

	it('closes the space a deleted note held', () => {
		const out = applyCorrections(bar, { на: { deleted: true } });
		expect(onsets(out)).toEqual([f(0, 1), f(1, 4), f(3, 8)]);
	});

	it('opens space for an entry, and seats the entry at the end of a corrected anchor', () => {
		const out = applyCorrections(bar, {
			тес: { dots: 1 },
			'hand:1': { entered: { after: 'тес' }, base: 'eighth', pitch: P('G', 4) }
		});
		expect(out.map((e) => e.id)).toEqual(['тес', 'hand:1', 'на', 'я', 'r']);
		expect(onsets(out)).toEqual([f(0, 1), f(3, 8), f(1, 2), f(3, 4), f(7, 8)]);
	});

	it('keeps a gap the source left, so only the correction moves anything', () => {
		// A `<forward>` of an eighth between the first and second notes.
		const gapped = [at(bar[0], 0, 1), at(bar[1], 3, 8), at(bar[2], 5, 8)];
		const out = applyCorrections(gapped, { тес: { dots: 1 } });
		expect(onsets(out)).toEqual([f(0, 1), f(1, 2), f(3, 4)]);
	});

	it('leaves every other measure exactly as the reader read it', () => {
		const next = at(note('ти', P('D', 4)), 0, 1, 1);
		const line = [...bar, next];
		const out = applyCorrections(line, { тес: { base: 'half' } });
		expect(out[4]).toBe(next);
	});

	/* THE PAGE ITSELF. Dann's two corrections on the engraved Sunless no. 1,
	   measured on his page 2026-09-12: `тес` is a plain quarter in the file and
	   a dotted quarter on the page, and `на` a quarter in the file and an
	   eighth on the page. After them « на–я » in measure 1 and « ла–я » in
	   measure 2 are the same figure on the same beat, so the page must mark
	   them the same way: two beams, one each. */
	it('marks « на–я » and « ла–я » in system 1 of Sunless no. 1 the same way', async () => {
		const xml = readFileSync(
			fileURLToPath(new URL('./ingestion/fixtures/sunless-01-engraved.musicxml', import.meta.url)),
			'utf8'
		);
		const { score } = await new MusicXmlScoreParser().parse({
			format: 'musicxml',
			data: parseXml(xml) as unknown as Document,
			sourcePath: 'sunless-01-engraved.musicxml'
		});
		// Found by syllable and measure, never by id: an id names the onset the
		// file gave, not the one the page draws.
		const inMeasure = (mi: number, text: string) => {
			const ev = score.vocalLine.find((e) => e.measureIndex === mi && e.syllable?.text === text);
			if (!ev) throw new Error(`no « ${text} » in measure ${mi}`);
			return ev;
		};
		const map: CorrectionMap = {
			[inMeasure(1, 'тес').id]: { dots: 1 },
			[inMeasure(1, 'на').id]: { base: 'eighth' }
		};
		const line = applyCorrections(score.vocalLine, map).filter(
			(e) => e.measureIndex === 1 || e.measureIndex === 2
		);
		const svg = renderAnalyzedStaff(
			{ ...score, vocalLine: line },
			{ events: {} } as unknown as AnalyzedScore,
			{ clef: 'treble' }
		);
		expect((svg.match(/data-beam-level="1"/g) ?? []).length).toBe(2);
	});
});

describe('the barline and time signature marks (QUEUE row 138)', () => {
	it('a record holding only a barline is not pruned', () => {
		const map = withCorrection({}, 'a', { barline: 'before' });
		expect(map).toEqual({ a: { barline: 'before' } });
	});
	it('a record holding only a time signature is not pruned', () => {
		const ts = { beats: 3, beatType: 4, through: 'end' as const };
		expect(withCorrection({}, 'a', { timeSignature: ts })).toEqual({ a: { timeSignature: ts } });
	});
	it('a note nudged and nudged back leaves no record, but one carrying a mark keeps the mark', () => {
		let map = withCorrection({}, 'a', { barline: 'none' });
		map = withCorrection(map, 'a', { dots: 1 });
		map = withCorrection(map, 'a', { dots: undefined });
		expect(map).toEqual({ a: { barline: 'none', dots: undefined } });
	});
	it('restoring the note keeps the bar\'s own marks', () => {
		const map = { a: { dots: 1, base: 'half' as const, barline: 'before' as const } };
		expect(clearCorrection(map, 'a')).toEqual({ a: { barline: 'before' } });
		expect(clearCorrection({ a: { dots: 1 } }, 'a')).toEqual({});
	});
	it('amendsNote says whether a record touches the note beyond the bar\'s marks', () => {
		expect(amendsNote({ barline: 'before' })).toBe(false);
		expect(amendsNote({ barline: 'before', dots: 1 })).toBe(true);
		expect(amendsNote(undefined)).toBe(false);
	});
});

describe('two notes the singer entered in one gap', () => {
	const line = [note('a', P('C', 4)), note('b', P('D', 4))];
	const first = { entered: { after: 'a' }, base: 'quarter' as NoteBase, pitch: P('E', 4) };
	const second = { entered: { after: 'hand:1' }, base: 'quarter' as NoteBase, pitch: P('F', 4) };
	const ids = (m: CorrectionMap) => applyCorrections(line, m).map((e) => e.id);

	it('with the first deleted, the second still stands', () => {
		const m: CorrectionMap = { 'hand:1': first, 'hand:2': second };
		expect(ids(m)).toEqual(['a', 'hand:1', 'hand:2', 'b']);
		expect(ids(withCorrection(m, 'hand:1', { deleted: true }))).toEqual(['a', 'hand:2', 'b']);
	});
	it('with the note they hang on deleted too, the second stands where they were', () => {
		expect(ids({ a: { deleted: true }, 'hand:1': { ...first, deleted: true }, 'hand:2': second })).toEqual(['hand:2', 'b']);
	});
});

describe('an entry made after a read grace note, when its principal is gone', () => {
	/* a, b, c in one measure; `b~g1` is a read grace note leaning on b, and
	   `hand:1` is a note the singer entered after it. */
	const line = [note('a', P('C', 4)), note('b', P('D', 4)), note('c', P('E', 4))];
	const graces = [{ id: 'b~g1', principalId: 'b', pitch: P('C', 4), base: 'eighth' as NoteBase }];
	const entry = { entered: { after: 'b~g1' }, base: 'quarter' as NoteBase, pitch: P('F', 4) };
	const ids = (l: VocalLineEvent[]) => l.map((e) => e.id);

	// Characterization: these held before the repair and hold after it.
	it('while the principal stands, the entry sits before it', () => {
		expect(ids(applyCorrections(line, { 'hand:1': entry }, graces))).toEqual(['a', 'hand:1', 'b', 'c']);
	});
	it('a note entered after the principal itself still stands where the principal was, when the principal is deleted', () => {
		const m: CorrectionMap = { b: { deleted: true }, 'hand:2': { entered: { after: 'b' }, base: 'quarter', pitch: P('G', 4) } };
		expect(ids(applyCorrections(line, m, graces))).toEqual(['a', 'hand:2', 'c']);
	});
	it('with the grace note itself deleted, its entry still stands, whether or not the principal does (row 231)', () => {
		expect(ids(applyCorrections(line, { 'b~g1': { deleted: true }, 'hand:1': entry }, graces))).toEqual(['a', 'hand:1', 'b', 'c']);
		const m: CorrectionMap = { b: { deleted: true }, 'b~g1': { deleted: true }, 'hand:1': entry };
		expect(ids(applyCorrections(line, m, graces))).toEqual(['a', 'hand:1', 'c']);
	});
	it('with the grace note made a full note, its entry stands after it', () => {
		expect(ids(applyCorrections(line, { 'b~g1': { grace: 'none' }, 'hand:1': entry }, graces))).toEqual(['a', 'b~g1', 'hand:1', 'b', 'c']);
	});
	it('a grace note made full whose principal, the last note, is deleted closes the line', () => {
		const onLast = [{ ...graces[0], id: 'c~g1', principalId: 'c' }];
		expect(ids(applyCorrections(line, { c: { deleted: true }, 'c~g1': { grace: 'none' } }, onLast))).toEqual(['a', 'b', 'c~g1']);
	});

	// The defect: before the repair this read ['a', 'c'], with no orphan.
	it('with the principal deleted, the entry still stands, and is not an orphan', () => {
		const m: CorrectionMap = { b: { deleted: true }, 'hand:1': entry };
		const out = applyCorrections(line, m, graces);
		expect(ids(out)).toEqual(['a', 'hand:1', 'c']);
		// `orphanIds` never reported it (a grace id is live); the line now draws it as well.
		expect(orphanIds(out, m, ['b~g1'])).not.toContain('hand:1');
	});
	it('with the principal made a grace note, the entry still stands', () => {
		const m: CorrectionMap = { b: { grace: { slash: true } }, 'hand:1': entry };
		expect(ids(applyCorrections(line, m, graces))).toEqual(['a', 'hand:1', 'c']);
	});
	it('an after-grace entry stands after the entries that hang on a deleted principal', () => {
		const after = [{ id: 'b~a1', principalId: 'b', after: true as const, pitch: P('A', 4), base: 'eighth' as NoteBase }];
		const m: CorrectionMap = {
			b: { deleted: true },
			'hand:1': { entered: { after: 'b~a1' }, base: 'quarter', pitch: P('F', 4) },
			'hand:2': { entered: { after: 'b' }, base: 'quarter', pitch: P('G', 4) }
		};
		expect(ids(applyCorrections(line, m, after))).toEqual(['a', 'hand:2', 'hand:1', 'c']);
	});
});
