<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { LoaderState } from '$lib/loader';
	import { t, type Language } from '$lib/i18n';
	import { countText } from './bandState';
	import IntakeCamera, { pointer } from './IntakeCamera.svelte';
	import IntakeViews from './IntakeViews.svelte';
	import { inputViews } from '$lib/text/input-views.svelte';
	import type { TextArrival } from '$lib/one-action';
	import TempoReceipt from '$lib/tempo/TempoReceipt.svelte';
	import ClefReceipt from '$lib/score/ClefReceipt.svelte';
	import { POEM_ACCEPT } from '$lib/score/ingestion/poem-file';
	import KeyReceipt from '$lib/melody/KeyReceipt.svelte';
	import type { TranspositionRulerState } from '$lib/melody/transposition-ruler-state.svelte';
	/*
	 * IntakePanel.svelte: THE INPUT BAND'S CONTENTS AND NOTHING ELSE.
	 *
	 * RULED BY DANN 2026-09-07: "The intake becomes its own group band
	 * between Piece and Text, named INPUT, painted sage like Text (hue names
	 * place: it is text); it holds the whole intake frame (field, receipts,
	 * Choose a file, the drop hint, the button) and nothing else; Piece keeps
	 * the name, metadata, repertoire, and export and import."
	 *
	 * Its band opens and closes like every other (`Drawer.svelte`); inside it
	 * nothing has a header of its own.
	 */
	interface Props {
		inputText: string;
		loaderState: LoaderState;
		transcribeError: string;
		language: Language;
		/**
		 * N.135 STAGE 3, RULED BY DANN 2026-10-16: THE FIELD HAS TWO VIEWS, Poem
		 * and Lyrics (`IntakeViews.svelte`). `inputText` is the LYRICS (the sung
		 * text, what seats and transcribes, `SongRecord.poem`); these four carry
		 * the other view. `songId` lets the view last used be remembered for the
		 * session, `poemText` is the poet's published text, `onpoemedit` is a
		 * Poem edit (it seats nothing), and `onclearpoem` is Clear on the Poem
		 * receipt, which empties only the Poem.
		 */
		songId: string;
		poemText: string;
		onpoemedit: (text: string, how: TextArrival) => void;
		onclearpoem: () => void;
		/**
		 * The score engine's answers, rendered under the frame. A snippet
		 * rather than props, so the uploader's wiring (its restore source, its
		 * `{#key}` on the open song, its arrival handler and the
		 * `INCLUDE_MARKUP_INSIGHTS` gate) stays in `+page.svelte` where the rest of it
		 * lives and nothing is drilled through here.
		 */
		sourceScore?: Snippet;
		/**
		 * N.108-5, RULED BY DANN 2026-09-07. The second argument is HOW the
		 * text got here, because a paste transcribes at once and a keystroke
		 * after a quiet pause. This component is the only place that can tell
		 * them apart: the answer is on the `InputEvent`, and by the time
		 * `+page.svelte` has a string it is gone.
		 */
		oninput: (text: string, how: TextArrival) => void;
		/**
		 * Cmd+Enter: transcribe now, without waiting for the typing pause.
		 * There is no button for it (Dann, 2026-09-16: "yes, remove the
		 * button"); text transcribes on paste and after a pause (`oninput`).
		 */
		onflush: () => void;
		onclear: () => void;
		/** The transcription's own count, shown once there has been one. */
		wordCount: number;
		/**
		 * N.115. The poem's own measure, for its receipt. IT CAME FROM HERE and
		 * went up to `+page.svelte`: Input's closed state line needs the same
		 * number, and two derivations of one count are two answers waiting to
		 * disagree. Blank lines are not lines of verse.
		 */
		lineCount: number;
		hasResults: boolean;
		/** The ACCEPTED score, or null. Not a file mid-flight. */
		score: { fileName: string } | null;
		/**
		 * N.134, RULED BY DANN 2026-09-10: the poem in the box is the score's own
		 * words, so its receipt carries `from score`, the Piece fields' tag.
		 * Derived in `+page.svelte`, where the score and the poem both live.
		 */
		poemFromScore?: boolean;
		/**
		 * The poem shown is the score's words, derived and not stored
		 * (`+page.svelte`, `derivedPoem`). DESK DEFAULT 2026-09-24: its receipt
		 * offers Replace but not Clear, because there is nothing stored to clear.
		 */
		poemDerived?: boolean;
		/** A file arrived at the one field, by drop or by picker. */
		onfile: (file: File) => void;
		/** Clear on the SCORE receipt. Leaves the poem alone. */
		onclearscore: () => void;
		/** The song's key and its ruler, for the KEY receipt. Absent where MELODY is walled off. */
		keyRuler?: TranspositionRulerState;
		/* NO SYLLABLE LINE HERE, RULED BY DANN 2026-09-17: two copies of the
		   syllabified text confuse the singer, and moving between drawer and
		   Loupe to place syllables is inconvenient, worst on a phone. The row
		   stands in the Loupe (`LoupeSyllables.svelte`), beside its notes. */
	}

	let {
		inputText,
		songId,
		poemText,
		onpoemedit,
		onclearpoem,
		loaderState,
		transcribeError,
		language,
		sourceScore,
		oninput,
		onflush,
		onclear,
		wordCount,
		lineCount,
		hasResults,
		score,
		poemFromScore = false,
		poemDerived = false,
		onfile,
		onclearscore,
		keyRuler,
	}: Props = $props();

	/* Whether the field holds nothing: the sage hover and the poem's receipt both ask it. */
	const view = $derived(inputViews.view);
	const shownText = $derived(view === 'poem' ? poemText : inputText);
	const sourceIsEmpty = $derived(shownText === '');
	const shownLines = $derived(view === 'poem' ? poemText.split('\n').filter((l) => l.trim() !== '').length : lineCount);

	const charCount = $derived(inputText.length);
	const showWarning = $derived(charCount > 5000);

	/**
	 * N.70 (Dann's ruling, 2026-08-16), MOVED HERE WITH THE PICKER IT GOVERNS.
	 * It was `ScoreUploader`'s until N.108 increment 2 gave the drawer one
	 * intake; the reasoning is his and is reproduced whole rather than cited,
	 * because a ruling that lives one file away from the line it governs is a
	 * ruling that gets deleted by someone tidying.
	 *
	 * iOS matches `accept` by REGISTERED TYPE, not by the string, and it has no
	 * registration for `.musicxml`, `.mnx`, `.musx`, or `.mscz`. So on a phone
	 * every format Ilya can actually read is greyed out and unselectable, while
	 * PDF and images, which iOS does have registrations for, stay pickable.
	 * Dann hit this on his own iPhone, 2026-08-16.
	 *
	 * A narrower MIME list was considered and rejected: iOS would need a type
	 * registration it probably does not have, so it could fail exactly as
	 * silently. Dropping the attribute cannot half-work.
	 *
	 * Nothing is loosened about what Ilya ACCEPTS: the sniff reads the bytes and
	 * every refusal is named. This only changes which files the picker will let
	 * a singer point at.
	 *
	 * The test is the POINTER, the one `IntakeCamera` reads. It was a width, so
	 * every laptop under 1400 px got the unfiltered picker (N.204 g-4.12).
	 *
	 * N.108 increment 4: THERE IS ONE PICKER NOW and this rule governs it, as
	 * it governed the two before. The photograph picker that carried the same
	 * rule with an `image/*` filter is gone; `image/*` is still in ACCEPT, so
	 * a photograph is pickable on a fine pointer and every kind is pickable on
	 * a coarse one, which is the whole of N.70.
	 */
	const ACCEPT = `.mnx,.json,.xml,.musicxml,.mxl,.musx,.mscz,.pdf,image/*,${POEM_ACCEPT}`;
	const acceptList = $derived(pointer.coarse ? undefined : ACCEPT);

	let dragging = $state(false);
	let views = $state<ReturnType<typeof IntakeViews> | undefined>(undefined);
	let fileInputEl = $state<HTMLInputElement | undefined>(undefined);

	function chooseFile(): void {
		fileInputEl?.click();
	}

	function onPick(e: Event): void {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		input.value = ''; // reset so the same file can be re-selected
		if (file) onfile(file);
	}

	/* A FILE DROP IS TAKEN AND A TEXT DROP IS NOT. `preventDefault` runs only
	   where `dataTransfer` actually carries a file, so dropping selected text
	   onto the field still inserts it the way a textarea always has. Dragover
	   is prevented unconditionally, because without it the browser refuses the
	   drop before this handler ever sees it. */
	function onDrop(e: DragEvent): void {
		dragging = false;
		const file = e.dataTransfer?.files?.[0];
		if (!file) return;
		e.preventDefault();
		onfile(file);
	}

	function onDragOver(e: DragEvent): void {
		e.preventDefault();
		dragging = true;
	}

	function onDragLeave(): void {
		dragging = false;
	}

	/** Replace on the POEM's receipt. The field never left, so this is what
	 *  Replace means where it did not: the poem is selected and the next thing
	 *  typed or pasted takes its place. Nothing is destroyed by pressing it. */
	function replacePoem(): void {
		views?.selectAll();
	}

	/* A PICTURE PICKED OR DROPPED asks in place whether it is a poem or a score,
	   and `ScoreUploader.svelte` reads it and says what it found, under the field.
	   The camera glyph in the field's corner (row 2e) is for a phone only: it
	   opens the phone's camera, which nothing else does (`IntakeCamera.svelte`). */

	/* WHETHER AN INPUT WAS TYPED OR ARRIVED WHOLE (`arrivalOf`, `WHOLE`, N.108-5)
	   AND CMD+ENTER (`onflush`, N.145) MOVED WITH THE TEXTAREA to
	   `IntakeViews.svelte`, unchanged. */
</script>

<!-- ── THE INTAKE. It draws no label: an accessible name says what it is
     (`source.heading`). The dictionary's failure is told here, because this
     is where a poem waits for the dictionary. -->
<div class="station station-intake">
	<h3 class="visually-hidden">{t('source.heading', language)}</h3>
	<div class="station-body">
	{#if loaderState.error}
		<div class="dict-status">
			<span class="status-dot error"></span>
			<span class="status-text">{loaderState.error}</span>
		</div>
	{/if}

	<!-- ═══ THE ONE FIELD (N.108 increment 2) ═══════════════════════════
	     It was two: a textarea for the poem and a drop zone for the score,
	     side by side under one heading since N.73 S2. It is one now, and the
	     kind is decided by what arrives rather than by which box it was put
	     in. The frame is Design's r2 prototype, a neutral solid
	     rule around the whole intake; the field inside it is the textarea,
	     unchanged in font, size and behaviour.

	     THE RULE IS THE DROP AFFORDANCE, and it is neutral on purpose.
	     "Hue names place" ruled sage for the text intake and lavender for the
	     score intake (Dann, 2026-07-13, ratified since). There is one place
	     now, so there is one hue and it is neither of theirs. Design drew it
	     that way and marked the fill a placeholder; it is Dann's on the walk.

	     THE DROP TARGET IS THE WHOLE FRAME, receipts and buttons included, so
	     a singer who already has a poem can still drop a score without
	     hunting for a strip of empty field. -->
	<div
		class="intake"
		class:dragging
		class:empty={sourceIsEmpty}
		ondragover={onDragOver}
		ondragleave={onDragLeave}
		ondrop={onDrop}
		role="group"
		aria-label={t('source.heading', language)}
	>
		<!-- `input.watermark` and `upload.watermark` are the receipts' tags. (Dann
		     ruled the watermark itself out of the field on 2026-09-03, and the
		     poem's tag to `poem` on 2026-09-07.) -->
		<!-- THE FIELD, AS TWO VIEWS (N.135 stage 3, ruled 2026-10-16): the pair
		     Poem | Lyrics above its top right corner, a line under it that says
		     which view this is, and the one textarea, which shows the active
		     view's text. `IntakeViews.svelte` holds all of it; the frame, the
		     drop target, and everything below stay here.

		     THE CAMERA RETURNED 2026-09-30 (row 2e), on Dann's request, and it
		     amends N.108 increment 4. That day's icon picked a FILE for OCR, and
		     it went because it, Choose a file, and Read a score from a
		     photograph "all serve the same function". This one opens the
		     CAMERA, which no other control does. On a coarse pointer (row 2k,
		     the sixth clause of 2026-08-10), not by width: a mouse-driven browser
		     ignores `capture`, so it would open Choose a file. It goes via `onPick` like any picked
		     picture (`ScoreUploader.take`, N.146). See `IntakeCamera.svelte`.
		     It stands in the field's corner, so it is the field's `corner`. -->
		<IntakeViews
			bind:this={views}
			{language}
			{songId}
			lyricsText={inputText}
			{poemText}
			disabled={loaderState.isLoading}
			{oninput}
			{onpoemedit}
			{onflush}
			scoreWords={poemDerived}
		>
			{#snippet corner()}
				{#if pointer.coarse}
					<IntakeCamera {language} disabled={loaderState.isLoading} onpick={onPick} />
				{/if}
			{/snippet}
		</IntakeViews>

		<!-- ── THE HINT IS THE FIELD'S CAPTION. N.114a, RULED BY DANN
		     2026-09-09 walking `3765314`: it moves from the foot of the frame,
		     under Choose a file, to sit directly under the textarea and above
		     the receipts. The copy is `intake.dropHint` unchanged in both
		     languages, and so is its type: it says what a file dropped on the
		     field will do, so it reads where the field is rather than three
		     controls later. Choose a file did not move. -->
		{#if score}
			<p class="intake-drop-hint">{t('intake.dropHint', language)}</p>
		{/if}

		<!-- ── THE EMPTY FIELD'S CAPTION. N.115, RULED BY DANN 2026-09-10
		     after the walk: the placeholder is "Paste, type, or drop your poem
		     here." and the line under the field is "A score or a photograph can
		     go here too, or you can choose a file." with the last three words
		     as the link and the Choose a file pill gone.

		     THE OPPOSITE GUARD FROM THE DROP HINT, and deliberately: this line
		     says what else the EMPTY field takes, and `intake.dropHint` says
		     what a second file does to a field that already holds something.
		     Only one of the two is ever drawn, in the intake hint's ruled
		     place (2026-09-09), directly under the textarea.

		     ONE SURFACE TAKES EITHER KIND, which is why Design's second dashed
		     box with its own pill is not built: two boxes say "poem here,
		     score there" and that is not true.

		     THE LINK IS A SUBSTRING OF A RULED SENTENCE, so the sentence stays
		     whole in the table where Dann reads it and this splits it here.
		     `intake.captionLink` is the phrase in each language; if it is ever
		     absent from the caption the whole sentence is drawn as text, which
		     loses the link and never loses the words. -->
		<!-- LANE 178 (Dann's VoiceOver walk, 2026-12-21): THE CAPTION STAYS UNTIL A SCORE IS IN, not only while the
		     field is empty. With a poem in and no score, the drop hint stood alone, and a keyboard or a screen
		     reader cannot drop a file, so nothing could add the score. The caption's sentence is still true with a
		     poem in, and its link is the one way in that needs no mouse. The drop hint now reads only beside a
		     score, where Replace is the keyboard's way. -->
		{#if !score}
			{@const caption = t('intake.caption', language)}
			{@const link = t('intake.captionLink', language)}
			{@const at = caption.indexOf(link)}
			<p class="intake-caption">
				{#if at === -1}
					{caption}
				{:else}
					{caption.slice(0, at)}<button type="button" class="caption-link" onclick={chooseFile}>{link}</button>{caption.slice(at + link.length)}
				{/if}
			</p>
		{/if}

		<!-- ── THE RECEIPTS, one line per kind (the prototype's).
		     Each carries its own Clear and its own Replace, and neither
		     handler can reach the other's material: the poem's Clear is
		     `onclear`, which empties `inputText`, and the score's is
		     `onclearscore`, which detaches the source and, since N.108
		     increment 3, empties the Metadata fields that score filled and
		     nothing the singer typed. The tags are
		     `input.watermark` and `upload.watermark`, the two ratified words
		     the watermarks already used, so the receipt names each kind in
		     the word the field named it in. -->
		{#if !sourceIsEmpty}
			<div class="intake-receipt receipt-poem">
				<span class="tag">{t(view === 'poem' ? 'input.watermark' : 'input.watermarkLyrics', language)}</span>
				<span class="line">{countText(shownLines, 'line', language)}</span>
				{#if hasResults && view === 'lyrics'}
					<span class="count">{countText(wordCount, 'word', language)}</span>
				{/if}
				{#if poemFromScore && view === 'lyrics'}
					<span class="from-score">{t('meta.fromScore', language)}</span>
				{/if}
				<span class="verbs">
					{#if view === 'poem'}
						<button type="button" class="receipt-btn" onclick={onclearpoem}>{t('intake.clear', language)}</button>
					{:else if !poemDerived}
						<button type="button" class="receipt-btn" onclick={onclear}>{t('intake.clear', language)}</button>
					{/if}
					<button type="button" class="receipt-btn" onclick={replacePoem}>{t('intake.replace', language)}</button>
				</span>
			</div>
		{/if}
		{#if score}
			<div class="intake-receipt receipt-score">
				<span class="tag">{t('upload.watermark', language)}</span>
				<span class="line" title={score.fileName}>{score.fileName}</span>
				<span class="verbs">
					<button type="button" class="receipt-btn" onclick={onclearscore}>{t('intake.clear', language)}</button>
					<button type="button" class="receipt-btn" onclick={chooseFile}>{t('intake.replace', language)}</button>
				</span>
			</div>
			<TempoReceipt {language} />
			<ClefReceipt {language} />
			{#if keyRuler}<KeyReceipt {keyRuler} {language} />{/if}
		{/if}

		<!-- NO CHOOSE A FILE PILL, ruled by Dann 2026-09-10: the verb is the link
		     in the field's caption, which is also a phone's way in, since a phone
		     cannot drop a file. Once there is material, Replace on each receipt
		     opens the same picker. -->

		<!-- THE ONE PICKER. N.70 governs it; see `acceptList`. -->
		<input
			type="file"
			accept={acceptList}
			class="hidden-input"
			bind:this={fileInputEl}
			onchange={onPick}
		/>
	</div>

	{#if showWarning}
		<p class="char-warning">{charCount.toLocaleString(language === 'fr' ? 'fr-CA' : 'en-CA')} {t('input.warning', language)}</p>
	{/if}

	<!-- THE SCORE ENGINE'S ANSWERS, and nothing else: `ScoreUploader` draws
	     no field of its own since N.108 increment 2. What appears here is the
	     PDF question, the clef-and-key question, the wait, the read report,
	     the fidelity banner and every named refusal, and each of them is
	     about a file that arrived at the frame directly above. -->
	{@render sourceScore?.()}

	{#if transcribeError}
		<!-- The failure of Transcribe, so it reports inside the station whose
		     button produced it, and directly under it. -->
		<p class="error-text">{transcribeError}</p>
	{/if}

	</div>
</div>

<style>
	/* ── The dictionary error, now inside the intake ──────── */
	/* It reports the dictionary Transcribe needs, so it reports where that
	   button is. Its own two rules are unchanged. */

	/* ── The dictionary progress bar left with Analysis ─────
	   `.dict-progress` and its four rules are `AnalysisStation.svelte`'s now,
	   with the markup that draws them. */

	/* ── Dictionary error (kept from original) ─────────────── */

	.dict-status {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--text-2);
	}

	.status-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.status-dot.error { background: var(--alert); }

	.status-text {
		color: var(--ink-tertiary);
		font-family: var(--font-sans);
	}


	/* ── THE ONE FIELD'S FRAME (N.108 increment 2) ──────────
	   `.textarea-wrapper` is `.intake`, and it grew from a box around one
	   textarea into the frame around the whole intake: the field, both
	   receipts, the two buttons and the drop hint.

	   THE PROTOTYPE'S OWN RULE: a 1px DASHED neutral border at ink
	   0.28, the tree's 4px control radius, `--paper-light` as the fill, 12px of
	   padding. Dashed because the frame takes a drop; neutral because there is
	   one intake and "hue names place" has one place to name. Design marked the
	   fill a placeholder and this ship carries that forward rather than
	   inventing a different one: no hex is written here that `app.css` does not
	   already hold.

	   THE FILL IS ON THIS BOX AND THE FIELD INSIDE IT IS TRANSPARENT.

	   `position: relative` holds the camera's glyph, back 2026-09-30 (row 2e),
	   as it held the watermark and the OCR button before it. */
	.intake {
		position: relative;
		border: 1px solid rgba(var(--ink-primary-rgb), 0.28);
		border-radius: 6px;
		background: var(--paper-light);
		padding: 12px;
		/* `.dropzone`'s own value, kept so the frame tints at the speed the
		   score box always did. */
		transition: background 0.15s ease;
	}

	/* THE SAGE HOVER. Dann's ruling, 2026-08-20: "Can the text input field have a
	   sage mouseover?" It is `--sage` at 6 percent, and only while the field is
	   empty, his own correction of the same day: an unconditional hover would
	   tint the singer's poem every time the cursor crossed it. */
	.intake.empty:hover {
		background: color-mix(in srgb, var(--sage) 6%, transparent);
	}

	/* THE DRAG STATE IS THE SCORE BOX'S, at its own doubled tint, moved onto
	   the frame that takes the drop now. `.dropzone.dragging` was
	   `rgba(142, 126, 155, 0.12)`; this is the same 12 percent in the sage the
	   one field hovers in, because one field means one hue. */
	.intake.dragging {
		background: color-mix(in srgb, var(--sage) 12%, transparent);
	}

	/* ── The receipts (the prototype's) ───────────
	   One row per kind, tag then line then count then the two verbs. The
	   44px minimum is the prototype's and is the thumb target; the hairline
	   under each is the drawer's own station hairline value, so a receipt
	   separates from what follows it the way a station does. Where a phone is
	   too narrow for all of it, the verbs take a line of their own together:
	   the LYRICS row ran past the drawer at 390px and cut Replace. */
	.intake-receipt {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: 0.5rem;
		min-height: 44px;
		border-bottom: 1px solid rgba(var(--ink-primary-rgb), 0.08);
	}

	.intake-receipt .tag {
		font-family: var(--font-mono);
		font-size: var(--text-1);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-tertiary);
		flex: none;
		/* A MINIMUM, not a width: « PARTITION » draws 61.38px in Menlo and ran
		   11.38px into the file name at 40px (Dann, 2026-09-21). 62px was
		   measured against Menlo alone, with 0.61px spare, and a fixed width
		   cannot survive font substitution: a wider fallback would paint over
		   the name again. So the tag may grow past 62px and never overlap.
		   Where every tag fits, the column holds, and both receipts' lines
		   start at one x. */
		min-width: 62px;
		padding: 8px 0; /* air above and below the first line where the verbs take the second */
	}

	/* The file name can be long and the drawer is 520px. It takes the room
	   that is left, down to 6rem, and ellipsises; the whole name is on the
	   element's title. A count of lines is short and is never cut. */
	.intake-receipt .line {
		flex: 1 1 6rem;
		min-width: 0;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-primary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.receipt-poem .line {
		flex: 1 0 auto;
	}

	.verbs {
		display: flex;
		gap: 0.5rem;
		margin-left: auto;
	}

	/* The word count, moved off `AnalysisStation`'s instrument line. Tabular
	   figures so it does not jitter as the count grows. */
	.intake-receipt .count {
		font-family: var(--font-mono);
		font-size: var(--text-2);
		color: var(--ink-tertiary);
		font-variant-numeric: tabular-nums;
		flex: none;
	}

	/* N.134. The provenance tag, in the drawer's existing `from score` voice:
	   `.band-state-tag`'s values in `Drawer.svelte`, which is where the same
	   string already stands on a band head. Italic tertiary, so it reads as a
	   note on the receipt rather than a second tag beside `poem`. */
	.intake-receipt .from-score {
		flex: none;
		font-size: var(--text-2);
		font-style: italic;
		color: var(--ink-tertiary);
		white-space: nowrap;
	}

	/* Clear and Replace. Quiet, because a receipt is a statement and these are
	   its two afterthoughts; the 44px is the prototype's thumb target. */
	.receipt-btn {
		flex: none;
		min-height: 44px;
		padding: 0 8px;
		border: none;
		background: transparent;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 500;
		color: var(--ink-tertiary); /* 4.25 to 1 at 12 px before */
		cursor: pointer;
	}

	.receipt-btn:hover {
		color: var(--ink-primary);
	}

	.intake-drop-hint {
		margin: 0;
		padding-top: 8px;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-tertiary);
	}

	/* THE EMPTY FIELD'S CAPTION, N.115. The drop hint's recipe value for
	   value, because the two occupy the same place under the textarea and only
	   one is ever drawn: a caption that changed size when the field filled
	   would make the frame jump. */
	.intake-caption {
		margin: 0;
		padding-top: 8px;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-tertiary);
	}

	/* THE VERB, INSIDE THE SENTENCE. A link rather than a pill, ruled
	   2026-09-10, so it takes a link's dress: the caption's own type, one step
	   darker, underlined at the drawing's 2px offset. It is a `<button>`
	   because it opens a picker rather than going anywhere. */
	.caption-link {
		padding: 0;
		font: inherit;
		color: var(--ink-secondary);
		background: none;
		border: none;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	.caption-link:hover {
		color: var(--ink-primary);
	}

	.hidden-input {
		display: none;
	}

	/* THE FIELD'S OWN RULES (`.text-input`, its focus, placeholder, disabled
	   state, `.beside-camera`, and the 75-percent height with the rulings that
	   set them: the 1px border, the Reading voice, the Instrument-voice
	   placeholder) MOVED WITH THE TEXTAREA to `IntakeViews.svelte`, word for
	   word, N.135 stage 3. The camera's own rules went to `IntakeCamera` long
	   before (N.108 increment 4), and `.intake`'s `position: relative` stays. */

	.char-warning {
		font-size: var(--text-1);
		color: var(--alert);
		font-family: var(--font-sans);
	}

	.error-text {
		font-size: var(--text-2);
		color: var(--alert);
		font-family: var(--font-sans);
	}

	/* ── The two action rows (N.65 ship one) ──────────────── */

	/* A station's contents, as a box the header is NOT inside. That is what
	   makes the header's own 0.4rem the whole gap to the first entry, which
	   is Dann's ruling 2. Put the header in the flex column instead and the
	   column's gap adds to it, which is exactly how SONGS came to measure
	   12.39px where every other station measured 6.39px. Twinned on
	   SongList's `.station-body`. */
	.station-body {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	/* THE INTAKE'S NAME IS SPOKEN AND NOT DRAWN. N.108: the intake is the one
	   station with no visible label, because INPUT's band already names it on
	   the screen, and a heading a screen reader can reach is what keeps it
	   from being an unnamed region of controls. `source.heading` is the
	   ratified string its drawn header used to carry, so no new French is
	   written and none is owed. The clip recipe is the tree's own, copied
	   value for value from `NotePicker.svelte`'s `.visually-hidden`. */
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}
</style>
