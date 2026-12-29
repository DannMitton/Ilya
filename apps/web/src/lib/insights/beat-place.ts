/**
 * THE BEAT A NOTE STARTS ON, for a finding about one exact moment (Dann 2026-12-28: "by bar and beat or pitch").
 *
 * It counts as the Loupe does (`score/entry.ts`): 6/8 is two beats of a dotted quarter (Dann 2026-09-08), and every
 * metre that is not compound counts its denominator. A note between two beats is "after" the earlier one, whatever its
 * subdivision, so a sixteenth or a triplet has a place too.
 *
 * WHERE THE BEAT COULD BE WRONG, NO BEAT IS NAMED, under any of these:
 * - the source states no metre (`TimeSignature.assumed`);
 * - the bar does not add up to its metre, as printed or as a scan misread it;
 * - the metre is one *Ilya* does not count surely (`namesBeats`): 6/4 may move in dotted halves, and 5/8 or 7/8 in groups
 *   that only the beaming shows. In 3/8 the bar has one beat, which tells the singer nothing.
 * There the finding names the word being sung instead (`word-place.ts`; Dann 2026-12-29 03:00 UTC).
 * A pickup counts back from its barline: the upbeat to a 4/4 song is beat 4. A scan's short first bar names no beat,
 * because a pickup and a bar with a note missed look the same. A scan's bar that adds up and is still misread cannot be
 * told apart here; its beat is the one MELODY draws.
 */
import { isReadScan, type ParsedScore } from '@ilya/score-parser';
import { isCompound, measureFill } from '$lib/score/entry';

export interface BeatPlace {
	/** Counted from 1. */
	beat: number;
	/** The note starts on the beat; false where it starts between this beat and the next. */
	on: boolean;
}

/**
 * The metres whose beat is beyond doubt. RULED (Dann 2026-12-29): 2/4, 3/4, 4/4, 2/2, 3/2, 6/8, 9/8, 12/8, 5/4, and 7/4.
 * DESK, on the same test: 4/2; 15/8, five dotted beats; and 6/16, 9/16, and 12/16, which count as their eighths do. Any
 * other metre names the word: 6/4, 9/4, 8/4, 2/8, 4/8, 5/8, 7/8, 8/8, 5/2, and all with a whole-note or a plain sixteenth beat.
 */
const SURE: Record<number, readonly number[]> = { 2: [2, 3, 4], 4: [2, 3, 4, 5, 7], 8: [6, 9, 12, 15], 16: [6, 9, 12] };
export const namesBeats = (metre: { beats: number; beatType: number }): boolean => SURE[metre.beatType]?.includes(metre.beats) ?? false;

export type BeatOf = (eventId: string) => BeatPlace | null;

const EPS = 1e-9;

/** `score` is the sung score with each bar once (`SungReading.score`), not its performance order, where a repeated bar would be counted twice. */
export function beatPlacer(score: ParsedScore | null): BeatOf {
	if (!score) return () => null;
	const byId = new Map(score.vocalLine.map((e) => [e.id, e]));
	const scan = isReadScan(score);
	return (eventId) => {
		const event = byId.get(eventId);
		const measure = event && score.measures[event.measureIndex];
		const metre = measure?.timeSignature;
		if (!event || !metre || metre.assumed) return null;
		if (!namesBeats(metre)) return null;
		const unitsPerBeat = isCompound(metre) ? 3 : 1;

		const line = score.vocalLine.filter((e) => e.measureIndex === event.measureIndex);
		if (line.some((e) => !(e.duration.fraction?.denominator > 0))) return null;
		// Both are counted in the metre's own units, eighths in 6/8.
		let start = 0;
		const fill = measureFill(line, event.measureIndex, metre);
		if (fill) {
			if (!measure.isPickup || scan || fill.actual > fill.expected) return null;
			start = fill.expected - fill.actual;
		}
		const at = event.rhythmicPosition.fraction;
		const beats = (start + (at.numerator * metre.beatType) / at.denominator) / unitsPerBeat;
		const beat = Math.floor(beats + EPS);
		if (beat < 0 || beat >= metre.beats / unitsPerBeat) return null;
		return { beat: beat + 1, on: Math.abs(beats - beat) < 1e-3 };
	};
}
