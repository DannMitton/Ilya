/**
 * WHEN A PAGE'S PLACE ON SCREEN CAN CHANGE WITHOUT A SCROLL OR A RESIZE.
 *
 * The clef and time signature hit areas (`ClefControls.svelte`, `TimeSignatureControls.svelte`) are `position: fixed` buttons placed from the
 * drawn symbol's bounding rect. A rect read while the page is still moving goes stale when the motion ends. MEASURED on a 390 px phone: the
 * MELODY tab slid in for 175 ms (it blends since 2026-12-26, and no page moves: `blend.ts`); when the pages are drawn during that slide, the last read lands mid-slide
 * and the clef's button stays 4 to 11 px right of the clef, over the grace note before the system's first note, so a tap on that grace note
 * opened the clef menu instead of the Loupe. A slide or a fade ends in `animationend` or `transitionend`, and a web font that arrives late
 * moves the glyphs, so each of those asks for a fresh read too, beside the scroll and resize that always did.
 *
 * `schedule` is the caller's own rAF-coalesced read, so a burst of events costs one measure per frame.
 */
export function watchLayout(schedule: () => void): () => void {
	const settle = ['animationend', 'animationcancel', 'transitionend', 'transitioncancel'] as const;
	window.addEventListener('resize', schedule);
	document.addEventListener('scroll', schedule, true);
	for (const type of settle) document.addEventListener(type, schedule, true);
	document.fonts?.addEventListener?.('loadingdone', schedule);
	return () => {
		window.removeEventListener('resize', schedule);
		document.removeEventListener('scroll', schedule, true);
		for (const type of settle) document.removeEventListener(type, schedule, true);
		document.fonts?.removeEventListener?.('loadingdone', schedule);
	};
}
