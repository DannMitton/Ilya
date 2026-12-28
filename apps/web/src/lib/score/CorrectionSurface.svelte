<script lang="ts">
	/* The Corrections panel, in the Loupe: lengths, then pitch, then accidentals and entry, then the lyric.

	   Every control calls the page's own handler, which the keys call too, so touch and keyboard cannot drift. A control that changes the
	   music sits in a box; one that only moves the singer around has none. Every control is at least 44 px. */
	import { t, type Language } from '$lib/i18n'; import Ru from '$lib/components/Ru.svelte';
	import { fillSlots } from '$lib/phrasing';
	import { MEASURE_PX, measureGlyphInkInBrowser } from '$lib/score/loupe-ink';
	import { NOTATION_FACE } from '$lib/score/notation-fonts';
	import { centredViewBox, commonInkBox, type InkBox } from '$lib/score/loupe';
	import type { NoteBase } from '@ilya/score-parser';
	import type { ShiftDirection } from '$lib/score/pairings';
	import { LENGTH_CELLS } from '$lib/score/correction';
	import { barlineUi } from '$lib/score/barline-ui';
	import { timeSignatureUi } from '$lib/score/time-signature-ui.svelte';
	import GraceCells, { type GraceCellsModel } from '$lib/score/GraceCells.svelte';
	import KeySignatureCell from '$lib/score/KeySignatureCell.svelte';
	import MarkCells, { type MarkCellsModel } from '$lib/score/MarkCells.svelte';
	import ParensCell, { type ParensCellModel } from '$lib/score/ParensCell.svelte';
	import { stepCount, stepValue, type TupletDefinition } from '$lib/score/entry';
	import { onMount, type Snippet } from 'svelte';

	interface Props {
		language: Language;
		/** The syllabified text, first under the LYRIC label. */
		syllables?: Snippet;
		/** `F3 · quarter · на`, composed by the caller from the taken entry. */
		readout: string;
		selectedBase: NoteBase | null;
		selectedDotted: boolean;
		/** True when the station cursor's syllable sits on no note. */
		shiftDisabled: boolean;
		/** True when the taken note already carries the melisma mark. */
		selectedMelisma: boolean;
		/** True when there is no taken note for Melisma to act on. */
		melismaDisabled: boolean;

		/** Whether the loupe is up, which is what the panel's chevron can act on. */
		open?: boolean;
		/** The bar stands between two entries rather than on one. */
		inGap: boolean;
		/** In a gap, the value a fresh entry takes; on an entry, unused. */
		armedBase: NoteBase;
		armedDots: boolean;
		/** What the PITCH station names as the arrival, or null for the middle line. */
		arrivalName: string | null;
		/** The taken entry is a rest, so the Rest cell reads engaged. */
		selectedIsRest: boolean;
		selectedTied: boolean;
		/** Whether a tie may legally start at the taken entry. */
		tieAvailable: boolean;
		onrest: () => void;
		ontie: () => void;
		/** Clear every correction on the taken entry. */
		onrestore: () => void;
		restoreAvailable: boolean;
		grace?: GraceCellsModel;
		/** A6: the four singer's marks, after Dot. */
		marks?: MarkCellsModel;
		/** A7: the bracket cell of the ACCIDENTAL row. */
		parens?: ParensCellModel;
		/** The counter on the LYRIC label. Drawn only where there are slots. */
		placed?: number;
		total?: number;
		/** The Nolet row, disclosed in place of the DURATION station. */
		tupletOpen: boolean;
		tupletDef: TupletDefinition;
		tupletFits: boolean;
		onopentuplet: () => void;
		onclosetuplet: () => void;
		ontupletdef: (next: TupletDefinition) => void;
		/** Press and hold repeats a stepper arrow or a pitch verb while held. */
		onhold: (fire: () => void) => (e: PointerEvent) => void;
		ondismiss: () => void;
		/** The stepper: entry by entry, across barlines. */
		onwalk: (direction: 1 | -1) => void;
		onbase: (base: NoteBase) => void;
		ondot: () => void;
		onstep: (direction: 1 | -1) => void;
		onoctave: (direction: 1 | -1) => void;
		onsemitone: (direction: 1 | -1) => void;
		onaccidental: (kind: 'flat' | 'natural' | 'sharp') => void;
		ondelete: () => void;
		onshift: (scope: 'end' | 'nextOpen', direction: ShiftDirection) => void;
		/** Press Melisma on the taken note. */
		onmelisma: () => void;
	}

	let {
		language,
		syllables = undefined,
		readout,
		selectedBase,
		selectedDotted,
		shiftDisabled,
		selectedMelisma,
		melismaDisabled,
		ondismiss,
		onwalk,
		onbase,
		ondot,
		onstep,
		onoctave,
		onsemitone,
		onaccidental,
		ondelete,
		onshift,
		onmelisma,
		open = true,
		inGap,
		armedBase,
		armedDots,
		arrivalName,
		selectedIsRest,
		selectedTied,
		tieAvailable,
		onrest,
		ontie,
		onrestore,
		grace,
		marks,
		parens,
		restoreAvailable,
		placed = 0,
		total = 0,
		tupletOpen,
		tupletDef,
		tupletFits,
		onopentuplet,
		onclosetuplet,
		ontupletdef,
		onhold,
	}: Props = $props();

	const T = (key: string) => t(key, language);

	/* The cells draw their notes in the page's own notation face, so a length here and on the page are one object at two sizes.

	   The characters are written here because the package's registry (`smufl-metadata.ts`) has only the parts a staff is drawn from, and a staff
	   never draws a whole note with its stem as one glyph.

	   The word is the name: the glyph is hidden from a screen reader, which hears "Eighth". Where the font has not loaded, the word is drawn. */
	const DURATIONS = LENGTH_CELLS;
	/** SMuFL `augmentationDot`, the one duration glyph the renderer draws too. */
	const DOT_GLYPH = '\uE1E7';

	/* SMuFL's accidentals rather than Unicode's U+266D/E/F, so these cells and the page's
	   own accidentals are one ink at two sizes. The desktop `CorrectionControls` keeps the
	   Unicode characters, rightly: it sets in the interface face, not in the score's. */
	const ACCIDENTALS: { kind: 'flat' | 'natural' | 'sharp'; glyph: string; key: string }[] = [
		{ kind: 'flat', glyph: '\uE260', key: 'notation.tool.flat' },
		{ kind: 'natural', glyph: '\uE261', key: 'notation.tool.natural' },
		{ kind: 'sharp', glyph: '\uE262', key: 'notation.tool.sharp' },
	];

	/* ── CENTRING THE GLYPH, NOT THE CHARACTER ───────────────────────────
	   A SMuFL note's origin is its notehead, so notes set as text line up by their heads and hang off the centre of their cells. Here each
	   glyph's ink is measured and centred, in a box shared by its set (`glyphBox` in `loupe.ts`), so a row has one scale and one margin. The
	   accidentals are a second set, because a sharp is not as tall as a sixteenth.

	   The ink is measured from what the browser drew, so it is right for whichever face is loaded. Canvas measures it: `measureText`'s
	   `actualBoundingBox*` is the ink, where `getBBox` on SVG text returns the box of the line. Both count from the same origin. */
	const NOTE_H = 26;
	const ACCIDENTAL_H = 22;

	/* The dot belongs to the notes' set, so it is drawn at the size it has beside a notehead (Dann 2026-08-27). */
	const NOTE_GLYPHS = DURATIONS.map((d) => d.glyph);
	const ACCIDENTAL_GLYPHS = ACCIDENTALS.map((a) => a.glyph);
	const ALL_GLYPHS = [...NOTE_GLYPHS, DOT_GLYPH, ...ACCIDENTAL_GLYPHS];

	let boxes = $state<Record<string, InkBox>>({});

	onMount(() => {
		let alive = true;
		measureGlyphInkInBrowser(ALL_GLYPHS)
			.then((next) => {
				if (alive) boxes = next;
			})
			.catch(() => {
				// The page falls back to primitive shapes on the same failure, and
				// these cells fall back to their words. Neither waits on a font.
			});
		return () => {
			alive = false;
		};
	});

	const noteCommon = $derived(
		commonInkBox(
			[...NOTE_GLYPHS, DOT_GLYPH].map((g) => boxes[g]).filter((b): b is InkBox => !!b),
		),
	);
	const accidentalCommon = $derived(
		commonInkBox(ACCIDENTAL_GLYPHS.map((g) => boxes[g]).filter((b): b is InkBox => !!b)),
	);

	/** One cell's drawing, or null where the face never arrived. */
	function drawn(
		glyph: string,
		common: { width: number; height: number },
		height: number,
	): { viewBox: string; width: number; height: number } | null {
		const box = boxes[glyph];
		if (!box || common.height <= 0) return null;
		return {
			viewBox: centredViewBox(box, common),
			width: (height * common.width) / common.height,
			height,
		};
	}

	/* THE ARRIVAL, which is what the contextual line says in a gap: the question
	   the singer is about to ask, answered before they ask it. The two strings
	   are the ratified ones, unchanged; only where they are drawn has moved. */
	const pitchLine = $derived(
		arrivalName === null
			? T('loupe.station.pitchMiddle')
			: fillSlots(T('loupe.station.pitchTakes'), [arrivalName]),
	);
</script>

{#snippet cell(glyph: string, common: { width: number; height: number }, h: number, word: string)}
	{@const d = drawn(glyph, common, h)}
	{#if d}
		<svg
			class="glyph"
			viewBox={d.viewBox}
			width={d.width}
			height={d.height}
			aria-hidden="true"
			focusable="false"
		>
			<text x="0" y="0" font-family={NOTATION_FACE} font-size={MEASURE_PX} fill="currentColor">{glyph}</text>
		</svg>
	{:else}
		{word}
	{/if}
{/snippet}

{#snippet count(n: number, set: (n: number) => void)}
	<!-- A STACKED TRIANGLE PAIR, two 44 px targets making 88 px in all, with
	     the number standing between them as the confirmation. Both marks are
	     BARE: they move a number, not the music, and the definition they build
	     is what acts. -->
	<div class="nolet-count">
		<button type="button" class="mark tri" aria-label={T('loupe.nolet.more')} onclick={() => set(stepCount(n, 1))}
			>&#x25B2;</button
		>
		<span class="nolet-number">{n}</span>
		<button type="button" class="mark tri" aria-label={T('loupe.nolet.fewer')} onclick={() => set(stepCount(n, -1))}
			>&#x25BC;</button
		>
	</div>
{/snippet}

{#snippet value(base: NoteBase, set: (b: NoteBase) => void)}
	<!-- A duration box that steps its own ladder on tap, five values in the
	     fixed order the DURATION station already uses. A wrong tap costs one
	     more tap, which is why five values may cycle where nine counts may not.
	     The glyph is the page's own face, at the same scale the station uses. -->
	<button
		type="button"
		class="cell nolet-value"
		aria-label={T('loupe.nolet.step')}
		onclick={() => set(stepValue(base, 1))}
	>
		{@render cell(DURATIONS.find((d) => d.base === base)?.glyph ?? '', noteCommon, NOTE_H, base)}
	</button>
{/snippet}

<!-- The surface has no accessible name of its own: the Loupe around it is already named. -->
<section class="surface panel">
	<!-- The rows have no label of their own, except LYRIC: a singer can tell the others by their shapes (Dann 2026-08-27). -->
	<!-- THE CONTEXTUAL LINE, one sentence, and only one shows at a time.

	     WHAT IT SAYS AND WHY THAT ONE. The three state sentences this surface
	     carries are all GAP sentences: takes-the-pitch, take-a-note and the gap
	     line are each true only while the bar stands between two entries. So
	     "one at a time" is a choice among three, and this is the choice: the
	     ARRIVAL, because it is the one fact the singer cannot read anywhere
	     else on the surface. Where the bar is, is on the readout below; why the
	     lyric row is idle, is on the lyric row's own label, where principle 8
	     wants it, sitting with the thing it explains.

	     ITS ROW IS RESERVED, the Undo pill's rule again, so the surface does
	     not move when the bar steps in and out of a gap. -->
	<p class="surface-context" class:idle={!inGap}>{inGap ? pitchLine : ''}</p>

	<!-- Undo and Redo are at the right end of the top bar (`HeaderBar.svelte`),
	     RULED BY DANN 2026-09-09: "the button is hard to find." One undo, one
	     place. -->

	<!-- The stepper flanks the readout, and both marks are BARE: they walk the
	     singer along the line and change nothing in the score. A coarse tap on
	     the page chooses the measure; these are the fine step. -->
	<div class="stepper-row">
		<button
			type="button"
			class="mark"
			aria-label={T('correct.prev')}
			onpointerdown={onhold(() => onwalk(-1))}
			onclick={() => onwalk(-1)}>&#x2190;</button
		>
		<p class="readout" aria-live="polite"><Ru text={readout} /></p>
		<button
			type="button"
			class="mark"
			aria-label={T('correct.next')}
			onpointerdown={onhold(() => onwalk(1))}
			onclick={() => onwalk(1)}>&#x2192;</button
		>
		<!-- THE PUT-AWAY MARK. The surface stays and only the loupe goes, so it
		     speaks `Done`, which is the word the palette this re-cut replaces
		     already used for exactly that.

		     IT IS ABSENT IN THE PANEL WHEN THERE IS NO LOUPE TO PUT AWAY, and
		     that is the defect Dann walked: the panel stands in the drawer at
		     all times, loupe or no loupe, so its chevron stood there with
		     nothing to dismiss and clicking it changed nothing. Measured with
		     the loupe down: panel rendered, chevron rendered, click, no change.
		     The rule is the Undo pill's own, applied to the second control on
		     this surface that can be idle: a control that cannot act earns no
		     ink, and its 44 px stays reserved so the row does not move.
		     -->
		{#if open}
			<button
				type="button"
				class="mark chevron"
				aria-label={T('correct.deselect')}
				onclick={ondismiss}>⌄</button
			>
		{:else}
			<span class="mark" aria-hidden="true"></span>
		{/if}
	</div>

	<!-- LENGTH. In a gap the row still acts: a press enters a note there, at the arrival pitch. The cell that reads engaged is then the length that Rest
	     enters and the next note will have. -->
	<section class="station">
		{#if tupletOpen}
			<!-- THE NOLET ROW, disclosed IN PLACE. Nothing opens over anything and
			     nothing is modal: the other three stations stay where they are and
			     the label gains a back chevron, which is a navigation mark and so
			     carries no box. -->
			<h3 class="station-label">
				<button type="button" class="back" aria-label={T('loupe.nolet.back')} onclick={onclosetuplet}
					>&#x2039;</button
				>
				{T('loupe.station.duration')} &#183; {T('loupe.tuplet')}
			</h3>
			<div class="nolet" class:idle={!tupletFits}>
				{@render count(tupletDef.actualNotes, (n) => ontupletdef({ ...tupletDef, actualNotes: n }))}
				<span class="nolet-word">{T('loupe.nolet.of')}</span>
				{@render value(tupletDef.actualType, (b) => ontupletdef({ ...tupletDef, actualType: b }))}
				<span class="nolet-word">{T('loupe.nolet.inSpaceOf')}</span>
				{@render count(tupletDef.normalNotes, (n) => ontupletdef({ ...tupletDef, normalNotes: n }))}
				<span class="nolet-word">{T('loupe.nolet.of')}</span>
				{@render value(tupletDef.normalType, (b) => ontupletdef({ ...tupletDef, normalType: b }))}
			</div>
		{:else}
			<div class="cells">
				{#each DURATIONS as d (d.base)}
					{@const lit = inGap ? armedBase === d.base : selectedBase === d.base}
					<button
						type="button"
						class="cell"
						class:engaged={lit}
						aria-pressed={lit}
						aria-label={T(d.key)}
						onclick={() => onbase(d.base)}
					>
						{@render cell(d.glyph, noteCommon, NOTE_H, T(d.key))}
					</button>
				{/each}
				<button
					type="button"
					class="cell"
					class:engaged={inGap ? armedDots : selectedDotted}
					aria-pressed={inGap ? armedDots : selectedDotted}
					aria-label={T('correct.dot')}
					onclick={ondot}
				>
					{@render cell(DOT_GLYPH, noteCommon, NOTE_H, T('correct.dot'))}
				</button>
				<MarkCells cells={marks} {language} />
				<button type="button" class="cell" disabled={inGap} onclick={onopentuplet}
					>{T('loupe.tuplet')}</button
				>
			</div>
		{/if}
	</section>

	<!-- PITCH. The semitone is here because a phone has no keys to nudge with (Dann 2026-09-17). The key decides how it is spelled. -->
	<!-- PITCH. In a gap the LABEL carries the state and the greying only agrees
	     with it, which is principle 8: the sentence says the note will arrive at
	     the previous entry's pitch, and the verbs finish it once it exists. -->
	<!-- Six cells: semitone, step, and octave across; up, then down (Dann 2026-09-17). The face is a short word, and the full name ("Up a semitone") is the
	     accessible one. -->
	<section class="station">
		<div class="cells pitch-grid">
			<button
				type="button"
				class="cell"
				disabled={inGap}
				aria-label={T('correct.semitoneUp')}
				onpointerdown={onhold(() => onsemitone(1))}
				onclick={() => onsemitone(1)}
				><span aria-hidden="true">&#x25B2;</span> {T('loupe.pitch.semitone')}</button
			>
			<button
				type="button"
				class="cell"
				disabled={inGap}
				aria-label={T('correct.stepUp')}
				onpointerdown={onhold(() => onstep(1))}
				onclick={() => onstep(1)}
				><span aria-hidden="true">&#x25B2;</span> {T('loupe.pitch.step')}</button
			>
			<button
				type="button"
				class="cell"
				disabled={inGap}
				aria-label={T('correct.octaveUp')}
				onpointerdown={onhold(() => onoctave(1))}
				onclick={() => onoctave(1)}
				><span aria-hidden="true">&#x25B2;</span> {T('loupe.pitch.octave')}</button
			>
			<button
				type="button"
				class="cell"
				disabled={inGap}
				aria-label={T('correct.semitoneDown')}
				onpointerdown={onhold(() => onsemitone(-1))}
				onclick={() => onsemitone(-1)}
				><span aria-hidden="true">&#x25BC;</span> {T('loupe.pitch.semitone')}</button
			>
			<button
				type="button"
				class="cell"
				disabled={inGap}
				aria-label={T('correct.stepDown')}
				onpointerdown={onhold(() => onstep(-1))}
				onclick={() => onstep(-1)}
				><span aria-hidden="true">&#x25BC;</span> {T('loupe.pitch.step')}</button
			>
			<button
				type="button"
				class="cell"
				disabled={inGap}
				aria-label={T('correct.octaveDown')}
				onpointerdown={onhold(() => onoctave(-1))}
				onclick={() => onoctave(-1)}
				><span aria-hidden="true">&#x25BC;</span> {T('loupe.pitch.octave')}</button
			>
		</div>
	</section>

	<!-- ACCIDENTAL · ENTRY. The three verbs are cumulative and capped at doubles, so none is
	     ever "on"; the fourth, brackets (A7), is a toggle and is. -->
	<section class="station">
		<div class="cells">
			{#each ACCIDENTALS as a (a.kind)}
				<button
					type="button"
					class="cell"
					disabled={inGap}
					aria-label={T(a.key)}
					onclick={() => onaccidental(a.kind)}
				>
					{@render cell(a.glyph, accidentalCommon, ACCIDENTAL_H, T(a.key))}
				</button>
			{/each}
			<ParensCell cell={parens} {language} />
			<!-- REST is lit in a gap, where it enters one, and on an entry, where
			     it converts both ways. It is the one cell in this station that a
			     gap does not disable. -->
			<button type="button" class="cell" class:engaged={selectedIsRest} aria-pressed={!inGap && selectedIsRest} onclick={onrest}>{T('loupe.rest')}</button>
			<!-- DELETE IN A GAP DOES NOTHING, so it says nothing: there is no note under the bar to remove. -->
			<button type="button" class="cell" disabled={inGap} aria-label={T('correct.delete')} onclick={ondelete}>{T('loupe.delete')}</button>
			<!-- TIE joins two soundings of ONE pitch, so it is offered only where the entry after this one can legally take it.
			     Anything else is a slur, which is a different mark with a different meaning. -->
			<button
				type="button"
				class="cell"
				class:engaged={selectedTied}
				aria-pressed={selectedTied}
				disabled={!tieAvailable && !selectedTied}
				onclick={ontie}>{T('loupe.tie')}</button
			>
			<!-- BARLINE: Add after the held note, or Remove the one that follows it. Hidden where neither is offered: after the last entry, inside a
			     tuplet, and where a removal would not be honoured. The face is one word, and the accessible name says which. -->
			{#if barlineUi.mode || inGap}<button type="button" class="cell" class:engaged={barlineUi.mode === 'remove'} data-barline={barlineUi.mode ?? 'none'} disabled={inGap} aria-label={T(barlineUi.mode === 'remove' ? 'correct.barlineRemove' : 'correct.barlineAdd')} onclick={() => barlineUi.act()}>{T('loupe.barline')}</button>{/if}
			<GraceCells cells={grace} {language} />
			<KeySignatureCell {inGap} {language} />
			<!-- TIME SIGNATURE: opens the card, which changes it from the bar held to the next change or the end. -->
			<button type="button" class="cell" data-ts-open disabled={inGap || !timeSignatureUi.held} aria-haspopup="dialog" aria-label={T('correct.tsChange')} onclick={(e) => timeSignatureUi.show(e.currentTarget)}>{T('loupe.timeSignature')}</button>
			<!-- RESTORE clears every correction on ONE entry, which the Undo pill cannot do: the pill reverses the last verb and this reverses all
			     of them here. It is offered only where the READ still carries the entry, because a hand-entered one has nothing to be restored to and Delete is the verb that removes it. -->
			<button
				type="button"
				class="cell"
				disabled={!restoreAvailable}
				aria-label={T('correct.restore')}
				onclick={onrestore}>{T('loupe.restore')}</button
			>
		</div>
	</section>

	<!-- LYRIC. Named for what the verbs touch. Melisma is here and not with the notes, because it is a fact about the word: this note sustains the
	     syllable, or it does not. -->
	<section class="station">
		<h3 class="station-label">
			{inGap ? T('loupe.station.lyricTake') : T('loupe.station.lyric')}
			<!-- Two numbers and not a sentence, so it needs no translation. Drawn only when there are syllables: `0 / 0` would say nothing. -->
			{#if total > 0}<span class="station-count">{placed}&thinsp;/&thinsp;{total}</span>{/if}
		</h3>
		{#if syllables}
			<!-- The syllabified text comes first, then the rows that shift it. -->
			<div class="lyric-syllables">{@render syllables()}</div>
		{/if}
		<!-- THE MELISMA TOGGLE. `aria-pressed` carries the state, as the tie
		     cell already does, so a screen reader hears the toggle rather than
		     a button that does something different each press. -->
		<div class="lyric-row">
			<span class="lyric-label">{T('loupe.lyric.melisma')}</span>
			<button
				type="button"
				class="cell"
				class:engaged={selectedMelisma}
				aria-pressed={selectedMelisma}
				disabled={melismaDisabled}
				onclick={onmelisma}>{T('loupe.melisma')}</button
			>
		</div>
		<div class="lyric-row">
			<span class="lyric-label">{T('loupe.lyric.toEnd')}</span>
			<button
				type="button"
				class="cell cell-arrow"
				disabled={shiftDisabled || inGap}
				aria-label={T('shiftLyrics.backAria')}
				onclick={() => onshift('end', 'back')}>&#x2190;</button
			>
			<button
				type="button"
				class="cell cell-arrow"
				disabled={shiftDisabled || inGap}
				aria-label={T('shiftLyrics.forwardAria')}
				onclick={() => onshift('end', 'forward')}>&#x2192;</button
			>
		</div>
		<div class="lyric-row">
			<span class="lyric-label">{T('loupe.lyric.toNextOpen')}</span>
			<button
				type="button"
				class="cell cell-arrow"
				disabled={shiftDisabled || inGap}
				aria-label={T('shiftLyrics.backAria')}
				onclick={() => onshift('nextOpen', 'back')}>&#x2190;</button
			>
			<button
				type="button"
				class="cell cell-arrow"
				disabled={shiftDisabled || inGap}
				aria-label={T('shiftLyrics.forwardAria')}
				onclick={() => onshift('nextOpen', 'forward')}>&#x2192;</button
			>
		</div>
	</section>
</section>

<style>
	/* THE COLUMN. */
	.surface {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		color: var(--ink-primary);
	}

	/* The panel adds only its place in the scroll. Lavender, because this is a music station (Dann 2026-08-28). */
	.surface.panel {
		border-top: 2px solid var(--lavender);
		padding-top: var(--space-4);
	}

	.stepper-row {
		display: flex;
		align-items: center;
		gap: var(--space-8);
	}

	.readout {
		flex: 1 1 auto;
		margin: 0;
		text-align: center;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		color: var(--ink-primary);
	}

	/* A NAVIGATION MARK IS BARE. No border and no fill, and the 44 px floor is
	   met by the target rather than by the mark. */
	.mark {
		flex: 0 0 auto;
		min-width: 44px;
		min-height: 44px;
		padding: 0;
		border: none;
		background: none;
		color: var(--ink-secondary);
		font-size: var(--text-4);
		line-height: 1;
		cursor: pointer;
	}

	.chevron {
		font-size: var(--text-5);
	}

	/* THE CONTEXTUAL LINE. Its row is reserved whether it speaks or not, so the
	   surface holds still as the bar steps in and out of a gap: `min-height`
	   rather than a conditional block, and nothing is drawn when it is idle. */
	.surface-context {
		margin: 0;
		min-height: 1.15rem;
		font-size: var(--text-2);
		line-height: 1.15rem;
		color: var(--ink-secondary);
	}

	.station-label {
		margin: var(--space-8) 0 var(--space-4);
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		/* Lavender with the header it sits under. `.station-count` inherits it
		   from here, which is right: the counter belongs to the label. */
		color: var(--lavender-ink);
	}

	/* The counter sits after the label in the same line, quieter than it, so the
	   label still reads as the label. */
	.station-count {
		margin-left: 0.5em;
		font-weight: 400;
		letter-spacing: 0.02em;
		color: var(--ink-tertiary);
	}

	.cells {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4);
	}

	/* The pitch grid: three columns by distance and two rows by direction, so the six cells line up as a table (Dann 2026-09-17). `1fr` keeps the columns
	   aligned at every width, and the 44 px floor on `.cell` still holds. */
	.pitch-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-4);
	}

	/* A VERB SITS IN A BOX. 44 px is a floor and not a target: a cell grows
	   with its text and never shrinks below it. */
	/* Pill ends, as on the app's other buttons (Dann 2026-09-03). */
	.cell, :global(.cell-g) {
		/* A flex box so a drawn glyph centres on both axes. The gap is what puts
		   the space back between a pitch cell's triangle and its word: inside a
		   flex container the whitespace between two children is not a text node
		   any more, and `▲ step` came out as `▲step`. */
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.3em;
		flex: 1 1 auto;
		min-width: 44px;
		min-height: 44px;
		padding: var(--space-4) var(--space-8);
		border: 1px solid var(--stone-300);
		border-radius: 999px;
		background: var(--paper-light);
		color: var(--ink-primary);
		font: inherit;
		font-size: var(--text-2);
		line-height: 1.15;
		cursor: pointer;
	}

	.cell:disabled, :global(.cell-g:disabled) {
		color: var(--ink-tertiary);
		opacity: 0.5;
		cursor: default;
	}

	/* THE LAST TWO SAGE MARKS IN A LAVENDER SECTION, ruled lavender by Dann
	   2026-08-28 to finish what §19 began. Both are STATE MARKERS ON MUSIC
	   VERBS — which duration a fresh entry will take, and which verb the
	   keyboard is on — so they take the section's own hue rather than the
	   score document's. */
	.cell.engaged, :global(.cell-g.engaged) {
		border-color: var(--lavender);
		color: var(--lavender-ink);
		font-weight: 600;
	}

	/* The focus ring sits outside the cell, so its contrast is with the surface behind and not with the cell's own fill. */
	.cell:focus-visible, :global(.cell-g:focus-visible),
	.mark:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
	}

	/* THE CELL CENTRES A BOX, and the box is the same size for every cell in a
	   row, so the margin around the drawing is the same in every one of them.
	   `display: block` keeps the SVG off the text baseline, which would
	   otherwise reintroduce the very offset this replaces. */
	.glyph {
		display: block;
		overflow: visible;
	}


	.lyric-row {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	/* The same 4 px that stands between the cells, so the lyric rows keep the rhythm of the rows above them. */
	.lyric-row + .lyric-row {
		margin-top: var(--space-4);
	}

	.lyric-label {
		flex: 1 1 auto;
		font-size: var(--text-2);
		line-height: 1.2;
		color: var(--ink-secondary);
	}

	/* ── THE NOLET ROW ───────────────────────────────────────────────────
	   One row, read left to right as the sentence it is. The station is one
	   row of 88 px because each triangle pair is two stacked 44 px targets,
	   which is the schematic's own arithmetic, and the other three stations
	   stay on screen behind it. */
	.nolet {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: var(--space-8);
	}

	/* IDLE, NOT HIDDEN. Where the run the count names does not fit, the row
	   still reads and still steps; what it cannot do is land. The greying
	   agrees with that rather than carrying it alone: the readout above says
	   which entry is taken, and a definition with nowhere to go simply does
	   not change the page. */
	.nolet.idle {
		opacity: 0.55;
	}

	.nolet-count {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	/* The stepper's two targets are 44 px each, stacked to 88. The mark inside each is small and sits toward the number, so the pair reads as belonging to
	   the figure between them. */
	.tri {
		display: flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		padding: 0;
		font-size: var(--text-1);
		line-height: 1;
	}

	.nolet-count .tri:first-child {
		align-items: flex-end;
	}

	.nolet-count .tri:last-child {
		align-items: flex-start;
	}

	.nolet-number {
		font-family: var(--font-sans);
		font-size: var(--text-3);
		font-weight: 600;
		line-height: 1;
		color: var(--ink-primary);
	}

	.nolet-word {
		font-size: var(--text-2);
		font-style: italic;
		color: var(--ink-secondary);
	}

	.nolet-value {
		flex: 0 0 auto;
		min-width: 52px;
	}

	/* The back chevron is a NAVIGATION MARK: it leaves the definition row and
	   changes nothing in the music, so it carries no box. */
	.back {
		min-width: 44px;
		min-height: 44px;
		margin: -6px -4px -6px -6px; /* space: the label's line stays where a 32 px button had it */
		padding: 0;
		border: none;
		background: none;
		/* IT FOLLOWS ITS LABEL. A button does not inherit colour from its
		   parent, so this is pinned rather than left to cascade — and pinned to
		   sage it would have been the one thing left behind when the label
		   above turned lavender, splitting one header line across two hues. */
		color: var(--lavender-ink);
		font-size: var(--text-3);
		line-height: 1;
		cursor: pointer;
		vertical-align: middle;
	}

	.cell-arrow {
		flex: 0 0 auto;
		min-width: 52px;
		text-align: center;
		font-size: var(--text-3);
	}

</style>
