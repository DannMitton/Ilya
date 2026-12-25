/**
 * Capture engine schema.
 *
 * Source of record: shane-extraction-engine-spec_v1_2026-06-09.md §1. These
 * types are shared by the calibration UI now and the analytical engine later,
 * so they live at the engine boundary rather than inside the capture component.
 */

import type { Pitch } from '@ilya/score-parser';

/**
 * The ten Russian sung vowels (Mitton 2020, Fig 4.2).
 *
 * N.115 MADE THE LIST A VALUE AND DERIVED THE TYPE FROM IT. Score markup's
 * closed state line reads "Voice: Dann · 10 of 10", and the denominator is
 * "how many vowels there are to sample". That number existed only inside
 * `CalibrationWizard.svelte`, as `ALL_VOWELS.length`; reading it from there
 * would make the drawer's state line depend on the ritual's own queue, which
 * is the wizard's to reorder. The ten belong to the domain, so they live where
 * the type is declared.
 *
 * THE WIZARD IS NOT REWIRED. Its `DEFAULT_VOWELS` and `CHALLENGING_VOWELS`
 * keep their own order, which drives the roster and the summary's invitation; this array
 * is the type's order and is only ever counted, never walked for display.
 */
export const VOWELS = ['i', 'e', 'ɪ', 'ɨ', 'ɛ', 'a', 'ɑ', 'ʌ', 'o', 'u'] as const;

export type Vowel = (typeof VOWELS)[number];

/**
 * Voice type is a routing key to Bozeman value-sets and type-aware logic, not a
 * label imposed on the singer. The exact bucket set is settled with the
 * voice-type and synthesis work; left open here rather than guessed.
 */
export type VoiceType = string;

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
	 * `docs/memory/PRODUCT.md:1269-1270`). Optional:
	 * absent on values predating the guard and on derived/estimated values.
	 */
	plausibility?: 'plausible' | 'implausible' | 'unchecked';
	/**
	 * The singer kept a reading (Dann, 2026-09-28 15:38 to 15:40,
	 * `brief-code-voice-intake-order-and-keep-reading_r1`, which first kept a
	 * reading the guard judged implausible; since lane 67 the summary's note is on
	 * an unstable take, `outside.ts`, and Keep quiets it). The field keeps its
	 * name and now means "kept". A record of the singer's decision, not a derived
	 * value (CONTRACT §6). The verdict, where one is stored, stays as it was, so
	 * the record keeps both facts. A re-take is a new reading and carries no flag.
	 */
	plausibilityOverride?: true;
	/**
	 * The singer chose "Use Ilya's estimate for now" for this reading (lane 67, Step 7; Dann 2026-11-13 15:13, `docs/memory/OPEN.md:3800`): [ɨ] only, at the summary,
	 * when a sung [ɨ] sits far from where the singer's [i] and [u] place it (`voice/engine/divergence.ts`). The reading stays stored, and in the take record; `isSung`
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
	 * Whether the room's noise floor could be measured for this sample (item
	 * 1.4b; engine spec §3's c8 condition, `detector.ts`).
	 *
	 * Follows the `plausibility` precedent above exactly, and for the same
	 * reason: `'unmeasured'` is a valid outcome, not an error, and it is
	 * ORTHOGONAL to both `confidence` and `reading`. We can hear the singer
	 * perfectly and still be unable to measure their room, which happens on any
	 * device whose sample rate collapses the detector's noise band. Recording
	 * it separately is what stops an unmeasurable floor from being reported to
	 * a singer as a fault in their voice.
	 *
	 * Optional: absent on values predating item 1.4b, and on derived or
	 * estimated values, which were never measured in a room at all.
	 */
	noiseFloor?: 'measured' | 'unmeasured';
	/**
	 * N.199 Step 5: what the singer could see while singing this reading: `hidden` (the chart and numbers were hidden) or `zone` (the
	 * chart and its zones were shown; Phase 2 adds `live`). Optional and additive: absent on every reading taken before it, and on
	 * every reading taken by the wheel. A record of how the reading was taken, never a judgement of it.
	 */
	visibility?: 'hidden' | 'zone';
	/**
	 * How many clear fry samples this reading is the middle of (`combine.ts`): 2 or 3. Optional and additive: absent on every reading taken before a take
	 * held three samples, which rests on one. Such a reading stays as it is; a new take of the vowel replaces it.
	 */
	samples?: number;
	source:
		| 'measured-user'
		| 'derived-retracted-i'
		| 'derived-interpolated'
		| 'bozeman-table'
		| 'external-measurement';
}

/** A complete calibration profile (engine spec v1 §1). */
export interface VoiceProfile {
	presetId: string;
	isCalibrated: boolean;
	calibratedFormants?: Record<Vowel, CalibratedFormant>;
	calibrationDate?: Date;
	version: 1;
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
