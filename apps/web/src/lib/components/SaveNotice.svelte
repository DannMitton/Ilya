<script lang="ts">
	/**
	 * A save this browser refused, said wherever the singer is working, with the one thing to do about it. It stood at the foot of VOICE,
	 * and a singer with VOICE closed lost the song without a word. Once it is closed the sentence stands in REPERTOIRE, until a save lands.
	 * Two more that stood there speak here too, without the button: another tab changed this song, and syllables whose note is gone.
	 *
	 * AT THE TOP, AND OVER THE LOUPE: most refused saves are syllables and corrections made there, and the Loupe's own keys, PRINT, and the
	 * CONTROLS pull are at the foot of the screen.
	 */
	import { t, type Language } from '$lib/i18n';
	import IlyaName from './IlyaName.svelte';

	interface Props {
		notices: string[];
		language: Language;
		/** Given only where exporting is what saves the work. */
		onexport?: () => void;
		onclose: () => void;
	}
	let { notices, language, onexport, onclose }: Props = $props();
</script>

<!-- The region stands before it has anything to say, so a screen reader hears the message arrive. -->
<div class="save-notice-region screen-only" role="alert">
	{#if notices.length > 0}
		<div class="save-notice">
			<div class="save-notice-text">
				{#each notices as notice}<p><IlyaName text={notice} /></p>{/each}
			</div>
			{#if onexport}<button class="save-notice-export" onclick={onexport}>{t('binder.export', language)}</button>{/if}
			<button class="save-notice-close" aria-label={t('update.dismiss', language)} onclick={onclose}>×</button>
		</div>
	{/if}
</div>

<style>
	.save-notice {
		position: fixed;
		top: calc(0.5rem + env(safe-area-inset-top, 0px));
		left: 0.75rem;
		right: 0.75rem;
		z-index: 9200; /* the Loupe takes 9100 */
		margin: 0 auto;
		max-width: 40rem;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: 1fr auto auto;
		align-items: center;
		gap: var(--space-8) var(--space-12);
		padding: var(--space-8) var(--space-8) var(--space-8) var(--space-16);
		background: #faf7f2;
		border: 2px solid var(--stone-300);
		border-radius: var(--float-radius);
		box-shadow: 0 4px 16px rgba(40, 38, 35, 0.18);
		font-family: var(--font-sans);
		font-size: var(--text-3);
		line-height: 1.35;
		color: var(--ink-primary);
	}
	.save-notice p {
		margin: 0;
	}
	.save-notice p + p {
		margin-top: var(--space-4);
	}
	.save-notice button {
		min-height: 44px;
		border: none;
		font: inherit;
		cursor: pointer;
	}
	.save-notice-export {
		padding: 0 var(--space-16);
		border-radius: 999px;
		background: var(--sage-jewel);
		color: var(--ink-on-jewel);
	}
	.save-notice-close {
		grid-column: -2 / -1;
		min-width: 44px;
		background: none;
		color: inherit;
	}

	/* A phone: the sentence keeps the width, and the button takes a line of its own. */
	@media (max-width: 767px) {
		.save-notice {
			grid-template-columns: 1fr auto;
		}
		.save-notice-export {
			grid-column: 1 / -1;
			grid-row: 2;
			margin-right: var(--space-8);
		}
	}

	@media print {
		.save-notice {
			display: none;
		}
	}
</style>
