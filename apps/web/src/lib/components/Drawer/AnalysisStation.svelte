<script lang="ts">
	/**
	 * ANALYSIS's body, the transcription's own console. N.201: ANALYSIS is its
	 * own band after INPUT (`Drawer.svelte`), so this draws no header, and the
	 * "171ms" timing that sat at its head is gone. NOTATION is the band's
	 * last row (`NotationFields`; Dann, 2026-12-02), drawn by `+page.svelte`'s `analysisGroup`.
	 * The dictionary loading bar stays here.
	 */
	import type { Snippet } from 'svelte';
	import type { LoaderState } from '$lib/loader';
	import { t, tv, type Language } from '$lib/i18n';
	import ProgressLine from '$lib/components/ProgressLine.svelte';
	import { megabytes } from '$lib/omr/wait';

	interface Props {
		loaderState: LoaderState;
		language: Language;
		/** Whether a word is selected, so the inspector has something to draw. */
		showInspector: boolean;
		/** The inspector, wired in `+page.svelte` where its state lives. */
		consoleContent?: Snippet;
	}

	let {
		loaderState,
		language,
		showInspector,
		consoleContent,
	}: Props = $props();

	/* Lane 147: the dictionary's first load is the shared progress line, one part, in sage. It never falls: today's loader runs 0 to 1 once per
	   file, so a phase that restarts holds the line where it was. Pulse only while the size is unknown (progress -1). Lane 146b adds
	   `receivedBytes` and `totalBytes`; until it merges they are read behind a check, and the bytes line stays away. */
	let held = $state(0);
	$effect(() => {
		if (!loaderState.isLoading) held = 0;
		else if (loaderState.progress >= 0) held = Math.max(held, loaderState.progress);
	});
	const sizes = $derived(loaderState as LoaderState & { receivedBytes?: number | null; totalBytes?: number | null });
	const bytesLine = $derived(
		typeof sizes.receivedBytes === 'number' && typeof sizes.totalBytes === 'number' && sizes.totalBytes > 0
			? tv('dict.bytes', language, { done: megabytes(sizes.receivedBytes, language), total: megabytes(sizes.totalBytes, language) })
			: null
	);
</script>

<!-- N.201: THE BAND HEAD REPLACES THE STATION HEADER, and "171ms" LEAVES
     (brief r2 step 4.3; the machine's term, CONTRACT section 3 tether 22). ANALYSIS is
     a band after INPUT; this is its body, drawn above NOTATION. The
     dictionary loading bar stays here. -->
<div class="station console-section">
	<div class="station-body" id="station-analysis">
		{#if showInspector && consoleContent}
			{@render consoleContent()}
		{:else}
			<div class="console-placeholder-body">
				{#if loaderState.isLoading}
					<div class="dict-progress">
						<span class="dict-progress-text">{t('dict.loading', language)}</span>
						<ProgressLine
							parts={[{ id: 'dict', label: '', weight: 1 }]}
							current="dict"
							within={held}
							pulse={loaderState.progress < 0}
							label={t('dict.loading', language)}
							valueText={bytesLine ?? undefined}
							tone="sage"
							columns="shrink"
						/>
						{#if bytesLine}<span class="dict-progress-text">{bytesLine}</span>{/if}
					</div>
				{:else}
					<p class="placeholder-hint">
						{t('console.selectWord', language)}
					</p>
				{/if}
			</div>
		{/if}
	</div>
</div>

<style>
	/* Twinned on `RootPanel`'s and `SongList`'s: the body is its own flex
	   column and the header is not in it, so the header's own gap is the whole
	   gap to the first entry. Dann's ruling 2 of 2026-08-20. */
	.station-body {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	/* Analysis takes the frame's station recipe and adds only
	   `overflow: visible`, which the Inspector needs. Its border and padding
	   used to be declared in `RootPanel`; they are `Drawer.svelte`'s
	   `.group :global(.station)` now. */
	.console-section {
		overflow: visible;
	}

	.console-placeholder-body {
		min-height: 365px;
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding: 0 0.5rem;
	}

	.placeholder-hint {
		font-family: var(--font-serif);
		font-size: var(--text-2);
		font-style: italic;
		color: var(--ink-tertiary);
	}

	/* ── Dictionary progress (lane 147: the shared progress line) ── */
	/* `RootPanel` keeps no copy: the progress line is drawn here and nowhere else. */

	.dict-progress {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		align-items: center;
		width: 60%;
	}

	.dict-progress-text {
		font-size: var(--text-2);
		color: var(--ink-tertiary);
		font-family: var(--font-sans);
	}

</style>
