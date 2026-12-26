/** What counts as sung, and when a voice is the singer's own: the tests every site asks (`isSung`, `isPersonal`). */
import type { CalibratedFormant, Vowel } from './types';

/**
 * THE ONE TEST OF "SUNG" (lane 66, Step 5). A stored reading counts as sung when it holds a number above zero, is not an estimate, and is not one the singer set aside
 * with "Use Ilya's estimate for now" (`useEstimate`, lane 67: [ɨ] only; the reading stays stored). It is the whole of
 * the test: the plausibility verdict, the singer's Keep, the signal-quality status, and the quality of the second resonance take no part in it. What a
 * singer sings is what Ilya uses (Dann 2026-11-13, `docs/memory/PRODUCT.md`: a neighbourhood "never demotes, discards, or blocks a reading").
 *
 * Read by the count the VOICE pane and its doors print (`voice/profileStore.ts`, `usableReadingCount`), by the vowels INSIGHTS calls measured
 * (`insights/InsightsPane.svelte`), by the resolution of values for MELODY, INSIGHTS, and the chart (`voice/engine/resolve-values.ts`, `derivations.ts`),
 * and by the chart's own dots and the capture screen's "recorded" (`voice/chart/zones.ts`, `finish-early.ts`).
 * A stored `f1` of 0 is not a reading: `runCapture` refuses such a take, so only data stored by other means can hold one.
 */
export const isSung = (f: CalibratedFormant | undefined): f is CalibratedFormant =>
	!!f && f.reading !== 'estimated' && f.useEstimate !== true && typeof f.f1 === 'number' && f.f1 > 0;

/**
 * THE ONE TEST OF A RECORDED fR2: a number above zero that the take did not mark `absent`. A `marginal` one counts. The chart, its list, its zoom, the capture
 * screen's readout, MELODY, and INSIGHTS all ask it, so a number the take could not vouch for is never shown as the singer's own in one view and replaced in another.
 */
export const usableF2 = (f: Pick<CalibratedFormant, 'f2' | 'f2Quality'>): number | undefined =>
	typeof f.f2 === 'number' && f.f2 > 0 && f.f2Quality !== 'absent' ? f.f2 : undefined;

/**
 * THE SEVEN CORE VOWELS (lane 162; Dann 2026-12-16 04:22 UTC): [i e ɛ a ɑ o u]. [a] is required and never synthesized. A personal profile
 * needs all seven (Dann 05:13 to 05:18 UTC: "require now, not just solicit"); below seven there is no personalized output, and the voice
 * type's research-based values stand whole.
 */
export const CORE_VOWELS: readonly Vowel[] = ['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'];

/**
 * THE RECORDED CORE VOWELS, in `CORE_VOWELS` order (`isSung`). Under the intake of lane 162 an unclear take is never stored (Dann 05:05 UTC),
 * so every stored reading counts: "keep means keep". The name stays for its many readers.
 */
export const stableCore = (formants: Partial<Record<Vowel, CalibratedFormant>>): Vowel[] => CORE_VOWELS.filter((v) => isSung(formants[v]));

/** How many of the seven core vowels are recorded (`stableCore`). */
export const coreCount = (formants: Partial<Record<Vowel, CalibratedFormant>>): number => stableCore(formants).length;

/** THE THRESHOLD (lane 162): all seven core vowels complete the singer's own profile. The one test; every site calls it. */
export const PERSONAL_CORE_MIN = CORE_VOWELS.length;
export const isPersonal = (formants: Partial<Record<Vowel, CalibratedFormant>>): boolean => coreCount(formants) >= PERSONAL_CORE_MIN;
