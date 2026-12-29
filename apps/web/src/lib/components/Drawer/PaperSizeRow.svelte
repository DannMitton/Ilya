<script lang="ts">
	/* THE PAPER SIZE, one choice for the three documents (Dann 2026-11-21 22:26; QUEUE row 203). It sits in PIECE, with what the page prints
	   at its head, because no control is on the page (`CONTRACT.md` section 8). Two radio buttons, so arrow keys and a screen reader work as they
	   do everywhere. Its words are RULED by Dann 2026-12-26 06:57 UTC, EN and FR. */
	import { t, type Language } from '$lib/i18n';
	import { paperSize } from '$lib/paper-size.svelte';
	import type { PageSize } from '$lib/types';

	let { language }: { language: Language } = $props();

	const SIZES: readonly { id: PageSize; key: string }[] = [
		{ id: 'letter', key: 'paper.letter' },
		{ id: 'a4', key: 'paper.a4' },
	];
</script>

<div class="paper-row" role="radiogroup" aria-label={t('paper.size', language)}>
	<span class="paper-label" aria-hidden="true">{t('paper.size', language)}</span>
	<span class="pair">
		{#each SIZES as size (size.id)}
			<label class="member" class:active={paperSize.current === size.id}>
				<input type="radio" class="sr-only" name="paper-size" value={size.id} checked={paperSize.current === size.id} onchange={() => paperSize.choose(size.id)} />
				{t(size.key, language)}
			</label>
		{/each}
	</span>
</div>

<style>
	.paper-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-12);
		padding-top: var(--space-12);
	}

	.paper-label {
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}

	/* The segmented pair of `ViewPair.svelte`, in PIECE's lavender. */
	.pair {
		display: inline-flex;
		border: 1px solid var(--ink-primary);
		border-radius: 6px;
	}

	.member {
		position: relative;
		padding: var(--space-4) var(--space-12);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		line-height: 1.2;
		color: var(--ink-primary);
		cursor: pointer;
	}

	.member:first-child {
		border-radius: 5px 0 0 5px; /* shape: inside a chip's 1 px edge */
	}

	.member:last-child {
		border-radius: 0 5px 5px 0; /* shape: inside a chip's 1 px edge */
		border-left: 1px solid var(--ink-primary);
	}

	.member.active {
		background: var(--lavender-desk);
	}

	.member:has(:focus-visible) {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
	}

	/* The 44 px touch floor, without a taller drawing (`ViewPair.svelte`). */
	@media (pointer: coarse) {
		.member::after {
			content: '';
			position: absolute;
			inset: 50% 0 auto;
			height: 44px;
			transform: translateY(-50%);
		}
	}
</style>
