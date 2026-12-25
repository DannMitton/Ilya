<script lang="ts">
	import { onMount } from 'svelte';
	import '../app.css';
	import { keepOffline } from '$lib/keep-offline';
	import { everythingLoaded } from '$lib/loader';

	onMount(() => void keepOffline(everythingLoaded));

	let { children } = $props();
</script>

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
