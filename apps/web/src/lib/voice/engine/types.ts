/**
 * Capture engine schema.
 *
 * Source of record: shane-extraction-engine-spec_v1_2026-06-09.md §1. These
 * types are STORED, in a singer's voice profile and in the voice file they save:
 * a field may be added as optional, but never renamed, removed, or given a new
 * meaning, and a value no code writes any more must still be readable.
 */

import type { Pitch } from '@ilya/score-parser';

/**
 * The ten Russian sung vowels (Mitton 2020, Fig 4.2).
 *
 * The type is derived from the list, so the two cannot differ. This is Grayson's
 * inventory order, and rows and lists follow it; the order the tour asks for them
 * in is `TOUR_ORDER` (`tour.ts`).
 */
export const VOWELS = ['i', 'e', 'ɪ', 'ɨ', 'ɛ', 'a', 'ɑ', 'ʌ', 'o', 'u'] as const;

export type Vowel = (typeof VOWELS)[number];

/**
 * A per-vowel formant reading with provenance (engine spec v1 §1).
 *
 * Provenance (§A.164): `f1`/`f2` are fry-derived vocal-tract RESONANCE
 * estimates (`fR1`/`fR2` in the Titze-consensus sense), not measured formants.
 * The calibration captures them via vocal fry, whose densely spaced harmonics sample the
 * tract transfer function with minimal source-filter interaction, so the LTAS
 * peaks read the tract's own resonances. The field names stay `f1`/`f2` for
 * continuity; the values are resonances, kept distinct from the sung formant.
 */
export interface CalibratedFormant {
	f1: number; // Hz
	f2?: number; // Hz, optional
	confidence: 'high' | 'medium' | 'low'; // fR1-primary
	f2Quality?: 'clear' | 'marginal' | 'absent'; // fR2 scored separately
	reading: 'captured' | 'estimated' | 'provisional';
	/**
	 * The plausibility guard's verdict (engine-spec amendment, 2026-07-11):
	 * a vowel-aware fR1 window check against Bozeman's published bands (or
	 * the singer's own anchors for the four Bozeman-absent vowels).
	 * Tri-state by ruling: `unchecked` is a valid outcome (window
	 * unavailable), not an error. Orthogonal to `confidence` (signal
	 * quality) by ruling. The verdict describes a reading and never changes
	 * its status or its confidence (Dann 2026-11-13,
	 * `docs/memory/PRODUCT.md`, "ILYA ENCOUNTERS THE VOICE AS IT IS"). Optional:
	 * absent on values predating the guard and on derived/estimated values.
	 */
	plausibility?: 'plausible' | 'implausible' | 'unchecked';
	/**
	 * The singer kept a reading that a note had questioned (Dann, 2026-09-28 15:38
	 * to 15:40). A record of the singer's decision, not a derived value (CONTRACT
	 * §6); the verdict beside it stays as it was. Nothing sets it now, because an
	 * unclear take is never stored (lane 162), but stored voices hold it.
	 */
	plausibilityOverride?: true;
	/**
	 * The singer chose "Use Ilya's estimate for now" for this reading (lane 67, Step 7; Dann 2026-11-13 15:13): [ɨ] only, at the summary,
	 * when a sung [ɨ] sits far from where the singer's [i] and [u] place it. The reading stays stored, and in the take record; `isSung`
	 * (`voice/engine/sung.ts`) returns false for it, so every site (the count, the chart, INSIGHTS, the resolution) shows Ilya's estimate. A fresh take replaces the
	 * reading object, so it carries no mark; an unclear re-take is not stored, so the reading and its mark stay.
	 */
	useEstimate?: true;
	/**
	 * Which picker read this reading's resonances: `path` unless the address said otherwise (the default since lane 64), `shipped` for the picker the app used until then
	 * (`?measure=shipped`), `open` for `?measure=open`. A reading stored before lane 64 and taken by the shipped picker has none: absent still means shipped.
	 * A record of how the reading was taken, never a judgement of it. A reading keeps the field as stored; nothing is re-measured.
	 */
	picker?: 'shipped' | 'open' | 'path';
	/**
	 * Whether the take's noise floor could be measured (`detector.ts`, c8). Like
	 * `unchecked`, `'unmeasured'` is a valid outcome and says nothing against the
	 * reading: a device with a low sample rate has no band to measure it in.
	 * Absent on older and on derived values.
	 */
	noiseFloor?: 'measured' | 'unmeasured';
	/**
	 * N.199 Step 5: what the singer could see while singing this reading: `hidden` (the chart and numbers were hidden) or `zone` (the
	 * chart and its zones were shown; Phase 2 adds `live`). Optional and additive: absent on every reading taken before it, and on
	 * every reading taken by the wheel. A record of how the reading was taken, never a judgement of it.
	 */
	visibility?: 'hidden' | 'zone';
	/**
	 * How many frys this reading is the average of (`combine.ts`). Optional and additive, like `uncertain`: absent on a reading from before a take held two
	 * frys, which rests on one. Such a reading stays as it is; a new take of the vowel replaces it.
	 */
	samples?: number;
	/** The vowel's frys stood apart and no third has settled them (`combine.ts`). The reading is used like any other; the chart marks it. A new take clears it. */
	uncertain?: true;
	source:
		| 'measured-user'
		| 'derived-retracted-i'
		| 'derived-interpolated'
		| 'bozeman-table'
		| 'external-measurement';
}

/**
 * The singer's typed voice characteristics (Kimi's Q5 ruling, 2026-07-13):
 * range, tessitura, and passaggio, captured typed-first through note
 * pickers — the capture machinery exists for verification, not discovery
 * (range extremes sung on demand invite pushing; tessitura is inherently
 * subjective; passaggio is pedagogical knowledge for most trained
 * singers). Every field optional: the wizard phase is skippable and never
 * a gate. `analyzeScore` integration treats incompleteness per dimension —
 * missing range/tessitura yields permissive defaults and an honest
 * "broad analysis" note; passaggio flagging needs BOTH edges, since the zona
 * di passaggio is the span between primo and secondo (§B.3), so a blank or
 * single-edge passaggio simply means no positional passaggio flagging.
 *
 * `Pitch` is the score-parser's canonical spelled pitch (imported at the
 * top of this file), so the picker, the store, and the overlay engine
 * share one representation with no conversion seam.
 */
export interface VoiceCharacteristics {
	/** Lowest comfortable note (typed; optionally sung-verified). */
	rangeLow?: Pitch;
	/** Highest comfortable note (typed; optionally sung-verified). */
	rangeHigh?: Pitch;
	/** Tessitura floor: "where you live, not your edges" (ruled copy). */
	tessituraLow?: Pitch;
	/** Tessitura ceiling. */
	tessituraHigh?: Pitch;
	/** Primo passaggio (lower zona boundary). Positional flagging needs both edges (§B.3). */
	passaggioPrimary?: Pitch;
	/** Secondo passaggio (upper zona boundary); with primo it defines the zona di passaggio. */
	passaggioSecondary?: Pitch;
	/** Provenance of the values as a set (Kimi's ruled vocabulary). */
	source: 'declared-template' | 'manual' | 'sung-verified';
}
