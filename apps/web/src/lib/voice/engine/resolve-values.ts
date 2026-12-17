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
 * (`stand-ins.ts`, `fillStandIns`).
 *
 * THE FLAG. The adapter withholds stand-ins from a voice that has sung nothing unless its declared type is one of
 * the eight that have a placeholder profile (QUEUE rows 166 and 167, `hasPlaceholderProfile`; ruling of 2026-11-19,
 * sections 1 and 8): "Not sure" and no type keep the page that says nothing was measured. The calibration chart has no
 * such page to keep and shows a placeholder for every unsung vowel for every voice, so it asks for `'always'`. The
 * adapter asks for `'declared-types'`, today's rule, and its output is unchanged (`adapter-golden.test.ts`).
 */
import type { CalibratedFormant, Vowel } from './types';
import { REFERENCE, speakerTerm, synthesize } from './synthesis';
import { CORE_VOWELS, isPersonal, isSung } from './sung';
import { fillStandIns, hasPlaceholderProfile, type Provenance, type StandInReport } from './stand-ins';

export interface ResolveOptions {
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
	// SEVEN CORE VOWELS OR NONE (lane 162; Dann 2026-12-16 05:13 to 05:18 UTC). A personal profile needs all seven core vowels recorded
	// (`isPersonal`, `sung.ts`). Below seven nothing she recorded drives MELODY, INSIGHTS, or the chart's values: the voice type she chose
	// stands whole, as research-based values ("Below seven, no personalized output"; an unfinished intake is not saved).
	const personal = isPersonal(sampled);
	const formants: Partial<Record<Vowel, CalibratedFormant>> = personal ? sampled : {};
	// EVERY RECORDED READING COUNTS (lane 66; Dann 2026-11-13). The test of "recorded" is `isSung`. A synthetic value never replaces it.
	const fR1: Record<string, number> = {};
	const fR2: Record<string, number> = {};
	const fR1Source: Record<string, Provenance> = {};
	const fR2Source: Record<string, Provenance> = {};
	for (const [vowel, formant] of Object.entries(formants) as [Vowel, CalibratedFormant | undefined][]) {
		if (!isSung(formant)) continue;
		fR1[vowel] = formant.f1;
		fR1Source[vowel] = 'sung';
		// fR2: a positive number from a take whose second resonance was read (`absent` contributes nothing; `marginal` is kept).
		if (typeof formant.f2 === 'number' && formant.f2 > 0 && formant.f2Quality !== 'absent') {
			fR2[vowel] = formant.f2;
			fR2Source[vowel] = 'sung';
		}
	}

	// THE SYNTHETIC VALUES (lane 162; Barreda and Nearey 2018, ruled 04:35 UTC; `synthesis.ts`). With all seven core vowels recorded, every
	// resonance still empty (the three vowels [ɪ ʌ ɨ] she has not recorded, and a core vowel's unread fR2) is the reference vowel times her
	// speaker term: the median of her seven core vowels' log ratios to the reference. Flagged 'derived': the singer's word is "synthetic".
	if (personal) {
		const coreF1: Partial<Record<Vowel, number>> = {};
		const coreF2: Partial<Record<Vowel, number>> = {};
		for (const v of CORE_VOWELS) {
			if (fR1Source[v] === 'sung') coreF1[v] = fR1[v];
			if (fR2Source[v] === 'sung') coreF2[v] = fR2[v];
		}
		const term = speakerTerm(coreF1, coreF2);
		if (Number.isFinite(term)) {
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
		}
	}

	// BEFORE SEVEN: the research-based values for the voice type she chose, whole (QUEUE rows 166 and 167; `stand-ins.ts`), every vowel
	// flagged 'surrogate' and `generic` true. "Not sure" and no type keep the page that says nothing was measured (2026-11-19, section 8),
	// except on the chart, which asks for `'always'`. Range, tessitura, and passaggio stay as typed, in the adapter.
	const anySung = personal;
	const generic = !personal && hasPlaceholderProfile(voiceType);
	const standIns: StandInReport | undefined = !personal && (generic || placeholders === 'always') ? fillStandIns({ fR1, fR2, fR1Source, fR2Source }, voiceType, false) : undefined;

	return { fR1, fR2, fR1Source, fR2Source, anySung, generic, ...(standIns ? { standIns } : {}) };
}
