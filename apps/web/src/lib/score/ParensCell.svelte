<script module lang="ts">
	/** What the bracket cell needs (`CorrectionVerbs.parensCell`, A7). */
	export interface ParensCellModel {
		/** The note in hand draws a bracketed sign. */
		on: boolean;
		/** A full note is in hand: not a gap, a rest, or a grace note. */
		enabled: boolean;
		onpress: () => void;
	}
	/**
	 * The cell's drawing: Finale Maestro's own `accidentalNaturalParens` (U+F5D6), or the two registry
	 * parentheses alone (`accidentalParensLeft`, `accidentalParensRight`, U+E26A and U+E26B). The brief asks
	 * the lane to show both; the desk chooses from the pictures. DESK CHOICE PENDING.
	 */
	export const PARENS_CELL_GLYPHS = { natural: '\uF5D6', bare: '\uE26A\uE26B' } as const;
	export const PARENS_CELL_GLYPH: string = PARENS_CELL_GLYPHS.natural;
</script>

<script lang="ts">
	/*
	 * A7 (N.190 part 2; Dann 2026-12-07 02:39): the fourth cell of the ACCIDENTAL row, after flat, sharp, and
	 * natural. Unlike those three it is a TOGGLE, as Tie is: `aria-pressed` and `engaged` when the note in hand
	 * draws a bracketed sign. It never changes the pitch.
	 *
	 * ITS OWN BOX. The glyph is measured alone and drawn ACCIDENTAL_H (22 px) tall, the surface's own height
	 * for the row: joining the three cells' common box would widen their drawings, since the bracketed natural
	 * is 1.728 staff spaces wide against the sharp's 0.952. The font is Finale Maestro, the product face; where
	 * it never arrives the word is drawn instead.
	 */
	import { onMount } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import { MEASURE_PX, measureGlyphInkInBrowser } from '$lib/score/loupe-ink';
	import { NOTATION_FACE } from '$lib/score/notation-fonts';
	import { centredViewBox, type InkBox } from '$lib/score/loupe';

	interface Props {
		cell?: ParensCellModel;
		language: Language;
	}
	let { cell: held, language }: Props = $props();
	/** Read once for each change: the page's getter walks the whole line as MELODY draws it (`CorrectionVerbs.#drawnHere`). */
	const cell = $derived(held);
	const word = $derived(t('notation.tool.parens', language));
	/** The surface's `ACCIDENTAL_H`. */
	const H = 22;

	let box = $state<InkBox | null>(null);
	onMount(() => {
		let alive = true;
		measureGlyphInkInBrowser([PARENS_CELL_GLYPH])
			.then((next) => {
				if (alive) box = next[PARENS_CELL_GLYPH] ?? null;
			})
			.catch(() => {});
		return () => {
			alive = false;
		};
	});
	const d = $derived(box && box.height > 0 ? { viewBox: centredViewBox(box, box), width: (H * box.width) / box.height } : null);
</script>

{#if cell}
	<button type="button" class="cell-g" class:engaged={cell.on} data-parens-cell aria-pressed={cell.on} aria-label={word} title={word} disabled={!cell.enabled} onclick={() => cell.onpress()}>
		{#if d}
			<svg class="parens-glyph" viewBox={d.viewBox} width={d.width} height={H} aria-hidden="true" focusable="false">
				<text x="0" y="0" font-family={NOTATION_FACE} font-size={MEASURE_PX} fill="currentColor">{PARENS_CELL_GLYPH}</text>
			</svg>
		{:else}{word}{/if}
	</button>
{/if}

<style>
	.parens-glyph {
		display: block;
		overflow: visible;
	}
</style>
