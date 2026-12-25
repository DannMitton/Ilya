<!--
	MetadataFields: the song's title, opus, composer, poet, and translator, and
	the reset. One instance serves both of Studio's documents, so a name typed
	once is the name everywhere.
-->
<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import { savedFlag, settle } from '$lib/components/Field/settle-field';
	import SavedNote from '$lib/components/Field/SavedNote.svelte';
	import { COMPOSERS, POETS } from '$lib/composers-poets';
	import type { SongMetadata } from '$lib/types';
	import SearchableSelect from './SearchableSelect.svelte';
	import PaperSizeRow from './PaperSizeRow.svelte';

	interface Props {
		metadata: SongMetadata;
		language: Language;
		onchange: (meta: SongMetadata) => void;
		/**
		 * Fields auto-populated from a score header (§A.6; Kimi's Q1
		 * ruling, 2026-07-13): each carries a subtle "from score" tag
		 * that the caller removes on first edit. Optional, and still
		 * optional: a caller
		 * with no score header behind it need not.
		 */
		fromScore?: ReadonlySet<string>;
		/**
		 * "Revert to score header" affordance (Kimi's Q2 ruling): shown
		 * only when a score header exists to revert to.
		 */
		onrevert?: () => void;
		/* N.65 ship B's `expanded` and `ontoggle` LEFT AT N.108 increment 1.
		   Piece retracted like every other header while staying pinned, on
		   Dann's ruling of 2026-08-21 ("a retracted anchor is still pinned, it
		   is just short"), and that was the header that gave the middle of the
		   drawer its height back. There is no pinned anchor and no header
		   here now: the Piece band carries the affordance, and this component
		   renders only while it is open. */
	}

	let {
		metadata,
		language,
		onchange,
		fromScore = undefined,
		onrevert = undefined,
	}: Props = $props();

	// QUEUE row 62: Enter or leaving a field settles it, and a quiet "Saved" follows.
	let titleSaved = $state(false);
	let opusSaved = $state(false);
	const titleFlag = savedFlag((v) => (titleSaved = v));
	const opusFlag = savedFlag((v) => (opusSaved = v));

	function handleMetaField(field: keyof SongMetadata, value: string) {
		onchange({ ...metadata, [field]: value });
	}

	/** The three people, each picked from a list. A translator is picked from the poets. */
	const PEOPLE = [
		{ field: 'composer', entries: COMPOSERS },
		{ field: 'poet', entries: POETS },
		{ field: 'translator', entries: POETS },
	] as const;

	const EMPTY = { title: '', opus: '', composer: '', poet: '', translator: '' } as const;

	const hasMetadata = $derived((Object.keys(EMPTY) as (keyof typeof EMPTY)[]).some((field) => metadata[field] !== ''));

	function resetMetadata() {
		onchange({ ...metadata, ...EMPTY });
	}
</script>

<!-- NO HEADER HERE: the Piece band draws the one that opens this body
     (`Drawer.svelte`), so this component is rendered only when it is open. -->
<div class="metadata-body">
	<div class="meta-fields" id="station-metadata">
		<div class="meta-field-wrap">
			<input
				type="text"
				class="meta-input"
				placeholder={t('meta.title', language)}
				value={metadata.title}
				oninput={(e) => handleMetaField('title', (e.target as HTMLInputElement).value)}
				use:settle={{ onsettle: titleFlag.show }}
			/><SavedNote shown={titleSaved} {language} />
			{#if fromScore?.has('title')}<span class="meta-from-score">{t('meta.fromScore', language)}</span>{/if}
		</div>

		<div class="meta-field-wrap">
			<input
				type="text"
				class="meta-input"
				placeholder={t('meta.opus', language)}
				value={metadata.opus}
				oninput={(e) => handleMetaField('opus', (e.target as HTMLInputElement).value)}
				use:settle={{ onsettle: opusFlag.show }}
			/><SavedNote shown={opusSaved} {language} />
			{#if fromScore?.has('opus')}<span class="meta-from-score">{t('meta.fromScore', language)}</span>{/if}
		</div>

		{#each PEOPLE as { field, entries } (field)}
			<div class="meta-field-wrap">
				<SearchableSelect
					{entries}
					value={metadata[field]}
					placeholder={t(`meta.${field}`, language)}
					{language}
					onchange={(value) => handleMetaField(field, value)}
				/>
				{#if fromScore?.has(field)}<span class="meta-from-score meta-from-score-select">{t('meta.fromScore', language)}</span>{/if}
			</div>
		{/each}
	</div>
	<div class="meta-reset-row">
		{#if onrevert}
			<button class="btn-reset" onclick={onrevert}>
				{t('meta.revertToScore', language)}
			</button>
		{/if}
		<button
			class="btn-reset"
			disabled={!hasMetadata}
			onclick={resetMetadata}
		>
			{t('meta.reset', language)}
		</button>
	</div>
	<PaperSizeRow {language} />
</div>

<style>
	.metadata-body {
		padding-bottom: 12px;
	}

	.meta-fields {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.meta-field-wrap {
		position: relative;
	}

	/* The §A.6 provenance tag: subtle, non-blocking, removed by the
	   caller on the field's first edit (Kimi's Q1 refinement). */
	.meta-from-score {
		position: absolute;
		right: 8px;
		top: 50%;
		transform: translateY(-50%);
		pointer-events: none;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-style: italic;
		color: var(--ink-tertiary);
	}

	.meta-from-score-select {
		right: 28px; /* clear of the dropdown chevron */
	}

	.meta-input {
		width: 100%;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-primary);
		background: var(--control-surface);
		border: 1px solid var(--stone-300);
		border-radius: 6px;
		padding: 0.25rem 0.5rem;
		box-sizing: border-box;
	}

	.meta-input::placeholder {
		color: var(--ink-tertiary);
	}

	.meta-reset-row {
		display: flex;
		justify-content: flex-end;
		margin-top: 0.25rem;
	}

	/* Pill ends, as ruled in `RepertoirePanel.svelte`. */
	.btn-reset {
		padding: 0.5rem 0.5rem;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 500;
		border: none;
		border-radius: 999px;
		background: transparent;
		color: var(--stone-500);
		cursor: pointer;
		transition: opacity 0.12s;
	}

	.btn-reset:hover:not(:disabled) {
		opacity: 0.85;
	}

	.btn-reset:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
</style>
