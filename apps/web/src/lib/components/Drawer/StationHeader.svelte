<script lang="ts">
	/**
	 * THE STATION HEADER: the row inside a band that names a station, and opens
	 * and closes it.
	 *
	 * ONE owner, because five copies kept in step by hand had drifted, and Dann
	 * saw the drift as uneven header padding on 2026-08-20. A component and not
	 * a `:global` rule, because the markup has to stay identical too: the
	 * button, its `aria-expanded`, and its key.
	 *
	 * Dann, 2026-08-21: "I'd like a retraction chevron applied to every header.
	 * Every header begins a section that is retractable and expandable." Pass
	 * `ontoggle` and the header is a button; omit it and it is a plain `<h3>`.
	 *
	 * THE NAME IS SENTENCE CASE in `--ink-primary`, 0.95 rem
	 * (`n108-drawer-prototype_r2_2026-09-02.html`, `.station-name`). The band
	 * above it already speaks in uppercase, and two uppercase rows would say one
	 * thing twice. THE GAP UNDER IT IS `0.4rem` everywhere.
	 *
	 * THE STATUS sits at the right, in the `status` snippet, with the label
	 * taking the flexible column. IT MAY WRAP: the VOICE pane puts the singer's
	 * type here, and a type typed into Other has no length limit, so it shrinks
	 * and wraps, is never cut, and the name keeps its own width beside it.
	 * NOTATION's changed line keeps its own `nowrap`.
	 */
	import type { Snippet } from 'svelte';
	import Chevron from '$lib/components/Chevron.svelte';

	interface Props {
		/** The label's text. */
		label?: string;
		/**
		 * Whether the section this header names is open. Read by the chevron's
		 * rotation and by `aria-expanded`. Ignored without `ontoggle`.
		 */
		expanded?: boolean;
		/**
		 * The singer's gesture on the header. ITS PRESENCE IS WHAT MAKES THE
		 * HEADER A CONTROL: no `ontoggle`, no button and no chevron.
		 */
		ontoggle?: () => void;
		/** The `id` of the body this header opens, for `aria-controls`. */
		controls?: string;
		/** What the station says about itself, quietly, at the right. */
		status?: Snippet;
		/** Draws the label in capitals, for a station whose label is one of Ilya's names. */
		capitals?: boolean;
	}

	let {
		label = '',
		expanded = false,
		ontoggle = undefined,
		controls = undefined,
		status = undefined,
		capitals = false,
	}: Props = $props();
</script>

<!-- A header that is a control is a div, so VoiceOver says "button, collapsed" and not only "heading level 3". -->
<svelte:element this={ontoggle ? 'div' : 'h3'} class="station-label">
	{#if ontoggle}
		<button
			class="station-disclosure"
			aria-expanded={expanded}
			aria-controls={expanded ? controls : undefined}
			onclick={ontoggle}
		>
			<span class="station-name" class:capitals class:beside-status={status !== undefined}>{label}</span>
			{#if status}<span class="station-status">{@render status()}</span>{/if}
			<Chevron point={expanded ? 'up' : 'down'} />
		</button>
	{:else}
		{label}
	{/if}
</svelte:element>

<style>
	/* A row that names a station in ink, at the size a name is read at. */
	.station-label {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-3);
		font-weight: 400;
		letter-spacing: normal;
		text-transform: none;
		color: var(--ink-primary);
	}

	/* A name of Ilya's, drawn as the band names above it are (`Drawer.svelte`, `.group-band`): REPERTOIRE's EXPORT AND IMPORT is the only one, so the
	   ink is lavender. The text stays in mixed case for a screen reader. */
	.station-name.capitals {
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--lavender-ink);
	}

	/* The whole row is the button, so its target is its own visible box: 40 px, and 44 under a finger. */
	.station-disclosure {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-12);
		width: 100%;
		min-height: 40px;
		padding: var(--space-8) 0;
		background: none;
		border: none;
		font: inherit;
		color: inherit;
		letter-spacing: inherit;
		text-transform: inherit;
		text-align: left;
		cursor: pointer;
	}

	/* Takes the flexible column so the status and the chevron sit at the
	   right, in that order, whether or not a status is drawn. */
	.station-name {
		flex: 1;
		min-width: 0;
	}

	/* Beside a status the name keeps its own width (its basis is its
	   text, and it never shrinks), so a long status wraps rather than squeezing
	   the name away. With no status the rule above is unchanged, and a long
	   name still wraps in the flexible column. */
	.station-name.beside-status {
		flex: 1 0 auto;
	}

	/* It shrinks and wraps and is never cut, and a wrapped status keeps its right edge beside the chevron, which is outermost on every row. */
	.station-status {
		flex: 0 1 auto;
		min-width: 0;
		overflow-wrap: anywhere;
		text-align: right;
		font-size: var(--text-1);
		font-weight: 500;
		letter-spacing: 0;
		text-transform: none;
		color: var(--ink-tertiary);
		font-variant-numeric: tabular-nums;
	}

	.station-disclosure :global(.chevron) {
		color: var(--ink-tertiary);
	}

	@media (pointer: coarse) {
		.station-disclosure {
			min-height: 44px;
		}
	}
</style>
