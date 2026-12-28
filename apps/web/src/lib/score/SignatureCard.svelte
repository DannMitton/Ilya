<script lang="ts">
	/**
	 * THE CARD THAT CHANGES A SIGNATURE FROM THE HELD BAR, one for the time signature (`TimeSignatureControls.svelte`) and the key
	 * signature (`KeySignatureCard.svelte`). Each gives its own fields; the scope (to the next change, or to the end), the one
	 * checkbox with its help line, and the way out are the same in both.
	 *
	 * A MENU-SIZED CARD ON A FINE POINTER, A SHEET FROM THE FOOT OF THE SCREEN ON A COARSE ONE, every target at least 44 px. It
	 * stands over the Loupe (9100), because it is opened from the Loupe's CORRECTIONS pane. NOTHING PRINTS (`CONTRACT.md` §8).
	 */
	import type { Snippet } from 'svelte';
	import { watchCoarsePointer } from '$lib/input-modality';
	import { portal } from '$lib/portal';

	interface Props {
		/** Names the card's hooks in the markup: `data-ts-card`, `data-ks-apply`. */
		kind: 'ts' | 'ks';
		title: string;
		/** What the card does: its button, and its scope's name to a screen reader. */
		action: string;
		cancel: string;
		scope: { next: string; end: string };
		through: 'next' | 'end';
		option: { hook: string; label: string; help: string };
		optionOn: boolean;
		valid?: boolean;
		/** The control the card opens on, by selector. */
		first: string;
		onapply: () => void;
		onclose: () => void;
		/** Choices that stand over the fields. */
		common?: Snippet;
		fields: Snippet;
		/** Another act beside the two. A card that can have one lets its acts wrap to a second line. */
		remove?: { label: string; shown: boolean; act: () => void };
	}
	let { kind, title, action, cancel, scope, through = $bindable(), option, optionOn = $bindable(), valid = true, first, onapply, onclose, common, fields, remove }: Props = $props();

	let coarse = $state(false);
	let cardEl: HTMLElement | undefined = $state();
	const hook = (name: string, value: string | true = '') => ({ [`data-${kind}-${name}`]: value });
	const helpId = $derived(`${kind}-${option.hook}-help`);

	$effect(() => watchCoarsePointer((c) => (coarse = c)));
	$effect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.stopPropagation();
				onclose();
			}
		};
		window.addEventListener('keydown', onKey, true);
		queueMicrotask(() => cardEl?.querySelector<HTMLElement>(first)?.focus());
		return () => window.removeEventListener('keydown', onKey, true);
	});
</script>

<div class="overlay" {...hook('overlay')} use:portal>
	<div class="scrim" aria-hidden="true" onpointerdown={onclose}></div>
	<div bind:this={cardEl} class={coarse ? 'sheet' : 'card'} {...hook('card', coarse ? 'sheet' : 'card')} role="dialog" aria-modal="true" aria-label={title}>
		<h2 class="title">{title}</h2>
		{@render common?.()}
		<div class="fields">{@render fields()}</div>

		<fieldset class="scope">
			<legend class="sr-only">{action}</legend>
			<label class="radio"><input type="radio" name="{kind}-through" value="next" {...hook('through', 'next')} bind:group={through} /><span>{scope.next}</span></label>
			<label class="radio"><input type="radio" name="{kind}-through" value="end" {...hook('through', 'end')} bind:group={through} /><span>{scope.end}</span></label>
		</fieldset>

		<label class="radio"><input type="checkbox" {...hook(option.hook)} bind:checked={optionOn} aria-describedby={helpId} /><span>{option.label}</span></label>
		<p class="help" id={helpId}>{option.help}</p>

		<div class="actions" class:wraps={remove}>
			<button type="button" class="apply" {...hook('apply')} disabled={!valid} onclick={onapply}>{action}</button>
			{#if remove?.shown}<button type="button" class="cancel" {...hook('remove')} onclick={remove.act}>{remove.label}</button>{/if}
			<button type="button" class="cancel" {...hook('cancel')} onclick={onclose}>{cancel}</button>
		</div>
	</div>
</div>

<style>
	.overlay {
		display: contents;
	}

	.scrim {
		position: fixed;
		inset: 0;
		z-index: 9290;
		background: rgba(var(--ink-primary-rgb), 0.18);
	}

	.card,
	.sheet {
		position: fixed;
		z-index: 9300;
		box-sizing: border-box;
		background: var(--paper-cream);
		color: var(--ink-primary);
		border: 1px solid var(--lavender);
		box-shadow: var(--menu-shadow);
		font-family: var(--font-sans);
	}

	.card {
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		width: min(380px, calc(100vw - 16px));
		padding: var(--space-12) var(--space-16) var(--space-16);
		border-radius: var(--float-radius);
	}

	/* On a phone the card opens from the foot of the screen, clear of the home bar. */
	.sheet {
		left: 0;
		right: 0;
		bottom: 0;
		max-height: 88vh;
		overflow-y: auto;
		padding: var(--space-16) var(--space-16) calc(var(--space-16) + env(safe-area-inset-bottom, 0px));
		border-radius: var(--float-radius) var(--float-radius) 0 0;
	}

	.title {
		margin: 0 0 var(--space-8);
		font-size: var(--text-3);
		font-weight: 600;
	}

	.fields {
		display: flex;
		gap: var(--space-8);
		margin-bottom: var(--space-12);
	}

	/* The fields are the caller's; their look is the card's. */
	.fields :global(.field) {
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}

	.fields :global(:is(input, select)) {
		min-height: 44px;
		box-sizing: border-box;
		padding: 0 var(--space-8);
		border: 1px solid var(--lavender);
		border-radius: 6px;
		background: var(--control-surface);
		color: var(--ink-primary);
		font: inherit;
		font-size: var(--text-3);
	}

	.scope {
		margin: 0 0 var(--space-12);
		padding: 0;
		border: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.radio {
		display: flex;
		align-items: center;
		gap: var(--space-8);
		min-height: 44px;
		font-size: var(--text-2);
	}

	.radio input {
		width: 20px;
		height: 20px;
	}

	.help {
		margin: 0 0 0.75rem 1.75rem; /* space: under its words: the 20 px button and its 8 px gap */
		font-size: var(--text-2);
		line-height: 1.35;
		color: var(--ink-secondary);
	}

	.actions {
		display: flex;
		gap: var(--space-8);
		justify-content: flex-end;
	}

	.actions.wraps {
		flex-wrap: wrap;
	}

	.apply,
	.cancel {
		appearance: none;
		min-height: 44px;
		min-width: 44px;
		padding: 0 var(--space-12);
		box-sizing: border-box;
		border: 1px solid var(--lavender);
		border-radius: 999px;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--text-2);
		cursor: pointer;
	}

	.apply:not(:disabled) {
		background: var(--lavender-jewel);
		color: var(--ink-on-jewel);
	}

	.apply:disabled {
		opacity: 0.45;
		cursor: default;
	}

	.apply:focus-visible,
	.cancel:focus-visible,
	.fields :global(:is(input, select):focus-visible) {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
	}

	@media print {
		.overlay {
			display: none;
		}
	}
</style>
