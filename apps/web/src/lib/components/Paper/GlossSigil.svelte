<script lang="ts">
	import { glossSigilInner, SIGIL_VIEWBOX, type GlossSigilKind } from './gloss-sigil';

	/**
	 * Lane 149: a gloss-end sigil, ring and mark in one SVG (`gloss-sigil.ts`).
	 * Always `aria-hidden`: on the page the legend decodes it, and on the word
	 * card a visible line tied to the gloss field says what it means.
	 */
	interface Props {
		kind: GlossSigilKind;
		/** Rendered size in px (the page's gloss row draws it at 11). */
		size?: number;
	}

	let { kind, size = 11 }: Props = $props();
</script>

<svg class="gloss-sigil" width={size} height={size} viewBox={SIGIL_VIEWBOX} aria-hidden="true" data-sigil={kind}>{@html glossSigilInner(kind)}</svg>

<style>
	.gloss-sigil {
		display: inline-block;
		flex-shrink: 0;
		color: var(--stone-500);
		opacity: 1;
		vertical-align: -0.1em;
	}

	@media print {
		.gloss-sigil {
			color: var(--stone-500);
			opacity: 1;
		}
	}
</style>
