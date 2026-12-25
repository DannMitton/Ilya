/**
 * ONE SET OF VALUES PER VOWEL (N.199 Step 1; `CONTRACT.md` section 4). The adapter's resolution of a voice's
 * stored readings into a fR1 and a fR2 for every vowel it can give one. Lane 162: with all seven core vowels recorded (`sung.ts`), every
 * recorded reading, and the rest synthesized from her own seven (Barreda and Nearey 2018, `synthesis.ts`); below seven, the research-based
 * values for the voice type she chose, whole (`stand-ins.ts`). It stood inline in `analysis/analyze-score-adapter.ts`
 * (`buildVoiceProfileSnapshot`, from QUEUE row 11 through row 17 and row 166); it lives here so the forecast and the
 * calibration chart read one function, not two copies. Pure: no store, no DOM, nothing written to the stored profile.
 *
 * What depends on its agreeing with the other sites that compute these numbers: the wizard's roster and the
 * forecast showing one value for one vowel (N.109, `derivations.ts`); the chart's zone and the guard applying one
 * window (`plausibility.ts`, `windowFor`); the chart's placeholder and the forecast's stand-in being one number
 * (`stand-ins.ts`, `researchValues`).
 *
 * THE FLAG. The adapter withholds stand-ins from a voice that has sung nothing unless its declared type is one of
 * the eight that have a placeholder profile (QUEUE rows 166 and 167, `hasPlaceholderProfile`; ruling of 2026-11-19,
 * sections 1 and 8): "Not sure" and no type keep the page that says nothing was measured. The calibration chart has no
 * such page to keep and shows a placeholder for every unsung vowel for every voice, so it asks for `'always'`. The
 * adapter asks for `'declared-types'`, today's rule, and its output is unchanged (`adapter-golden.test.ts`).
 */
import type { CalibratedFormant, Vowel } from './types';
import { REFERENCE, speakerTerm, synthesize } from './synthesis';
import { CORE_VOWELS, isPersonal, isSung, usableF2 } from './sung';
import { hasPlaceholderProfile, researchValues, type Provenance, type StandInReport } from './stand-ins';

interface ResolveOptions {
	/**
	 * When the stand-ins fill a voice that has sung nothing usable. `'declared-types'` (the adapter, and the default):
	 * only for a declared type that has a placeholder profile (`hasPlaceholderProfile`). `'always'` (the chart): for
	 * every voice, including no type, where `standInBucket` routes to the middle of the five staves.
	 */
	placeholders?: 'declared-types' | 'always';
}

export interface ResolvedValues {
	fR1: Record<string, number>;
	fR2: Record<string, number>;
	fR1Source: Record<string, Provenance>;
	fR2Source: Record<string, Provenance>;
	/** The voice is personal: all seven core vowels recorded (`isPersonal`). Below seven nothing recorded is used (lane 162). */
	anySung: boolean;
	/** QUEUE row 166's internal word: nothing sung (not one sampled vowel, lane 68), and the declared type has a placeholder profile. Under `'always'` it is still this, not "the stand-ins ran". */
	generic: boolean;
	/** What the stand-ins did; absent when they did not run. */
	standIns?: StandInReport;
}

export function resolveVowelValues(
	sampled: Partial<Record<Vowel, CalibratedFormant>>,
	voiceType?: string,
	options: ResolveOptions = {}
): ResolvedValues {
	const placeholders = options.placeholders ?? 'declared-types';
	// SEVEN CORE VOWELS OR NONE (lane 162; Dann 2026-12-16 05:13 to 05:18 UTC). Below seven nothing she recorded drives MELODY, INSIGHTS, or
	// the chart's values: the voice type she chose stands whole ("Below seven, no personalized output").
	if (!isPersonal(sampled)) {
		const generic = hasPlaceholderProfile(voiceType);
		if (!generic && placeholders !== 'always') return { fR1: {}, fR2: {}, fR1Source: {}, fR2Source: {}, anySung: false, generic };
		const { fR1, fR2, report } = researchValues(voiceType);
		const flagged = (m: Record<string, number>) => Object.fromEntries(Object.keys(m).map((v) => [v, 'surrogate' as const]));
		return { fR1, fR2, fR1Source: flagged(fR1), fR2Source: flagged(fR2), anySung: false, generic, standIns: report };
	}

	const fR1: Record<string, number> = {}, fR2: Record<string, number> = {};
	const fR1Source: Record<string, Provenance> = {}, fR2Source: Record<string, Provenance> = {};
	// Every recorded reading counts, and a synthetic value never replaces one (Dann 2026-11-13).
	for (const [vowel, formant] of Object.entries(sampled) as [Vowel, CalibratedFormant | undefined][]) {
		if (!isSung(formant)) continue;
		fR1[vowel] = formant.f1;
		fR1Source[vowel] = 'sung';
		// A second resonance the take did not read (`absent`) contributes nothing; a `marginal` one is kept.
		const f2 = usableF2(formant);
		if (f2 !== undefined && formant.f2Quality !== 'absent') {
			fR2[vowel] = f2;
			fR2Source[vowel] = 'sung';
		}
	}
	// What is still empty (of [ɪ ʌ ɨ], those she has not recorded, and a core vowel's unread fR2) is the reference vowel times her speaker term
	// (`synthesis.ts`). Flagged 'derived': the singer's word is "synthetic".
	const core = (m: Record<string, number>): Partial<Record<Vowel, number>> => Object.fromEntries(CORE_VOWELS.filter((v) => m[v] !== undefined).map((v) => [v, m[v]]));
	const term = speakerTerm(core(fR1), core(fR2));
	for (const v of Object.keys(REFERENCE) as Vowel[]) {
		if (fR1[v] === undefined) {
			fR1[v] = synthesize(v, 'f1', term);
			fR1Source[v] = 'derived';
		}
		if (fR2[v] === undefined) {
			fR2[v] = synthesize(v, 'f2', term);
			fR2Source[v] = 'derived';
		}
	}
	return { fR1, fR2, fR1Source, fR2Source, anySung: true, generic: false };
}
