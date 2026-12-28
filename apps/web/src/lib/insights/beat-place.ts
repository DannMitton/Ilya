/**
 * THE BEAT A NOTE STARTS ON, for a finding about one exact moment (Dann 2026-12-28: "by bar and beat or pitch").
 *
 * It counts as the Loupe does (`score/entry.ts`): 6/8 is two beats of a dotted quarter (Dann 2026-09-08), and every
 * metre that is not compound counts its denominator. A note between two beats is "after" the earlier one, whatever its
 * subdivision, so a sixteenth or a triplet has a place too.
 *
 * WHERE THE BEAT COULD BE WRONG, NO BEAT IS NAMED, and the finding keeps its bar alone:
 * - the source states no metre (`TimeSignature.assumed`);
 * - the bar does not add up to its metre, as printed or as a scan misread it;
 * - the metre has one beat in the bar (3/8), where a beat tells the singer nothing.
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
		const unitsPerBeat = isCompound(metre) ? 3 : 1;
		if (metre.beats / unitsPerBeat < 2) return null;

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
