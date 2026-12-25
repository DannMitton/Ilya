import { watchLayout } from './layout-watch';

/**
 * Keeps an overlay's tap areas over the symbols they belong to (`ClefControls.svelte`, `TimeSignatureControls.svelte`,
 * `KeySignatureTap.svelte`). `measure` reads where the symbols are on screen. It runs when the layout moves
 * (`layout-watch.ts`), at most once a frame, and once the page is drawn again: `redrawn` reads whatever draws it, so that a
 * change there asks for a fresh read. Call it while the component starts. Answers the once-a-frame read, for a caller with
 * a reason of its own to look again.
 */
export function followPage(measure: () => void, redrawn: () => void, then: () => void = () => {}): () => void {
	let frame = 0;
	const schedule = (): void => {
		frame ||= requestAnimationFrame(() => {
			frame = 0;
			measure();
		});
	};
	$effect(() => {
		const unwatch = watchLayout(schedule);
		return () => {
			unwatch();
			if (frame) cancelAnimationFrame(frame);
			frame = 0;
		};
	});
	$effect(() => {
		redrawn();
		const id = setTimeout(() => {
			measure();
			then();
		}, 0);
		return () => clearTimeout(id);
	});
	return schedule;
}
