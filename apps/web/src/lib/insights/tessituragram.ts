/**
 * The figure's model: the time each pitch is sung, against the singer's range,
 * passaggi, and the findings.
 */
import { diatonicOf, aggregatePhonation, chooseClefForSpan, pitchToMidi, soundingFromNotation, fractionToNumber, type KeySignature, type ParsedScore, type Pitch, type VocalLineEvent, type VoiceProfileSnapshot } from '@ilya/score-parser';
import { centreOfGravity, cycleDose, halfMassBand, type CentreOfGravity, type CycleDose, type HalfMassBand } from './singing-measures';
import type { PitchSpan, RangeRow, TessituraRow } from './insights';
import type { Finding } from './findings';
import { type SecondsFigure, secondsPerQuaver, wholePercents } from './seconds';
import type { PassaggioZones } from './phonation-section';

export function pitched(score: ParsedScore): Array<VocalLineEvent & { pitch: Pitch }> {
	return score.vocalLine.filter(
		(ev): ev is VocalLineEvent & { pitch: Pitch } => ev.type === 'note' && !!ev.pitch,
	);
}

/**
 * One row of the tessituragram: one SOUNDING pitch, so enharmonic spellings
 * the piece sings share it (r2, `brief-code-tessituragram_r2_2026-09-23.md`
 * §1).
 */
export interface FigureRow {
	midi: number;
	/** Every spelling the vocal line sings at this MIDI number, low letter first. */
	spellings: Pitch[];
	/**
	 * Written time of each spelling, in quaver-equivalents, parallel to `spellings`
	 * (notes as written, repeats not counted: it only picks which spelling names
	 * the row, QUEUE row 43). Absent in a hand-built row: the spellings tie.
	 */
	spellingQuavers?: number[];
	/** Sung time at this pitch, quaver-equivalents, repeats counted. */
	quavers: number;
	/** The findings anchored on this pitch, in the findings list's order. */
	tags: Array<{ measure: string; vowel: string }>;
}

/**
 * The tessituragram, N.123's figure joined to N.127 increment 2's compass
 * stave. Pure data: `PitchSeconds.svelte` only draws it.
 */
export interface TessituragramModel {
	clef: 'treble' | 'bass';
	/** Low to high, sung pitches only. */
	rows: FigureRow[];
	compass: PitchSpan;
	/** The longest bar, whose end carries the axis's only number. */
	longest: { midi: number; quavers: number; share: number; seconds: SecondsFigure | null };
	/** Seconds when the tempo is a point; quavers when it is a range or absent. */
	scale: 'seconds' | 'quavers';
	/** No finding at all: the bars draw quietly. */
	quiet: boolean;
	tessitura: PitchSpan | null;
	passaggio: { primo: Pitch; secondo: Pitch } | null;
	/** The piece's first key signature (lane 82): it spells the semitones PitchSeconds draws between and beyond the sung rows. Absent or null: spelled with no key. */
	key?: KeySignature | null;
	/** Whole percents that sum to 100. Null without both passaggi. */
	zones: PassaggioZones | null;
	/** N.123 part 2: the bracket, "half the singing" (`singing-measures.ts`). */
	halfMass: HalfMassBand | null;
	/** N.123 part 2: the bracket's centre tick. */
	centre: CentreOfGravity | null;
	/** N.123 part 2: the line under the figure. Null without a tempo: the line is omitted. */
	cycles: CycleDose | null;
}

/**
 * The tessituragram's data (N.123 with N.127 increment 2, revised r2).
 *
 * TIME BY SOUNDING PITCH, NAMES BY SPELLING. Each row's time is
 * `aggregatePhonation`'s `byPitch`, keyed by MIDI number, so the bar-reading
 * arbitration and the trust rules are the aggregation's own. The names come
 * from the performance-order vocal line, whose pitches are spelled as the
 * score spells them: every spelling sung at a row's MIDI number names it.
 */
export function tessituragram(
	score: ParsedScore,
	profile: VoiceProfileSnapshot,
	findings: readonly Finding[],
	tessitura: TessituraRow,
	range: RangeRow,
	zones: PassaggioZones | null,
): TessituragramModel | null {
	if (!range.measured) return null;
	const totals = aggregatePhonation(score);
	const total = fractionToNumber(totals.total);
	if (total <= 0) return null;

	const spellings = new Map<number, Pitch[]>();
	const written = new Map<string, number>();
	const spellKey = (p: Pitch) => `${p.step}${p.alter ?? 0}${p.octave}`;
	for (const ev of pitched(score)) {
		const midi = pitchToMidi(ev.pitch);
		const known = spellings.get(midi) ?? [];
		if (!known.some((p) => p.step === ev.pitch.step && (p.alter ?? 0) === (ev.pitch.alter ?? 0) && p.octave === ev.pitch.octave)) {
			known.push(ev.pitch);
		}
		spellings.set(midi, known);
		written.set(spellKey(ev.pitch), (written.get(spellKey(ev.pitch)) ?? 0) + fractionToNumber(soundingFromNotation(ev.duration)) * 8);
	}
	// N.187: a compass end that is a grace note can be spelled (spelling only: no time is added to any figure).
	for (const { pitch } of score.graceNotes ?? []) {
		const known = spellings.get(pitchToMidi(pitch)) ?? [];
		if (!known.some((p) => p.step === pitch.step && (p.alter ?? 0) === (pitch.alter ?? 0) && p.octave === pitch.octave)) known.push(pitch);
		spellings.set(pitchToMidi(pitch), known);
	}

	const rows: FigureRow[] = [...totals.byPitch]
		.map(([midi, q]) => {
			const names = (spellings.get(midi) ?? []).sort((a, b) => diatonicOf(a) - diatonicOf(b));
			return { midi, names, q };
		})
		.map(({ midi, names, q }) => ({
			midi,
			spellings: names,
			spellingQuavers: names.map((p) => written.get(spellKey(p)) ?? 0),
			quavers: fractionToNumber(q),
			tags: findings.filter((f) => pitchToMidi(f.pitch) === midi).map((f) => ({ measure: f.measure, vowel: f.vowel })),
		}))
		.filter((r) => r.quavers > 0)
		.sort((a, b) => a.midi - b.midi);

	// The first longest wins a tie, lowest first, so the pick is deterministic.
	let longest: FigureRow | null = null;
	for (const row of rows) if (!longest || row.quavers > longest.quavers) longest = row;
	if (!longest) return null;

	const pricing = secondsPerQuaver(score);
	const shares = zones ? wholePercents([zones.below, zones.between, zones.above]) : null;
	const typed = profile.range;

	return {
		/* DESK DEFAULT: with no typed range there is no singer to follow, so
		   the clef follows the piece's own compass by the same rule. */
		clef: typed ? chooseClefForSpan(typed.lowest, typed.highest) : chooseClefForSpan(range.measured.low, range.measured.high),
		rows,
		compass: range.measured,
		longest: {
			midi: longest.midi,
			quavers: longest.quavers,
			share: longest.quavers / total,
			seconds: pricing ? pricing.price(longest.quavers) : null,
		},
		scale: pricing && pricing.tempo.provenance !== 'inferred' && pricing.tempo.provenance !== 'estimated' ? 'seconds' : 'quavers',
		quiet: findings.length === 0,
		tessitura: tessitura.measured ? { low: tessitura.measured.low, high: tessitura.measured.high } : null,
		passaggio: profile.passaggio ? { primo: profile.passaggio.primo, secondo: profile.passaggio.secondo } : null,
		key: score.keySignatures[0]?.signature ?? null,
		zones: shares && zones ? { below: shares[0], between: shares[1], above: shares[2] } : null,
		halfMass: halfMassBand(rows),
		centre: centreOfGravity(rows),
		cycles: cycleDose(rows, pricing ? pricing.price : null),
	};
}
