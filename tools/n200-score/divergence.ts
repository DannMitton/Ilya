import type { CalibratedFormant, Vowel } from '$lib/voice/engine/types';

const TOL_F1_HZ = 50, TOL_F2_HZ = 100;
/** Moved out of the app (N.204, entry 19): no screen reads it since `outside.ts` left; this tool still counts with it. */
export interface IghReading extends CalibratedFormant { isDivergent?: boolean | null; }

function usable(f?: IghReading): boolean {
	return !!f && f.reading !== 'provisional' && f.f1 != null && f.f2 != null;
}

/**
 * Profile-level [ɨ] divergence pass (engine spec §7, relocation Option A). Mutates the profile.
 *
 * Lane 64, Step 5 (the desk's addition, Dann 2026-11-13, `docs/memory/PRODUCT.md:1269-1270`: the status is the measurement's own, and a neighbourhood never demotes):
 * the pass DESCRIBES, it no longer demotes. `isDivergent` is null when [i] or [u] is not usable, and true or false otherwise; the [ɨ] reading's status stays
 * whatever its own evidence left it, a missing [u] or a divergent [ɨ] included.
 */
export function applyIghDivergence(profile: Partial<Record<Vowel, IghReading>>): Partial<Record<Vowel, IghReading>> {
	const igh = profile['ɨ'];
	if (!igh) return profile;
	const i = profile['i'], u = profile['u'];
	if (!usable(i) || !usable(u)) { igh.isDivergent = null; return profile; }
	const e1 = i!.f1 * 1.365, e2 = i!.f2! - 0.67 * (i!.f2! - u!.f2!);
	const divergent = Math.abs(igh.f1 - e1) > TOL_F1_HZ || Math.abs((igh.f2 ?? 0) - e2) > TOL_F2_HZ;
	igh.isDivergent = divergent;
	return profile;
}
