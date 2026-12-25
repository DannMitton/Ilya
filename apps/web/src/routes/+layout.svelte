<!--
  The frame around the page: the app's styles, the paper size that a print follows, and the window's full height, which the page scrolls inside.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import '../app.css';
	import { paperSize, paperStyle } from '$lib/paper-size.svelte';
	import { keepOffline } from '$lib/keep-offline';
	import { everythingLoaded } from '$lib/loader';

	onMount(() => void keepOffline(everythingLoaded));

	let { children } = $props();
</script>

<!-- A print follows the paper size that the singer chose, on every tab (Dann 2026-11-21). -->
<svelte:head>
	{@html `<style id="ilya-print-page">${paperStyle(paperSize.current)}</style>`}
</svelte:head>

<div class="app-shell">
	{@render children()}
</div>

<style>
	.app-shell {
		display: flex;
		flex-direction: column;
		height: 100vh;
		overflow: hidden;
	}

	@media print {
		.app-shell {
			display: block;
			height: auto;
			overflow: visible;
		}
	}
</style>
