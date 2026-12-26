<script lang="ts">
	import type { Snippet } from 'svelte';
	/*
	 * A question Ilya asks above INPUT's field: what it is about, then its answers. The last answer is the safe one, as in the page's dialogs.
	 * It is a quiet sage panel, the field's own hue, and takes no focus when it arrives.
	 */
	interface Props {
		/** The id of the line in `children` that names the card. */
		labelledby: string;
		testid: string;
		answers: readonly [other: { label: string; run: () => void }, safe: { label: string; run: () => void }];
		children: Snippet;
	}
	let { labelledby, testid, answers, children }: Props = $props();
</script>

<div class="card" role="group" aria-labelledby={labelledby} data-testid={testid}>
	{@render children()}
	<div class="actions">
		{#each answers as { label, run }, i (i)}
			<button type="button" class="btn" class:keep={i === 1} onclick={run}>{label}</button>
		{/each}
	</div>
</div>

<style>
	.card {
		margin-bottom: var(--space-8);
		padding: var(--space-8) var(--space-12);
		border: 1px solid var(--sage-head);
		border-radius: 12px;
		background: var(--sage-wash);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-8);
		margin-top: var(--space-8);
	}

	.btn {
		min-height: 32px;
		padding: 0 var(--space-12);
		border: 1px solid var(--sage);
		border-radius: 999px;
		background: transparent;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 500;
		color: var(--ink-primary);
		cursor: pointer;
	}

	.btn:hover {
		background: var(--sage-desk);
	}

	.btn.keep {
		border-color: var(--sage-jewel);
		color: var(--sage-ink);
	}

	/* The 44px floor (`PRODUCT.md`) on a coarse pointer, as the pair above it keeps it. */
	@media (pointer: coarse) {
		.btn {
			min-height: 44px;
		}
	}
</style>
