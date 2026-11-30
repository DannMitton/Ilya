/**
 * The aperture's own height, held for the session beside the Loupe's zoom (lane A, steps 3 and 6). `null` until the Loupe first opens on
 * a bar: the component then sets it to the opening system's own ink, top line to foot, at the opening scale (Dann 2026-11-29 20:27,
 * applied by the desk, DESK DEFAULT). It does not change as she steps between bars or zooms; the stretch handle (step 6) sets it.
 * Session state only. Nothing here is stored.
 */
class LoupeAperture {
	height = $state<number | null>(null);
	/** Bumped when she taps the panel's bar line: the page is put back where the aperture opens for this bar (lane A step 4, "she has dragged away"). */
	recentre = $state(0);
	recentreNow = (): void => {
		this.recentre += 1;
	};
}

export const loupeAperture = new LoupeAperture();
