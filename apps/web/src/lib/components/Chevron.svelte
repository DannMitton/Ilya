<script lang="ts">
	/**
	 * The app's one chevron. On a row that opens in place it points the way the body will grow or go: down while closed, up while open. In a
	 * tree, such as a table of contents, it points right while closed and down while open.
	 */
	let { point }: { point: 'up' | 'right' | 'down' | 'left' } = $props();
</script>

<svg class="chevron {point}" aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3,1.5 7,5 3,8.5" /></svg>

<style>
	.chevron {
		flex: none;
		transition: transform 150ms ease;
	}

	.down {
		transform: rotate(90deg);
	}

	.left {
		transform: rotate(180deg);
	}

	.up {
		transform: rotate(-90deg);
	}

	@media (prefers-reduced-motion: reduce) {
		.chevron {
			transition: none;
		}
	}
</style>
