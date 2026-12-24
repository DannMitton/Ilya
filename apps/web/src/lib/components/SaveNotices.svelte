<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import { fillNotice, type NoticeLine } from '$lib/library/notices';
	/*
	 * SaveNotices.svelte: WHAT A SINGER MUST SEE BEFORE THEY CLOSE THE TAB. A save that failed, a song that could not be
	 * read, a change from another tab. It stands under the tabs, over every sheet, and stays there while the sheet scrolls.
	 * No band in the drawer can fold it away. Which lines come here is `splitNotices`.
	 *
	 * On the desk, not on the page, so it does not print (`CONTRACT.md` §8).
	 */
	interface Props {
		language: Language;
		lines: readonly NoticeLine[];
	}

	let { language, lines }: Props = $props();
</script>

<!-- The region stands before it has anything to say, so a screen reader hears the message arrive. -->
<div class="save-notices" class:speaking={lines.length > 0} role="status">
	{#each lines as line}
		<p>{fillNotice(t(line.key, language), line.args)}</p>
	{/each}
</div>

<style>
	.save-notices {
		position: sticky;
		/* Directly under the desk head, which sticks at the same measure and stands one layer above. */
		top: calc(2.6rem - var(--desk-pad-top, 2rem));
		z-index: 2;
		align-self: center;
		box-sizing: border-box;
		width: 100%;
		max-width: var(--sheet-width, 816px);
	}
	.speaking {
		margin-bottom: 0.6rem;
		padding: 0.6rem 0.9rem;
		border: 1px solid var(--ink-primary, #1a1612);
		border-radius: 4px;
		background: var(--paper-cream, #f0ebe0);
		color: var(--ink-primary, #1a1612);
		font-size: 0.85rem;
		line-height: 1.4;
	}
	p {
		margin: 0;
	}
	p + p {
		margin-top: 0.4rem;
	}

	@media print {
		.save-notices {
			display: none;
		}
	}
</style>
