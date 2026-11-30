<script lang="ts">
	/* THE BAR LINE'S CONTENT (lane A step 4). On a scan it is also the way back: a tap puts the print back where the aperture opens for this
	   bar (`loupeAperture.recentreNow`), the answer to "she has dragged away". Elsewhere it is the plain text it always was. It sits inside
	   `Loupe.svelte`'s own `<p class="loupe-tag">`, which keeps the line's type; the button takes it from there. Moved out of `Loupe.svelte`
	   for the size ratchet (`scripts/ratchets.json`). */
	import { loupeAperture } from '$lib/score/loupe-aperture.svelte';

	interface Props {
		text: string;
		/** The Loupe is on a scan with bands, so the line is a control. */
		scan: boolean;
		/** What the control does, in words. */
		title: string;
	}
	let { text, scan, title }: Props = $props();
</script>

{#if scan}<button type="button" class="again" {title} onclick={loupeAperture.recentreNow}>{text}</button>{:else}{text}{/if}

<style>
	.again {
		all: inherit;
		margin: 0;
		padding: 0;
		cursor: pointer;
	}
</style>
