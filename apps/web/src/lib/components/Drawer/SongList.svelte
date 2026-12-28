<script lang="ts">
	/**
	 * The songs on this device. Naming, order, and what each act does are in `$lib/library/songs.ts`, where a test can reach them; the rename draft is
	 * the only state here.
	 *
	 * Where the browser gives Ilya no library, there is room for one song, so New song and Delete are not drawn and the list says why (`closed`).
	 * Delete is also withheld from the last song, because there would be none to open.
	 */
	import IlyaName from '$lib/components/IlyaName.svelte';
	import { tick } from 'svelte';
	import { fillSlots } from '$lib/phrasing';
	import Ru from '$lib/components/Ru.svelte';
	import { t, type Language } from '$lib/i18n';
	import type { SongRow } from '$lib/library/songs';

	interface Props {
		songs: SongRow[];
		activeId: string;
		/** False where the driver cannot hold two songs. */
		plural: boolean;
		/** The library would not open, so its songs are out of sight and this tab keeps one. */
		closed: boolean;
		/** Why the last act on the library did not happen. Never silent. */
		error: string | null;
		/** What a row says when its record could not be read, and when a newer Ilya wrote it. */
		unreadable: string;
		/** The same, under a song that is not the open one: Export this song exports the open one. */
		notes: readonly string[];
		newerIlya: string;
		language: Language;
		onopen: (id: string) => void;
		onnew: () => void;
		onrename: (id: string, name: string) => void;
		ondelete: (id: string) => void;
	}

	let {
		songs,
		activeId,
		plural,
		closed,
		error,
		unreadable,
		notes,
		newerIlya,
		language,
		onopen,
		onnew,
		onrename,
		ondelete,
	}: Props = $props();

	let renamingId = $state<string | null>(null);
	let draft = $state('');
	let inputEl = $state<HTMLInputElement | undefined>(undefined);

	const canDelete = $derived(plural && songs.length > 1);

	async function startRename(row: SongRow): Promise<void> {
		renamingId = row.id;
		// The DRAWN label, not the stored name, so a singer renaming a song that
		// has never been named starts from what they can see rather than from an
		// empty box. Accepting it unchanged stores that name, which is the right
		// outcome: they looked at it and said yes.
		draft = row.label;
		// Focused here rather than with `autofocus`, which raises `a11y_autofocus`
		// and would move the web-check gate.
		await tick();
		inputEl?.select();
	}

	function commitRename(): void {
		const id = renamingId;
		const name = draft.trim();
		renamingId = null;
		// An empty box is not a name. It returns the song to unnamed, and the
		// list draws its placeholder again, which is a legitimate thing to want.
		if (id !== null) onrename(id, name);
	}

	function cancelRename(): void {
		renamingId = null;
	}

	function onRenameKey(event: KeyboardEvent): void {
		if (event.key === 'Enter') {
			event.preventDefault();
			commitRename();
		} else if (event.key === 'Escape') {
			event.preventDefault();
			cancelRename();
		}
	}
</script>

<!-- No header here: REPERTOIRE's band draws the name and the chevron (`Drawer.svelte`). -->
<div class="station song-list">
	<div class="station-body" id="station-songs">
	<ul class="songs">
		{#each songs as song (song.id)}
			<li class="song-row" class:is-open={song.id === activeId}>
				{#if renamingId === song.id}
					<input
						class="song-name-input"
						bind:this={inputEl}
						bind:value={draft}
						aria-label={t('songs.nameLabel', language)}
						onkeydown={onRenameKey}
					/>
					<button type="button" class="song-btn" onclick={cancelRename}>
						{t('songs.cancel', language)}
					</button>
					<button type="button" class="song-btn" onclick={commitRename}>
						{t('songs.save', language)}
					</button>
				{:else}
					<button
						type="button"
						class="song-open"
						aria-current={song.id === activeId ? 'true' : undefined}
						aria-label={fillSlots(t('songs.openAria', language), [song.label])}
						onclick={() => onopen(song.id)}
					>
						<Ru text={song.label} />
					</button>
					<!-- Rename and Delete show on the open song only; the other rows read as titles. A row that cannot be read keeps both (below). -->
					{#if song.id === activeId || song.readFailure}
						<button type="button" class="song-btn" onclick={() => void startRename(song)}>
							{t('songs.rename', language)}
						</button>
						{#if canDelete}
							<button type="button" class="song-btn" onclick={() => ondelete(song.id)}>
								{t('songs.delete', language)}
							</button>
						{/if}
					{/if}
				{/if}
			</li>
			{#if song.readFailure}
				<!-- Ilya never saves over a record it cannot read and never deletes it (an import of a good copy takes its place), so the row stays and says what is wrong, in a whole
				     sentence, because its last clause is how to save the song. Deleting it stays the singer's own choice. -->
				<li class="song-note-row">
					<p class="song-note"><IlyaName text={song.readFailure === 'newer-schema' ? newerIlya : song.readFailure === 'read-failed' ? t('song.readFailed', language) : unreadable} /></p>
					{#if song.readFailure === 'read-failed' && song.id === activeId}
						<p class="song-note"><IlyaName text={t('song.readFailed.open', language)} /></p>
					{/if}
				</li>
			{/if}
		{/each}
	</ul>

	{#if closed}
		<p class="song-note"><IlyaName text={t('storage.libraryClosed', language)} /></p>
	{/if}

	{#each notes as note}<p class="song-note"><IlyaName text={note} /></p>{/each}

	{#if error}
		<!-- No act on the library is silent. -->
		<p class="song-error"><IlyaName text={error} /></p>
	{/if}

	{#if plural}
		<div class="new-row">
			<button type="button" class="new-btn quiet-pill" onclick={onnew}>{t('songs.new', language)}</button>
		</div>
	{/if}
	</div>
</div>

<style>
	/* `station` beside it is the drawer frame's name for the same box (`Drawer.svelte`). */
	.song-list {
		display: block;
	}

	.songs {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.song-row {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	/* The name takes the room, and the two verbs take what is left. */
	.song-open {
		flex: 1 1 auto;
		min-width: 0;
		overflow: hidden;
		padding: var(--space-4) var(--space-8);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		text-align: left;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--ink-primary);
		background: none;
		border: 1px solid transparent;
		border-radius: 6px;
		cursor: pointer;
	}

	.song-open:hover {
		background: rgb(0 0 0 / 0.04);
	}

	/* THE SONG YOU ARE IN, AND NOT A TEXT FIELD. A border here read as an
	   input, because every other bordered box in this drawer is one, and the
	   rename box is literally that shape. A rule down the left edge and the
	   drawer's own sage say "you are here" without borrowing a field's clothes.
	   Weight carries it too, so it does not rest on colour alone. */
	.is-open .song-open {
		font-weight: 600;
		color: var(--ink-primary);
		border-left: 3px solid var(--sage);
		border-radius: 0 6px 6px 0;
		background: rgb(0 0 0 / 0.03);
	}

	.song-name-input {
		flex: 1 1 auto;
		min-width: 0;
		padding: var(--space-4) var(--space-8);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-primary);
		background: var(--control-surface);
		border: 1px solid var(--stone-600);
		border-radius: 6px;
	}

	/* A round-ended button, as every button in the drawer is. `.song-open` is not one: it is the row that names the song, and `.is-open` draws it
	   with a rule down its left edge. */
	.song-btn {
		flex: 0 0 auto;
		padding: var(--space-4) var(--space-8);
		font-family: var(--font-sans);
		font-size: var(--text-1);
		color: var(--ink-secondary);
		background: none;
		border: 1px solid transparent;
		border-radius: 999px;
		cursor: pointer;
	}

	.song-btn:hover {
		border-color: var(--stone-600);
	}

	/* A finger's floor. */
	@media (pointer: coarse) {
		.song-btn { min-height: 44px; min-width: 44px; }
	}

	.new-row {
		margin-top: var(--space-4);
		margin-bottom: var(--space-8);
	}

	/* The unreadable sentence, in the drawer's own quiet register: the same
	   family, size, and colour as .song-error, indented under the row it belongs
	   to so it reads as that row's note rather than as the list's. */
	.song-note-row {
		display: block;
	}

	.song-note {
		margin: 0 0 var(--space-4) var(--space-8);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		line-height: 1.4;
		color: var(--ink-secondary);
	}

	.song-error {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		line-height: 1.4;
		color: var(--ink-secondary);
	}
</style>
