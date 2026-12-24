<script lang="ts">
	/**
	 * A TAP ON THE PRINTED KEY SIGNATURE OPENS THE TRANSPOSITION RULER (N.94, the second door; ruled by Dann 2026-11-25 01:45: "Both
	 * doors sounds good"). The first system's signature only, as he ruled it.
	 *
	 * IT IS A CONVENIENCE, NOT THE DOOR: a key with no sharps or flats draws nothing to tap, so the KEY row in INPUT
	 * (`KeyReceipt.svelte`) is the entry that always exists.
	 *
	 * The overlay is `ClefControls.svelte`'s and `TimeSignatureControls.svelte`'s pattern: a `position: fixed` button placed from the
	 * drawn glyphs' own rects (`data-key-signature`, `staff-renderer.ts`), read again when the layout moves.
	 *
	 * THREE TAP AREAS SHARE ONE SMALL SPACE. On a phone the clef's and the time signature's are 44 px wide, centred on marks a few
	 * pixels apart, so each reaches over the signature between them. This one lies on top of both and takes only the space between the
	 * clef and the time signature (or the first note), up to 16 px, and never the middle of either, so all three stay reachable. It goes away
	 * while the ruler is open. NOTHING PRINTS (`CONTRACT.md` §8).
	 */
	import { t, type Language } from '$lib/i18n';
	import { watchLayout } from '$lib/score/layout-watch';
	import type { TranspositionRulerState } from './transposition-ruler-state.svelte';

	let { keyRuler, language, pages }: { keyRuler: TranspositionRulerState; language: Language; pages: readonly string[] | null } = $props();

	let hit = $state<{ left: number; top: number; width: number; height: number } | null>(null);
	let frame = 0;
	const MIN_WIDTH = 16;

	function measure(): void {
		hit = null;
		const first = document.querySelector<SVGElement>('.markup-paper-container .score-page [data-key-signature]');
		const svg = first?.ownerSVGElement;
		const clef = svg?.querySelector('[data-clef]')?.getBoundingClientRect();
		if (!first || !svg || !clef) return;
		// The first system's own glyphs: a later system's lie lower on the page.
		const at = first.getBoundingClientRect();
		const near = (r: DOMRect) => r.top < clef.bottom + 4 && r.bottom > clef.top - 4;
		if (!near(at)) return; // the first system has no signature of its own
		const glyphs = [...svg.querySelectorAll('[data-key-signature]')].map((g) => g.getBoundingClientRect()).filter(near);
		const from = Math.min(...glyphs.map((r) => r.left));
		const to = Math.max(...glyphs.map((r) => r.right));
		const after = [...svg.querySelectorAll('[data-meter], [data-hit], [data-verse-hit]')]
			.map((g) => ({ r: g.getBoundingClientRect(), meter: g.hasAttribute('data-meter') }))
			.filter(({ r }) => near(r) && r.left >= to - 2);
		// The signature's own ground: from the clef's edge to the next mark's. Where that is under 16 px it widens toward both, and stops
		// short of their middles, where a tap means the clef or the time signature.
		const left = Math.max(from - 8, clef.right);
		const right = Math.min(to + 8, ...after.map(({ r }) => r.left));
		const spare = Math.max(0, MIN_WIDTH - (right - left)) / 2;
		const lo = Math.max(left - spare, clef.left + clef.width / 2 + 3);
		const hi = Math.min(right + spare, ...after.map(({ r, meter }) => (meter ? r.left + r.width / 2 - 3 : r.left)));
		const height = Math.max(clef.height + 8, window.matchMedia('(pointer: coarse)').matches ? 44 : 24);
		hit = { left: lo, top: clef.top + clef.height / 2 - height / 2, width: hi - lo, height };
	}
	function schedule(): void {
		if (!frame) frame = requestAnimationFrame(() => ((frame = 0), measure()));
	}

	$effect(() => {
		const unwatch = watchLayout(schedule);
		return () => {
			unwatch();
			if (frame) cancelAnimationFrame(frame);
			frame = 0;
		};
	});
	// The pages were redrawn, or the ruler came or went: read the signature again.
	$effect(() => {
		void pages;
		void keyRuler.open;
		const id = setTimeout(measure, 0);
		return () => clearTimeout(id);
	});

	/** On the body, out of every stacking context the page's layout makes. */
	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return { destroy: () => node.remove() };
	}
</script>

{#if hit && keyRuler.printed && !keyRuler.open}
	<button type="button" class="key-hit" data-key-hit use:portal aria-haspopup="dialog" aria-label={t('key.band.try', language)} style="left:{hit.left}px;top:{hit.top}px;width:{hit.width}px;height:{hit.height}px" onclick={() => keyRuler.tryAnother()}></button>
{/if}

<style>
	/* Over the clef's (45) and the time signature's (44) hit areas; under the drawer's 60 and the Loupe's 9100. */
	.key-hit {
		position: fixed;
		z-index: 46;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
		border-radius: 8px;
	}

	.key-hit:focus-visible {
		outline: 2px solid var(--lavender);
		outline-offset: 2px;
	}

	@media print {
		.key-hit {
			display: none;
		}
	}
</style>
