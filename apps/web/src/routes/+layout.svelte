<script lang="ts">
	import { onMount } from 'svelte';
	import '../app.css';
	import { keepOffline } from '$lib/keep-offline';
	import { everythingLoaded } from '$lib/loader';
	import { paperSize, paperStyle } from '$lib/paper-size.svelte';

	onMount(() => void keepOffline(everythingLoaded));

	let { children } = $props();
</script>

<!-- The one page rule (Dann 2026-11-21 22:26): a print follows the paper size the singer chose, on every document. -->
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
