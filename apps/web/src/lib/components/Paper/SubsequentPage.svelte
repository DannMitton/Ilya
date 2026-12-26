<script lang="ts">
	/**
	 * TEXT's page 2 and later: a running head in place of the title, then the lines as `VerseSheet.svelte` draws them.
	 */
	import RunningHeader from './RunningHeader.svelte';
	import VerseSheet, { type VerseSheetProps } from './VerseSheet.svelte';

	interface Props extends VerseSheetProps {
		pageNumber: number;
		runningHeader: string;
		/** The running header's measured height, which the window's top follows. */
		onheaderheight?: (height: number) => void;
	}

	let { runningHeader, onheaderheight, ...sheet }: Props = $props();
</script>

<VerseSheet {...sheet}>
	{#snippet head(tabName)}
		<RunningHeader headerText={runningHeader} {tabName} onheightchange={onheaderheight} />
	{/snippet}
</VerseSheet>
