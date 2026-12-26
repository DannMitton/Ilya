<script lang="ts">
	/* The bar's line. On a scan it is also a button that puts the print back on this bar after she has dragged it away
	   (`loupeAperture.recentreNow`). It sits inside the Loupe's `<p class="loupe-tag">`, whose type the button takes. */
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
