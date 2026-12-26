/**
 * The height of the window onto the print, and the print's scale, each held while the app is open and never stored.
 *
 * `height` is `null` until the Loupe first opens on a bar. It then takes the height of that system's own ink, and keeps it as the singer
 * steps between bars, until she moves the handle.
 *
 * `scale` is in CSS pixels for each pixel of the scan, and serves the desktop only. It is `null` until her first press of the strip's plus or
 * minus, so every bar opens fitted; after it, every bar opens at her scale. It is a scale and not a factor on the fit, because the fit differs
 * by bar and a press after a step could then change nothing.
 */
class LoupeAperture {
	height = $state<number | null>(null);
	/** The print's held scale on the desktop; `null` until her first press of the strip's pair. */
	scale = $state<number | null>(null);
	/** Bumped when she taps the bar's line in the panel, to bring back a print she has dragged away. */
	recentre = $state(0);
	recentreNow = (): void => {
		this.recentre += 1;
	};
}

export const loupeAperture = new LoupeAperture();
