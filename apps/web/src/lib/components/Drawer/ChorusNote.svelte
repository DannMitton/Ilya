<script lang="ts">
	/* Where a chorus takes over from the soloist, *Ilya* ends the singer's part there (Dann 2026-12-26 07:07 UTC: "leave the chorus out").
	   This says so, and the button brings the chorus back, or leaves it out again. It stands in INPUT for as long as the song has a chorus to
	   speak of, and over MELODY, where the music stops, until the singer closes it. The words are ruled (Dann 2026-12-26 08:22 UTC, `chorus.*`), except the card's name, `chorus.label`, a DRAFT. */
	import { fill } from '$lib/phrasing';
	import { t, type Language } from '$lib/i18n';
	import IlyaName from '$lib/components/IlyaName.svelte';

	interface Props {
		language: Language;
		/** The song's first bar of the chorus. */
		bar: number;
		/** The singer brought the chorus back. */
		kept: boolean;
		onchoose: (keep: boolean) => void;
		/** In a card that has its own frame. */
		bare?: boolean;
	}
	let { language, bar, kept, onchoose, bare = false }: Props = $props();
</script>

<div class="chorus-note" class:bare data-chorus-note>
	<p><IlyaName text={fill(t(kept ? 'chorus.kept' : 'chorus.leftOut', language), { bar: `${bar}` })} /></p>
	<button type="button" onclick={() => onchoose(!kept)}>{t(kept ? 'chorus.leaveOut' : 'chorus.bringBack', language)}</button>
</div>

<style>
	.chorus-note {
		box-sizing: border-box;
		margin: 0.75rem 0;
		padding: 0.75rem 1rem;
		border: 1px solid var(--sage);
		border-radius: 12px;
		background: var(--sage-wash);
		color: var(--ink-primary);
	}
	.chorus-note.bare {
		margin: 0;
		padding: 0;
		border: none;
		background: none;
	}
	p {
		margin: 0 0 0.5rem;
	}
	button {
		font: inherit;
		font-weight: 600;
		min-height: 2.25rem;
		padding: 0.5rem 0.75rem;
		border: 1px solid currentcolor;
		border-radius: 999px;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	.bare button {
		color: var(--ink-on-jewel);
		background: var(--lavender-ink);
		border-color: var(--lavender-ink);
	}
	button:focus-visible {
		outline: 2px solid var(--ink-secondary);
		outline-offset: 2px;
	}
	@media (pointer: coarse) {
		button {
			min-height: 44px;
		}
	}
</style>
