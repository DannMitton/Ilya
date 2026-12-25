<script lang="ts">
	/*
	 * ViewPair.svelte: THE SEGMENTED PAIR, one component for the desk's documents
	 * (`DeskHead.svelte`: TEXT, MELODY, INSIGHTS) and Input's Poem | Lyrics
	 * (`IntakeViews.svelte`). A tab list with one tab stop: the arrow, Home, and
	 * End keys move and choose inside it. It rests with no sliding thumb and every
	 * word at equal weight (N.42 §1.4); the active member is drawn as a card.
	 *
	 * NO CONTROL IS PART OF THE PRINTED PAGE (`CONTRACT.md` §8), so the pair
	 * does not print wherever it stands.
	 */
	interface Props {
		/** The members, in order. */
		items: { id: string; label: string }[];
		active: string;
		/** Each tab's element id is `{idPrefix}-{id}`. */
		idPrefix: string;
		/** The panel the tabs control, where there is one. */
		controls?: string;
		/** The tablist's accessible name. */
		name: string;
		onchoose: (id: string) => void;
		/** Row 163 step 5: the active member's fill where it is not `--paper-cream`. Input's pair passes `var(--sage-desk)`. */
		activeFill?: string;
		/** On the desk's head: a finger's hit area on every pointer, and the ink focus ring. */
		desk?: boolean;
	}

	let { items, active, idPrefix, controls, name, onchoose, activeFill, desk = false }: Props = $props();

	/* Where no member is active (the desk, in LEARN and GUIDE), the first takes the Tab stop (lane 192): with none, a keyboard
	   could not get back to the pair. */
	const stop = $derived(items.some((item) => item.id === active) ? active : items[0].id);

	function onkeydown(e: KeyboardEvent): void {
		const at = items.findIndex((item) => item.id === active);
		let next = at;
		if (e.key === 'ArrowRight') next = (at + 1) % items.length;
		else if (e.key === 'ArrowLeft') next = (at - 1 + items.length) % items.length;
		else if (e.key === 'Home') next = 0;
		else if (e.key === 'End') next = items.length - 1;
		else return;
		e.preventDefault();
		if (next !== at) {
			onchoose(items[next].id);
			document.getElementById(`${idPrefix}-${items[next].id}`)?.focus();
		}
	}
</script>

<div class="pair" class:desk class:single={items.length === 1} role="tablist" aria-label={name}>
	{#each items as item (item.id)}
		<button
			type="button"
			class="pair-member"
			class:active={active === item.id}
			style:background={active === item.id ? activeFill : undefined}
			role="tab"
			id="{idPrefix}-{item.id}"
			aria-selected={active === item.id}
			aria-controls={controls}
			tabindex={stop === item.id ? 0 : -1}
			onclick={() => onchoose(item.id)}
			{onkeydown}
		>
			{item.label}
		</button>
	{/each}
</div>

<style>
	/* `overflow: hidden` would clip the hit areas, so the corners are rounded on the members, at the track's inner radius. */
	.pair {
		display: inline-flex;
		border: 1px solid var(--ink-primary);
		border-radius: 6px;
	}

	.pair-member {
		position: relative;
		border: none;
		background: transparent;
		color: var(--ink-primary);
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		/* 0.5 rem, not 0.7, N.132: ruled by Dann 2026-09-13 and on screen
		   2026-09-21. ONE value at every width. */
		padding: 0.3rem 0.5rem;
		cursor: pointer;
	}

	.pair-member:first-child {
		border-radius: 5px 0 0 5px; /* shape: inside a chip's 1 px edge */
	}

	.pair-member:last-child {
		border-radius: 0 5px 5px 0; /* shape: inside a chip's 1 px edge */
	}

	/* One member is not a pair: no track and no divider, one document named where the pair would have been. */
	.pair.single {
		border: none;
		border-radius: 0;
	}

	.pair-member:only-child {
		border-radius: 5px; /* shape: inside a chip's 1 px edge */
	}

	/* THE DIVIDER, at the track's weight and full ink. */
	.pair-member + .pair-member {
		border-left: 1px solid var(--ink-primary);
	}

	/* Treatment C: the card. */
	.pair-member.active {
		background: var(--paper-cream);
		cursor: default;
	}

	.pair.single .pair-member.active {
		border: 1px solid var(--ink-primary);
		border-radius: 6px;
	}

	.pair-member:not(.active):hover {
		background: rgba(var(--ink-primary-rgb), 0.06);
	}

	/* THE 44px TOUCH FLOOR WITHOUT CHANGING THE DRAWN HEIGHT: a transparent
	   strip 44px tall, centred on the member, taps as the member does. It
	   reaches past the pair's border, which is why `.pair` does not clip. */
	@media (pointer: coarse) {
		.pair-member::after {
			content: '';
			position: absolute;
			left: 0;
			right: 0;
			top: 50%;
			height: 44px;
			transform: translateY(-50%);
		}
	}

	/* HIT AREAS OF 44 BY 44 (lane 148 fix 6; WCAG 2.5.5): an invisible box centred on each member. The tab row and the header row above it
	   are far enough apart that the boxes never overlap (measured, 390 by 844). */
	.desk .pair-member::after {
		content: '';
		position: absolute;
		height: auto;
		transform: none;
		top: calc(50% - 22px);
		bottom: calc(50% - 22px);
		left: min(0px, calc(50% - 22px));
		right: min(0px, calc(50% - 22px));
	}

	.desk .pair-member:focus-visible {
		outline-color: var(--ink-primary);
	}

	@media print {
		.pair {
			display: none;
		}
	}
</style>
