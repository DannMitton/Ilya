<script lang="ts">
	/**
	 * SongList.svelte — N.67 step 4b, the library door.
	 *
	 * THE DOOR IS IN THE DRAWER, NOT ON THE PAPER (CONTRACT §6: the drawer
	 * manipulates, the page displays and prints). It sits beside the binder row,
	 * which is where song-level controls already live.
	 *
	 * NO LOGIC LIVES HERE. Vitest never compiles a `.svelte` file, so naming,
	 * ordering, and the six operations are all in `$lib/library/songs.ts`, which
	 * is plain TypeScript and gate-checked. What is left in this file is the
	 * rename draft, which is a text box's own state and nothing else's.
	 *
	 * ON THE LEGACY DRIVER, New song and Delete DO NOT RENDER. Six localStorage
	 * keys have no room for a second song, and a control that cannot work is
	 * worse than no control. The door shows the one song it has, and since lane 185
	 * it says why the others are out of sight (`closed`). Delete is withheld on the same rule when there
	 * is only one song left, because there would be no survivor to open.
	 */
	import IlyaName from '$lib/components/IlyaName.svelte';
	import { tick } from 'svelte';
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
		/** Why the last act on the library did not happen. N.27: never silent. */
		error: string | null;
		/**
		 * N.67 step 6, design §4. What a row says when its record could not be
		 * read, and when it was written by a newer Ilya. Handed in rather than
		 * looked up: this file holds no dictionary, for the same reason it holds
		 * no logic.
		 */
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

<!-- N.201: THE BAND HEAD REPLACES THE STATION HEADER. REPERTOIRE is a band now
     (`Drawer.svelte`), which draws the name and the chevron and holds this list
     as its body, so the `StationHeader` this file drew is gone and the open
     state is the band's. -->
<div class="station song-list">
	<!-- N.65 ship one. THE BODY IS ITS OWN FLEX COLUMN. `.song-list` used to
	     be the column, so its 6px gap landed between the header and the list
	     ON TOP of the header's own 0.4rem, and SONGS measured 12.39px to its
	     first entry where every other station measured 6.39px. That is Dann's
	     ruling 2, and this is where it was broken. The 6px between the list,
	     the error, and New song is unchanged; it just belongs to the body
	     now instead of to the whole station. -->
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
						aria-label={t('songs.openAria', language).replace('%s', song.label)}
						onclick={() => onopen(song.id)}
					>
						<Ru text={song.label} />
					</button>
					<!-- N.201: Rename and Delete show on the song in hand only; the
					     other rows read as titles. A row that cannot be read keeps
					     both (its recorded reason, below). -->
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
				<!-- N.67 step 6, design §4. ILYA NEVER SAVES OVER THE RECORD AND NEVER
				     DELETES IT (an import of a good copy takes its place), so the row stays and says what is wrong with it. The
				     whole sentence rather than a mark, because its last sentence is the
				     salvage path and a badge cannot carry that. Rename and Delete are
				     still drawn: a rename is a write this song refuses, and deleting
				     it is the singer's own choice to make. -->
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
		<!-- N.27: no act on the library is silent. Unstyled beyond its
		     neighbours, like every other notice in this drawer. -->
		<p class="song-error"><IlyaName text={error} /></p>
	{/if}

	{#if plural}
		<div class="new-row">
			<button type="button" class="new-btn" onclick={onnew}>{t('songs.new', language)}</button>
		</div>
	{/if}
	</div>
</div>

<style>
	/* N.65 ship one. A plain block. The station's gap is the header's alone,
	   and the body below keeps the 6px this rule used to spend on both.

	   N.108 increment 1: the root also carries `station`, which is what
	   `Drawer.svelte`'s group frame styles. The class is added rather than
	   substituted because `.song-list` is this file's own name for its own
	   box and `station` is the frame's name for the same box; one file must
	   not have to know the other's rules, only its vocabulary. */
	.song-list {
		display: block;
	}

	.station-body {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.songs {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.song-row {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	/* The name takes the room, and the two verbs take what is left. */
	.song-open {
		flex: 1 1 auto;
		min-width: 0;
		overflow: hidden;
		padding: 0.25rem 0.5rem;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		text-align: left;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--ink-primary, #1a1612);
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
		color: var(--ink-primary, #1a1612);
		border-left: 3px solid var(--sage);
		border-radius: 0 6px 6px 0;
		background: rgb(0 0 0 / 0.03);
	}

	.song-name-input {
		flex: 1 1 auto;
		min-width: 0;
		padding: 0.25rem 0.5rem;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-primary, #1a1612);
		background: var(--control-surface);
		border: 1px solid var(--stone-600, #57534e);
		border-radius: 6px;
	}

	/* PILL ENDS, N.108 increment 4. Ruled by Dann 2026-09-03 from the
	   calibration ritual's own two buttons (`CalibrationWizard.svelte`'s
	   `.wizard-primary` and `.wizard-secondary`, `border-radius: 999px`):
	   "The buttons shown here can form the template. Can we make other
	   buttons share its rounded ends?" Only the corners move; the fill, the
	   border, the type and the padding are untouched.

	   `.song-open` is NOT changed: it is the row that names the song, not a
	   button on it, and `.is-open` draws it with a rule down its left edge. */
	.song-btn {
		flex: 0 0 auto;
		padding: 0.25rem 0.5rem;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		color: var(--ink-secondary);
		background: none;
		border: 1px solid transparent;
		border-radius: 999px;
		cursor: pointer;
	}

	.song-btn:hover {
		border-color: var(--stone-600, #57534e);
	}

	/* A finger's floor, 44 px (lane 201, audit g-4.3). */
	@media (pointer: coarse) {
		.song-btn { min-height: 44px; min-width: 44px; }
	}

	/* RootPanel's .button-row / .action-btn / .btn-ghost are scoped to RootPanel,
	   so New song rendered as a bare browser button beneath two ghost buttons it
	   was supposed to twin. These are those rules, value for value, with the one
	   change the grid needs: one control, not three columns. */
	.new-row {
		margin-top: 4px;
		margin-bottom: 0.5rem;
	}

	/* PILL ENDS, N.108 increment 4. Ruled by Dann 2026-09-03 from the
	   calibration ritual's own two buttons (`CalibrationWizard.svelte`'s
	   `.wizard-primary` and `.wizard-secondary`, `border-radius: 999px`):
	   "The buttons shown here can form the template. Can we make other
	   buttons share its rounded ends?" Only the corners move; the fill, the
	   border, the type and the padding are untouched. */
	.new-btn {
		padding: 0.5rem 0.5rem;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 500;
		color: var(--stone-500);
		background: transparent;
		border: 1px solid var(--stone-600, #57534e);
		border-radius: 999px;
		cursor: pointer;
		transition: opacity 0.12s;
	}

	/* The unreadable sentence, in the drawer's own quiet register: the same
	   family, size, and colour as .song-error, indented under the row it belongs
	   to so it reads as that row's note rather than as the list's. */
	.song-note-row {
		display: block;
	}

	.song-note {
		margin: 0 0 4px 0.5rem;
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
