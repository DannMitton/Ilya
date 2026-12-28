<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import IlyaName from '$lib/components/IlyaName.svelte';
import SongList from './SongList.svelte';
import StationHeader from './StationHeader.svelte';
import type { SongRow } from '$lib/library/songs';
import { STATION_IDS, type SectionSet } from './sections.svelte';

	/*
	 * REPERTOIRE's contents: the song list, and EXPORT AND IMPORT.
	 *
	 * Older comments and rulings name this file `RootPanel`, from when it held
	 * the whole drawer. The intake is `IntakePanel.svelte`, ANALYSIS is
	 * `AnalysisStation.svelte`, and the metadata is `MetadataFields.svelte`.
	 */
	interface Props {
		language: Language;
		onexport: () => void;
		onimport: () => void;
		onexportall: () => void;
		/** What the last export or import has to say, an error first. Drawn under the buttons it answers. */
		notices?: readonly string[];
		/** The device holds a voice or glossary words, which Export everything carries and Export this song does not. */
		holdsMore?: boolean;
		/** The song list's props, passed whole. */
		songLibrary: {
			songs: SongRow[];
			activeId: string;
			plural: boolean;
			closed: boolean;
			error: string | null;
			/** What a row says when its record cannot be read. */
			unreadable: string;
			/** What this browser may do to the library. */
			notes: readonly string[];
			/** What a row says when a newer Ilya wrote it. */
			newerIlya: string;
			onopen: (id: string) => void;
			onnew: () => void;
			onrename: (id: string, name: string) => void;
			ondelete: (id: string) => void;
		};
		/** The drawer's one open set (`sections.svelte.ts`). */
		sections: SectionSet;
	}

	let {
		language,
		onexport,
		onimport,
		onexportall,
		notices = [],
		holdsMore = false,
		songLibrary,
		sections,
	}: Props = $props();
</script>

<!-- REPERTOIRE's contents: the song list, then EXPORT AND IMPORT as a station under it. -->
<SongList {language} {...songLibrary} />


<!-- EXPORT AND IMPORT, one row of three columns at any count. Export all is drawn above one song, or when the device holds more than songs:
     otherwise it says the same thing as the button beside it. -->
<div class="station">
	<StationHeader
		label={t('binder.heading', language)}
		capitals
		expanded={sections.has(STATION_IDS.binder)}
		ontoggle={() => sections.toggle(STATION_IDS.binder)}
		controls="station-binder"
	/>
	{#if sections.has(STATION_IDS.binder)}
	<div class="station-body" id="station-binder">
	<div class="output-row">
		<!-- The order is Dann's (2026-09-10). -->
		{#if songLibrary.songs.length > 1 || holdsMore}
			<button class="quiet-pill" onclick={onexportall}>{t('binder.exportAll', language)}</button>
		{/if}
		<button class="quiet-pill" onclick={onexport}>{t('binder.export', language)}</button>
		<button class="quiet-pill" onclick={onimport}>{t('binder.import', language)}</button>
	</div>
	<!-- The region stands before it has anything to say, so a screen reader hears the message arrive. -->
	<div class="output-notices" role="status">
		{#each notices as notice}<p><IlyaName text={notice} /></p>{/each}
	</div>
	</div>
	{/if}
</div>

<style>
	/* Three equal columns. */
	.output-row {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-8);
	}
	.output-notices p {
		margin: var(--space-8) 0 0;
	}
</style>
