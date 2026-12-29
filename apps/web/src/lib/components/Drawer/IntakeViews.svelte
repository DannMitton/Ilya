<script lang="ts">
	import { noteInput } from '$lib/arrival-close.svelte';
	import { fill } from '$lib/phrasing';
	import type { Snippet } from 'svelte';
	import { t, tIfPresent, type Language } from '$lib/i18n';
	import type { TextArrival } from '$lib/one-action';
	import { comparePoem, lyricsSegments, poemSegments } from '$lib/text/poem-compare';
	import { inputViews, type InputView } from '$lib/text/input-views.svelte';
	import IlyaName from '$lib/components/IlyaName.svelte';
	import { fillLibraryLine, introLine, libraryLineOf } from '$lib/text/input-line';
	import { poemOffer } from '$lib/text/poem-offer.svelte';
	import { poemJoin } from '$lib/text/poem-join.svelte';
	import { siteName } from '$lib/text/poem-site';
	import { broughtText } from '$lib/text/brought-text.svelte';
	import BroughtTextCard from './BroughtTextCard.svelte';
	import PoemLibraryCard from './PoemLibraryCard.svelte';
	import PoemQuestionCard from './PoemQuestionCard.svelte';
	import { oneLineEnd } from '$lib/text/line-ends';
	import { lyricsOnLeave } from '$lib/text/break-tidy';
	import { fieldSpelling } from '$lib/text/field-spelling.svelte';
	import { carry, modernText, offsetIn } from '$lib/text/modern-spelling';
	import { pointer } from './IntakeCamera.svelte';
	import ViewPair from '../ViewPair.svelte';
	/*
	 * IntakeViews.svelte: INPUT'S TWO VIEWS OF ONE FIELD: POEM AND LYRICS.
	 * N.135 STAGE 3, RULED BY DANN 2026-10-16 00:32 to 00:51 (`OPEN.md`,
	 * "N.135 STAGE 3", defaults 1, 5, 6, 11), strings ratified 01:18.
	 *
	 * The pair above the field's top right corner is `DeskHead.svelte`'s pair,
	 * member for member and rule for rule (its markup and its
	 * styles), so the two look the same on the page; its two members
	 * are Poem and Lyrics. Under it one line always says which view this is.
	 *
	 * ONE TEXT SHOWS AT A TIME, in ONE textarea. Poem is the poet's published
	 * text and Lyrics is the sung text, which is what seats, transcribes, and
	 * prints (`SongRecord.poem` stays that text; `publishedPoem` is the poet's).
	 * A Lyrics edit goes up by `oninput` exactly as the field's edits always
	 * have; a Poem edit goes up by `onpoemedit` and seats nothing.
	 *
	 * THE COLOUR IS A LAYER BEHIND THE TEXTAREA, not a second copy of the text
	 * beside it. A textarea cannot colour a word of its own text, so the layer
	 * draws the active view's text, word for word, in the textarea's own face
	 * and box, and the textarea's glyphs are transparent over it with the caret
	 * inked. The text is typed into, selected in, pasted into, and dropped on a
	 * plain textarea; the layer only paints. N.147 took a second rendering of
	 * the syllabified text out of this band (`IntakePanel.svelte`), and this is
	 * not one: nothing the singer can read is drawn twice. The words the song
	 * adds go sage (`--sage-ink`), the words it leaves out go grey
	 * (`--ink-tertiary`), and neither is stored (`poem-compare.ts`).
	 *
	 * THE COLOUR IS PAINTED BY THE CSS CUSTOM HIGHLIGHT API where the browser
	 * has it (`CSS.highlights`; which Safari and Firefox versions do is NOT
	 * ESTABLISHED here), and by inline spans where it does not. The layer then holds ONE text node, so it wraps exactly as the
	 * textarea does. MEASURED 2026-10-16 in headless Chromium at phone width:
	 * with a span around each coloured word the layer re-wrapped a word onto
	 * another line than the textarea's in 2 of 120 random cases (a span's edges
	 * shift sub-pixel widths at a break), which would have put the colour a line
	 * off the caret; with one text node the wrapping matched in every case
	 * (`report-code-input-two-views_r1_2026-10-16.md`).
	 */
	interface Props {
		language: Language;
		/** The open song, so the view last used for it is remembered for the session. */
		songId: string;
		/** The sung text, or the score's derived words where the song has none of its own. */
		lyricsText: string;
		/** The poet's published text. */
		poemText: string;
		disabled?: boolean;
		/** The dictionary is still loading. The field says so in `data-dictionary`, which the browser tests wait for. */
		loading?: boolean;
		/** A Lyrics edit, and HOW it arrived: a paste transcribes at once, a keystroke after a pause. */
		oninput: (text: string, how: TextArrival) => void;
		/** A Poem edit, and HOW it arrived (a paste or a typed key), which decides whether a wordless score's Lyrics takes it (row 109 B). */
		onpoemedit: (text: string, how: TextArrival) => void;
		onflush: () => void;
		/** The camera glyph, which stands in the field's top right corner. */
		corner?: Snippet;
		/** The field is showing the score's derived words, not text of the singer's: leaving it changes nothing (step 9). */
		scoreWords?: boolean;
		/** The empty field's words, where INPUT asks for the score first. */
		ask?: string;
	}

	let { language, songId, lyricsText, poemText, disabled = false, loading = false, oninput, onpoemedit, onflush, corner, scoreWords = false, ask }: Props = $props();

	const VIEWS: InputView[] = ['poem', 'lyrics'];
	const view = $derived(inputViews.view);
	/* A song opening chooses its view once (`InputViews.open`); a re-render of
	   the same song moves nothing. */
	$effect.pre(() => inputViews.open(songId, lyricsText, poemText));
	/* Poem library, build 1: the "Poem removed." line stands until she leaves the song. */
	$effect.pre(() => poemOffer.visit(songId));

	/* `source` is the text as the song stores it, and `text` is what the field shows of it, in modern letters (Dann 2026-11-05).
	   Everything drawn reads `text`, and everything sent up is `source`'s. */
	const source = $derived(view === 'poem' ? poemText : lyricsText);
	const lyricsShown = $derived(fieldSpelling.shown(songId, 'lyrics', lyricsText, !loading));
	const poemShown = $derived(fieldSpelling.shown(songId, 'poem', poemText, !loading));
	const text = $derived(view === 'poem' ? poemShown : lyricsShown);
	/* Poem's other spelling is offered only where its source has one. */
	const hasOldSpelling = $derived(view === 'poem' && modernText(poemText, !loading) !== poemText);
	const cmp = $derived(comparePoem(lyricsShown, poemShown));
	const segments = $derived(view === 'poem' ? poemSegments(poemShown, cmp) : lyricsSegments(lyricsShown, cmp));
	const omitted = $derived(view === 'poem' && cmp ? cmp.omitted : 0);
	/* ROW 181 step 5: the words the join of Poem to a scan's Lyrics wrote (dotted underline, a tap shows what the print read), and its
	   receipt with Revert. They stand while Lyrics still have the words the join left (`text/poem-join.svelte.ts`). */
	const written = $derived(view === 'lyrics' ? poemJoin.marks(songId, lyricsText).map((m) => ({ ...m, start: offsetIn(lyricsText, lyricsShown, m.start), end: offsetIn(lyricsText, lyricsShown, m.end) })) : []);
	const receipt = $derived(view === 'lyrics' ? poemJoin.receipt(songId, lyricsText) : null);
	const receiptText = $derived(receipt ? (receipt.syllables === 1 ? t('lyrics.receipt.fromPoemOne', language) : fill(t('lyrics.receipt.fromPoem', language), { n: receipt.syllables })) : '');
	let caret = $state<number | null>(null);
	const noted = $derived(caret === null ? null : (written.find((m) => m.was !== '' && caret! >= m.start && caret! <= m.end) ?? null));
	function onCaret(): void {
		caret = taEl ? taEl.selectionStart : null;
	}
	/* Text ending in a line break needs a character on its last line, or the
	   layer is a line shorter than the textarea and its last row does not scroll
	   into view with it. */
	const padLast = $derived(text === '' || text.endsWith('\n'));
	/* The layer's one text node, with the pad where it is needed. */
	const layerText = $derived(padLast ? `${text}\u200b` : text);
	const highlights = typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined';

	/* Poem library, build 1: once the card is answered, Poem's line names where the poem came from; the library supplies
	   the names (looked up by work, never stored). Where it has no entry, `poemLine` stands. */
	const libraryPoem = $derived(poemOffer.current());
	const lineKey = $derived(introLine(view, inputViews.landed, scoreWords, poemText, lyricsText, libraryLineOf(libraryPoem?.source ?? null, libraryPoem !== null)));
	const line = $derived(
		libraryPoem && lineKey?.startsWith('intake.view.libraryPoem')
			? fillLibraryLine(t(lineKey, language), { author: libraryPoem.resolved.entry.author, title: libraryPoem.resolved.entry.title, site: siteName(libraryPoem.resolved.entry.source.site, language) })
			: lineKey && t(lineKey, language),
	);
	/* The Poem line names LYRICS, and the name is a link that does what the toggle does. The link goes with its line, so the focus moves to the toggle. */
	const link = $derived(t('intake.view.lyrics', language).toUpperCase());
	const linkAt = $derived(lineKey === 'intake.view.poemLine' && line ? line.indexOf(link) : -1);
	function choose(id: InputView): void {
		inputViews.show(id);
		inputViews.chooseWitness(songId, id);
	}
	function toLyrics(): void {
		choose('lyrics');
		document.getElementById('intake-tab-lyrics')?.focus();
	}
	/* She answered the card, so the control she pressed is gone: her focus goes to the view tab, which is always there
	   and summons no keyboard on a phone. */
	const afterAnswer = (): void => document.getElementById(`intake-tab-${view}`)?.focus();
	/* The Lyrics placeholder's French is owed and left empty, so in French the
	   field draws none until Dann rules (`i18n.ts`, `intake.placeholderLyrics`). */
	const placeholder = $derived(ask ?? (view === 'poem' ? t('intake.placeholder', language) : tIfPresent('intake.placeholderLyrics', language)));

	let taEl = $state<HTMLTextAreaElement | undefined>(undefined);
	let layerEl = $state<HTMLDivElement | undefined>(undefined);
	/* The width a classic scrollbar takes from the textarea's content box. The
	   layer has no scrollbar, so without this its lines would wrap wider than
	   the textarea's and the colour would drift off the words. Zero on a phone,
	   whose scrollbars overlay. */
	let bar = $state(0);

	function measure(): void {
		if (!taEl) return;
		bar = Math.max(0, taEl.offsetWidth - taEl.clientWidth - 2);
		if (layerEl) layerEl.scrollTop = taEl.scrollTop;
	}
	$effect(() => {
		void text;
		void view;
		measure();
	});
	$effect(() => {
		void view;
		if (taEl) taEl.scrollTop = 0;
		measure();
	});
	$effect(() => {
		if (!taEl || typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver(measure);
		observer.observe(taEl);
		return () => observer.disconnect();
	});

	/* The coloured words as ranges over the layer's one text node. */
	$effect(() => {
		if (!highlights || !layerEl) return;
		const node = layerEl.firstChild?.nodeType === 3 ? layerEl.firstChild : [...layerEl.childNodes].find((n) => n.nodeType === 3);
		if (!node) return;
		const ranges: Record<'differs' | 'omitted', Range[]> = { differs: [], omitted: [] };
		let at = 0;
		for (const seg of segments) {
			if (seg.kind !== 'plain') {
				const range = new Range();
				range.setStart(node, at);
				range.setEnd(node, at + seg.text.length);
				ranges[seg.kind].push(range);
			}
			at += seg.text.length;
		}
		CSS.highlights.set('intake-differs', new Highlight(...ranges.differs));
		CSS.highlights.set('intake-omitted', new Highlight(...ranges.omitted));
		const dotted = written.map((m) => {
			const range = new Range();
			range.setStart(node, m.start);
			range.setEnd(node, m.end);
			return range;
		});
		CSS.highlights.set('intake-poemwritten', new Highlight(...dotted));
	});
	$effect(() => () => {
		if (!highlights) return;
		CSS.highlights.delete('intake-differs');
		CSS.highlights.delete('intake-omitted');
		CSS.highlights.delete('intake-poemwritten');
	});

	/** Replace on the receipt: the field is selected and the next thing typed or pasted takes its place. */
	export function selectAll(): void {
		taEl?.focus();
		taEl?.select();
	}

	/**
	 * Whether this input was typed or arrived whole.
	 *
	 * N.108-5. `inputType` is the platform's own answer and this reads it
	 * rather than guessing from the length of the change: a paste, a drag of
	 * text into the field, and a dictation insert all arrive whole and should
	 * transcribe at once, while a keystroke and a backspace should not.
	 *
	 * ANYTHING IT CANNOT NAME IS TREATED AS TYPING, which is the safe way
	 * round: the worst case is a 600 ms pause before a transcription the
	 * singer was going to get anyway, where the other way round is the
	 * pipeline running on every keystroke of a long poem.
	 *
	 * `undo` AND `redo` COUNT AS WHOLE, because a singer who presses Cmd-Z has
	 * finished changing the text rather than started. (Moved here with the
	 * textarea from `IntakePanel.svelte`, unchanged.)
	 */
	const WHOLE = new Set([
		'insertFromPaste',
		'insertFromPasteAsQuotation',
		'insertFromDrop',
		'insertFromYank',
		'insertReplacementText',
		'insertTranspose',
		'historyUndo',
		'historyRedo',
	]);

	/** What the singer brings from elsewhere. An undo is not: it gives back what was there. */
	const BROUGHT = new Set(['insertFromPaste', 'insertFromPasteAsQuotation', 'insertFromDrop']);

	function arrivalOf(e: Event): TextArrival {
		const kind = (e as InputEvent).inputType;
		return typeof kind === 'string' && WHOLE.has(kind) ? 'paste' : 'typing';
	}

	function onInput(e: Event): void {
		if (placing) return;
		const el = e.target as HTMLTextAreaElement;
		const came = oneLineEnd(el.value);
		const kind = (e as InputEvent).inputType;
		if (BROUGHT.has(kind)) return bring(el, came, kind);
		if (came !== el.value) {
			const at = el.selectionStart;
			el.value = came;
			el.setSelectionRange(at, at);
		}
		inputViews.edited();
		send(came, arrivalOf(e));
	}
	/** A paste in the old spelling goes in as modern letters, in one step, so that undo takes it out again. Any other paste is the browser's. */
	function onPaste(e: ClipboardEvent): void {
		const el = e.target as HTMLTextAreaElement;
		const pasted = oneLineEnd(e.clipboardData?.getData('text/plain') ?? '');
		if (modernText(pasted, !loading) === pasted) return;
		e.preventDefault();
		bring(el, el.value.slice(0, el.selectionStart) + pasted + el.value.slice(el.selectionEnd), 'insertFromPaste');
	}
	/**
	 * `came` is the field with a text brought to it, in that text's own letters. The song stores those, and the field shows modern ones. A brought
	 * text keeps its Russian, and a lone link stays out of the field: the card above says so.
	 */
	function bring(el: HTMLTextAreaElement, came: string, kind: string): void {
		const after = fieldSpelling.stored(songId, view, source, came, !loading);
		const next = broughtText.arrive(songId, view, source, after);
		const before = text;
		const changed = next !== source;
		const shown = fieldSpelling.bring(songId, view, source, next, !loading);
		place(el, shown, el.value.length - el.selectionEnd);
		inputViews.edited();
		if (!broughtText.speaks) noteInput(kind, before, shown); // A real paste closes CONTROLS on a phone, unless the card in it speaks
		else if (!changed) return;
		store(next, 'paste');
	}
	/** Puts `shown` in the field, with the caret `tail` letters from its end. */
	let placing = false;
	function place(el: HTMLTextAreaElement, shown: string, tail: number): void {
		const was = el.value;
		if (was === shown) return;
		let head = 0;
		while (head < was.length && head < shown.length && was[head] === shown[head]) head++;
		let same = 0;
		while (same < was.length - head && same < shown.length - head && was[was.length - 1 - same] === shown[shown.length - 1 - same]) same++;
		// `execCommand` is the one way to change a field that its undo knows. It is an old command: where a browser refuses it, the text goes in without undo.
		if (document.activeElement === el) {
			placing = true;
			el.setSelectionRange(head, was.length - same);
			const put = shown.slice(head, shown.length - same);
			try {
				if (put) document.execCommand('insertText', false, put);
				else document.execCommand('delete');
			} catch {
				// The line below puts the text in.
			}
			placing = false;
		}
		if (el.value !== shown) el.value = shown;
		const at = Math.max(0, shown.length - tail);
		el.setSelectionRange(at, at);
	}
	function store(next: string, how: TextArrival): void {
		if (view === 'poem') onpoemedit(next, how);
		else oninput(next, how);
	}
	function send(value: string, how: TextArrival): void {
		store(fieldSpelling.edit(songId, view, source, value, !loading), how);
	}
	/** The card puts back a text in the stored letters. */
	function put(stored: string): void {
		fieldSpelling.bring(songId, view, source, stored, !loading);
		store(stored, 'paste');
	}
	/* Pressing the switch leaves the field first, which may respell it: the press answers the spelling that stood there when it began. */
	const original = $derived(fieldSpelling.showsSource(songId, poemText, !loading));
	let pressedOn: boolean | null = null;
	function onSwitch(e: MouseEvent): void {
		fieldSpelling.choosePoem(songId, !(e.detail > 0 ? (pressedOn ?? original) : original));
		pressedOn = null;
		inputViews.chooseWitness(songId, 'poem'); // the page answers the switch
	}

	/**
	 * Row 163 step 3 (Dann 2026-10-30 14:27): leaving the Lyrics field tidies every typed `#` to «<unit> #» at the end of its unit
	 * (`lyricsOnLeave`, `text/break-tidy.ts`; it widens N.135 step 9's gluing of a `#` typed after a space). Nothing changes while the
	 * singer types, and nothing on a paste, a Poem edit, or a score's own text. The new text goes up as a whole arrival
	 * (`oninput(value, 'paste')`), the path a typed edit takes, so the app's state takes it like any edit; the textarea's own undo
	 * history does not (a value set from code is not in it).
	 */
	function onBlur(e: FocusEvent): void {
		const el = e.target as HTMLTextAreaElement;
		left = { text: el.value, start: el.selectionStart, end: el.selectionEnd };
		const tidy = view === 'lyrics' ? lyricsOnLeave(el.value, scoreWords) : null;
		if (tidy !== null) {
			inputViews.edited();
			send(tidy, 'paste');
		}
		// Old letters that were typed turn modern now. Another window in front is not leaving: the caret is still here.
		if (document.activeElement !== el) fieldSpelling.leave(songId, view);
	}

	/*
	 * A field whose letters were changed while the singer was elsewhere has lost its caret. By keyboard, the singer comes back to the word they left;
	 * a press puts the caret itself. It waits for the return, since a caret set in a field takes the focus there.
	 */
	let left: { text: string; start: number; end: number } | null = null;
	function onFocus(e: FocusEvent): void {
		const el = e.target as HTMLTextAreaElement;
		const was = left;
		left = null;
		if (!was || was.text === el.value || modernText(was.text, !loading) !== modernText(el.value, !loading)) return;
		el.setSelectionRange(offsetIn(was.text, el.value, was.start), offsetIn(was.text, el.value, was.end));
	}

	/* Cmd+Enter skips the quiet pause. */
	function onKeydown(e: KeyboardEvent): void {
		if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
			e.preventDefault();
			onflush();
		}
	}
</script>

<div class="views-head">
	<ViewPair
		items={VIEWS.map((id) => ({ id, label: t(id === 'poem' ? 'intake.view.poem' : 'intake.view.lyrics', language) }))}
		active={view}
		idPrefix="intake-tab"
		controls="intake-view-panel"
		name={t('source.heading', language)}
		onchoose={(id) => choose(id as InputView)}
		activeFill="var(--sage-desk)"
	/>
</div>

<div class="views-lines" aria-live="polite">
	{#if line && linkAt >= 0}
		<p class="views-line">{line.slice(0, linkAt)}<button type="button" class="line-link" onclick={toLyrics}>{link}</button>{line.slice(linkAt + link.length)}</p>
	{:else if line}
		<p class="views-line"><IlyaName text={line} /></p>
	{/if}
	{#if omitted > 0}
		<p class="views-line">{t('intake.view.omittedLine', language)}</p>
	{/if}
	{#if hasOldSpelling}
		<p class="views-line receipt"><button type="button" class="revert alone" onpointerdown={() => (pressedOn = original)} onclick={onSwitch}>{t(original ? 'intake.view.modernSpelling' : 'intake.view.originalSpelling', language)}</button></p>
	{/if}
	{#if receipt}
		<p class="views-line receipt">{receiptText} <button type="button" class="revert" onclick={() => poemJoin.revert()}>{t('loupe.restore', language)}</button></p>
	{/if}
	{#if noted}
		<p class="views-line">{fill(t('lyrics.filled.note', language), { scan: noted.was })}</p>
	{/if}
</div>

<BroughtTextCard {language} {songId} {view} field={source} onput={put} onanswered={afterAnswer} />
<PoemLibraryCard {language} {songId} onanswered={afterAnswer} />
<PoemQuestionCard {language} onanswered={afterAnswer} />

<div class="field" id="intake-view-panel" role="tabpanel" aria-labelledby="intake-tab-{view}">
	<div class="layer face" class:beside-camera={pointer.coarse} style:--bar="{bar}px" bind:this={layerEl} aria-hidden="true">{#if highlights}{layerText}{:else}{#each segments as seg, i (i)}{#if seg.kind === 'plain'}{seg.text}{:else}<span class:differs={seg.kind === 'differs'} class:omitted={seg.kind === 'omitted'}>{seg.text}</span>{/if}{/each}{#if padLast}&#8203;{/if}{/if}</div>
	<textarea
		class="text-input face"
		class:beside-camera={pointer.coarse}
		bind:this={taEl}
		{placeholder}
		lang={/[\u0400-\u04FF]/.test(text) ? 'ru' : undefined}
		value={text}
		oninput={onInput}
		onpaste={onPaste}
		onkeydown={onKeydown}
		onkeyup={onCaret}
		onclick={onCaret}
		onpointerdown={() => (left = null)}
		onfocus={onFocus}
		onblur={onBlur}
		onscroll={measure}
		aria-labelledby="intake-tab-{view}"
		rows="6"
		{disabled}
		data-dictionary={loading ? 'loading' : 'settled'}
	></textarea>
	<div class="corner">{@render corner?.()}</div>
</div>

<style>
	/* ── The pair, DeskHead's own (`DeskHead.svelte`) ────────────── */
	.views-head {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		/* The 44px floor (`PRODUCT.md`) is met by the members' hit areas
		   below, not by the drawn pair, so the row holds the room they need. */
		min-height: 24px;
		margin-bottom: var(--space-8);
	}

	@media (pointer: coarse) {
		.views-head {
			min-height: 44px;
			margin-bottom: 0;
		}
	}

	/* The pair's own rules are `ViewPair.svelte`'s now (moved unchanged, row 110). */

	/* ── The lines under the control ─────────────────────────────────────── */
	/* `.intake-drop-hint`'s recipe: sans, 0.75rem, tertiary ink. */
	.views-lines {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin-bottom: var(--space-8);
	}

	/* As INPUT's "choose a file" (`IntakePanel.svelte`, `.caption-link`). */
	.line-link {
		padding: 0;
		font: inherit;
		color: var(--ink-secondary);
		background: none;
		border: none;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}
	.line-link:hover {
		color: var(--ink-primary);
	}
	.views-line {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-tertiary);
	}

	/* ── The field: a textarea over a layer ──────────────────────────────── */
	.field {
		position: relative;
	}

	/* THE BORDER IS 1px, AND THE WEIGHT CHANGE IS NOT RULED. Brief §3.6
	   proposes it and Dann rules it by looking at it on the walk. It was
	   `3px solid var(--sage)`. THE HUE IS UNCHANGED AND MUST STAY: sage
	   names the text intake and lavender names the score intake, which is
	   hue naming place, and Dann ruled that right. Every lighter sage token
	   measures worse against the white fill than the old sage band's own 3.32:1, so
	   weight is the only lever that does not cost contrast.

	   The body font stays `var(--font-serif)`. Its contents are a poem, so
	   the Reading voice is correct there, and §3.6 says so in as many
	   words. */

	/* THE ONE FACE. The layer and the textarea share every property that sets
	   where a word falls, so the layer's words sit under the textarea's: font,
	   size, line height, padding, border, wrapping. They are written once. */
	.face {
		width: 100%;
		font-family: var(--font-serif);
		font-size: var(--text-3);
		line-height: 1.5;
		padding: var(--space-8) var(--space-8);
		border: 1px solid var(--sage);
		border-radius: 6px;
		box-sizing: border-box;
		white-space: pre-wrap;
		overflow-wrap: break-word;
		word-break: normal;
		letter-spacing: normal;
		tab-size: 8;
	}

	/* `app.css`'s N.23 raises every textarea to 16px on a coarse pointer, so
	   iOS does not zoom on focus. The layer is not a textarea, so it is told
	   the same here, or its lines would wrap at a smaller size than the
	   textarea's own. */
	@media (pointer: coarse) {
		.layer {
			font-size: max(1rem, 16px); /* type: a phone zooms the page into any field under 16 px */
		}
	}

	.layer {
		position: absolute;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
		color: var(--ink-primary);
		border-color: transparent;
		padding-right: calc(var(--space-8) + var(--bar, 0px));
		/* The textarea paints the field's border; the layer's own is invisible
		   but still takes its 1px, so the two content boxes agree. */
	}

	.layer.beside-camera {
		padding-right: calc(var(--space-40) + var(--bar, 0px));
	}

	.layer .differs {
		color: var(--sage-ink);
	}

	.layer .omitted {
		color: var(--ink-tertiary);
	}

	/* The same two colours where the highlight API paints them. */
	:global(::highlight(intake-differs)) {
		color: var(--sage-ink);
	}

	:global(::highlight(intake-omitted)) {
		color: var(--ink-tertiary);
	}

	/* A word the join wrote from the poem: a quiet dotted underline, no colour of its own (row 181 step 5; stage 3 item 6). */
	:global(::highlight(intake-poemwritten)) {
		text-decoration: underline dotted;
		text-decoration-color: var(--sage-ink);
		text-underline-offset: 3px;
	}

	.receipt .revert {
		font: inherit;
		color: var(--sage-ink);
		background: none;
		border: none;
		padding: 0 0 0 0.4em;
		text-decoration: underline;
		cursor: pointer;
		min-height: 24px;
	}

	/* A line of its own, so it begins where the lines above it begin. */
	.receipt .revert.alone {
		padding-left: 0;
	}

	@media (pointer: coarse) {
		.receipt .revert {
			min-height: 44px;
			min-width: 44px;
		}
	}

	.text-input {
		position: relative;
		z-index: 1;
		/* `display: block` because the default `inline-block` put the textarea
		   on a text baseline, which left a 7px strip of wrapper below it,
		   MEASURED on the desk before this change: wrapper 154.47px tall
		   against the textarea's 147.47px. That strip was invisible while the
		   wrapper had no background and would be a white shelf under the field
		   now that it has one. It was never a designed gap. */
		display: block;
		/* TRANSPARENT GLYPHS over the layer's words, the caret inked. The fill
		   is `.intake`'s (the frame) and the textarea paints no background, so
		   the layer shows through. Both properties, for WebKit. */
		color: transparent;
		-webkit-text-fill-color: transparent;
		caret-color: var(--ink-primary);
		background: transparent;
		/* ── 75 PERCENT OF ITS OWN HEIGHT, AT EITHER FONT SIZE ────────
		   Dann's ruling, 2026-08-20, on his walk of the silhouette ship.

		   THE HEIGHT IS NOT ONE NUMBER, AND THAT IS WHY THIS IS AN
		   EXPRESSION. `app.css`'s N.23 focus-zoom rule names `textarea`, so
		   this field renders at 14.4px on the desk and 16px on a phone.
		   MEASURED before the change: 147.56px on the desk, 162px at
		   360 x 640. A fixed pixel height would have cut the phone by 32
		   percent while cutting the desk by 25.

		   The field's own height is `rows` x `line-height` plus its padding
		   and border: 6 x 1.5em + 18px, which is 9em + 18px. Three quarters
		   of that is 6.75em + 13.5px, and `em` here resolves against this
		   field's own font, so the fraction holds at both sizes. Computed:
		   110.7px on the desk, 121.5px on the phone, each exactly 75 percent.

		   `rows="6"` STAYS in the markup as the no-CSS fallback; an explicit
		   height outranks it. `resize: vertical` is untouched, so this is a
		   starting height and the singer can still drag the field taller. */
		height: calc(6.75em + 13.5px);
		resize: vertical;
		transition: border-color 150ms ease;
	}

	.text-input:focus {
		border-color: var(--sage-jewel);
	}

	/* RULED by Dann 2026-08-20: "just make it consistent with its twin."
	   The italic is deleted. `.meta-input::placeholder` sets colour only,
	   and a placeholder is instruction, which belongs to the Instrument
	   voice. Italic is the paper's mannerism. */
	.text-input::placeholder {
		color: var(--ink-tertiary);
		/* The glyphs of the field are transparent (above), so the placeholder
		   carries its own fill colour. */
		-webkit-text-fill-color: var(--ink-tertiary);
		/* THE FAMILY AND THE SIZE, not just the italic. Measured 2026-08-20
		   before this change: every other placeholder in the drawer rendered
		   Source Sans 3 at 12.8px and this one rendered Source Serif 4 at
		   14.4px, because a `::placeholder` inherits the control's own font
		   and the control is deliberately serif for the poem it holds. The
		   italic that two earlier passes deleted was the smallest of the
		   three differences and never the one Dann was pointing at.

		   Brief §3.6 already ruled the principle: "The placeholder is
		   instruction, so it belongs to the Instrument voice." Instruction is
		   sans at the field size. The BODY stays `var(--font-serif)` at
		   0.9rem, which the same section rules is not a defect.

		   On a coarse pointer `app.css`'s N.23 block raises this to 16px with
		   every other placeholder, so the two displays each show one size. */
		font-family: var(--font-sans);
		font-size: var(--text-2);
	}

	.text-input:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	/* Typed lines wrap short of the camera's glyph rather than run under it:
	   its box ends 50px inside the frame, the field begins 12px in. */
	.text-input.beside-camera {
		padding-right: var(--space-40);
	}

	/* THE CAMERA'S ANCHOR. `IntakeCamera` is `position: absolute` at 6px in
	   from its positioned ancestor, which was the frame; the field now sits
	   under the pair, so a zero-size anchor at the frame's corner (the frame's
	   12px padding outside the field) keeps the glyph exactly where it was
	   against the field. */
	.corner {
		position: absolute;
		top: -12px;
		right: -12px;
		width: 0;
		height: 0;
		z-index: 2;
	}
</style>
