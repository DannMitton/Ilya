/**
 * The aperture's own height and the print's own scale, each held for the session (lane A, steps 3 and 6; appliance lane, step 5). `height` is `null` until the Loupe
 * first opens on a bar: the component then sets it to the opening system's own ink, top line to foot, at the opening scale (Dann 2026-11-29 20:27, applied by the
 * desk, DESK DEFAULT). It does not change as she steps between bars; the stretch handle (step 6) sets it.
 *
 * `scale` is the print's scale, CSS pixels per scan pixel, on the DESKTOP: `null` until her FIRST PRESS of the strip's pair, so every bar still OPENS fitted (Dann
 * 2026-11-25 17:50, *"It needs to be legible and one bar needs to fit in the Loupe"*); after it, absolute, so later bars no longer open fitted. That is the cost of
 * holding her zoom across bars, the desk's, and Dann's to strike. It is a SCALE and not a factor: a held factor would go dead for a press after a step wherever
 * the fit differs by bar. The phone does not read it.
 *
 * Session state only. Nothing here is stored.
 */
class LoupeAperture {
	height = $state<number | null>(null);
	/** The print's held scale on the desktop; `null` until her first press of the strip's pair. */
	scale = $state<number | null>(null);
	/** Bumped when she taps the panel's bar line: the page is put back where the aperture opens for this bar (lane A step 4, "she has dragged away"). */
	recentre = $state(0);
	recentreNow = (): void => {
		this.recentre += 1;
	};
}

export const loupeAperture = new LoupeAperture();
