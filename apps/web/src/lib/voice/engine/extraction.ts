/** What a picker returns, whichever of the three read the take: the reading, the evidence for it, and the trace the capture file keeps. */
import type { ClosedPhaseResult } from './closed-phase';

/** What the extractor saw and chose, for the dev-only capture file (`capture-file.ts`). Filled only when passed. */
export interface ExtractTrace {
	prior: [number, number];
	/** Envelope peaks from 150 Hz up, with prominence in dB. */
	envelopePeaks: { f: number; promDb: number }[];
	envelopeF1: number | null;
	closedPhase: ClosedPhaseResult | null;
	/** The closed-phase fR1 before the agreement check, and whether that check set it aside. */
	closedPhaseF1: number | null;
	closedPhaseSetAside: boolean;
	lpc: { f1: number | null; f2: number | null };
	chosen: ExtractResult;
}

/** `evidence` is set by the open picker and `path` by the path picker. */
export interface ExtractResult {
	f1: number | null;
	f2: number | null;
	f2Prom: number;
	method: 'closed-phase' | 'ltas' | 'lpc-fallback' | 'open' | 'path';
	evidence?: OpenEvidence;
	path?: PathEvidence;
}

/** What the open picker saw (`open-extract.ts`). */
export interface OpenEvidence {
	/** Which estimators saw the chosen resonance: both, or the envelope alone. Null when there is no such resonance. */
	fR1: 'both' | 'single' | null;
	fR2: 'both' | 'single' | null;
	/** 3 dB envelope peaks under `PEAK_CEILING`. More than `COMB_MAX` means the envelope shows the source. */
	comb: number;
	/** An envelope peak below the chosen fR1 peak, within `RUNNER_UP_DB` of its prominence. */
	runnerUp: boolean;
	/** The next envelope peak above fR2, and whether a valley deeper than `PROM_DB` and a gap of at least the resolution separate it (R3 resolved). Null when there is none. */
	r3: { f: number; resolved: boolean } | null;
	/** True when a peak above fR2 is not resolved from it: the cluster is merged, so fR2 is no better than marginal. */
	f2Merged: boolean;
	/** The closed phase abstained (too few clean stretches), so there were no poles. */
	closedPhaseAbstained: boolean;
	/** Poles in 150 to 3000 Hz with their bandwidths, and the matched peak for those that qualified. */
	poles: { f: number; bw: number; peak: number | null }[];
}

export type PathCase = 'a' | 'b' | 'c' | 'd';
export type PathReason = 'no-fr1' | 'out-of-range' | 'no-peak';

export interface PathEvidence {
	/** The fR1 cross-check's case: a, closed phase reads and agrees; b, reads and disagrees; c, abstains and the envelope agrees; d, see `reason`. */
	case: PathCase;
	reason?: PathReason;
	/** Whether the path's fR2 was kept (an envelope peak within T2 of it), or the check was off and it was present. */
	fR2Kept: boolean;
	f2Check: boolean;
	/** What the path found, before the cross-check. `ExtractResult.f2` is null when fR2 was not kept. */
	pathF1: number | null;
	pathF2: number | null;
	pathF3: number | null;
	/** The chosen ceiling in Hz, and the ladder with W for each ceiling (null where it was set aside). */
	ceiling: number | null;
	ceilings: number[];
	w: (number | null)[];
	setAside: number;
	frames: number;
	/** Which track gave the fR2 that was kept: 2 (the usual), or 3 when `p3` promoted it; null when fR2 was not kept. */
	fR2Track: 2 | 3 | null;
	/** The winning path's fR1 and fR2 in the first and second half of its frames. */
	halves: { f1: [number | null, number | null]; f2: [number | null, number | null] };
}
