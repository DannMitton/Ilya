<script module lang="ts">
	import type { SingerMark } from './singer-marks';
	import type { ParensCellModel } from './ParensCell.svelte';
	/** What the four mark cells need (`CorrectionVerbs.markCells`). */
	export interface MarkCellsModel {
		/** Each mark in row order: whether it is drawn on the entry in hand, and whether that entry may take it. */
		marks: { mark: SingerMark; on: boolean; enabled: boolean }[];
		onmark: (mark: SingerMark) => void;
		/** A7: the bracket cell of the ACCIDENTAL row, carried here so the page passes nothing new (`ParensCell.svelte`). */
		parens?: ParensCellModel;
	}
</script>

<script lang="ts">
	/*
	 * A6: Staccato, Tenuto, Fermata, and Breath, in the Length row after Dot and before Tuplet (Dann 2026-11-29 21:48). The look is the
	 * surface's own `.cell`, shared as `.cell-g`, with `aria-label` and `aria-pressed` as Dot has them.
	 *
	 * EACH MARK IS DRAWN OVER A NOTEHEAD (JUDGEMENT, the desk's default): a staccato alone at the notes' scale is a small dot, as the
	 * augmentation dot beside it is, and the two cells would differ only in their labels. The breath stands above and after its notehead,
	 * as the page draws it. THIS COMPONENT MEASURES ITS OWN GLYPHS with `measureGlyphInkInBrowser`, the duration cells' measure, and draws
	 * at THEIR scale: the notes' and the dot's common box is measured here too and mapped to the surface's 26 px, so a notehead here is the
	 * size of the notehead in the Quarter cell. Where the face never arrives, the word is drawn instead.
	 */
	import { onMount } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import { MEASURE_PX, measureGlyphInkInBrowser } from '$lib/score/loupe-ink';
	import { commonInkBox, type InkBox } from '$lib/score/loupe';
	import { LENGTH_CELLS } from '$lib/score/correction';

	interface Props {
		cells?: MarkCellsModel;
		language: Language;
	}
	let { cells, language }: Props = $props();
	const T = (key: string) => t(key, language);

	/** SMuFL `noteheadBlack`, and the four marks (`smufl-metadata.ts`): `articStaccatoAbove`, `articTenutoAbove`, `fermataAbove`, `breathMarkComma`. */
	const HEAD = '\uE0A4';
	const GLYPH: Record<SingerMark, string> = { staccato: '\uE4A2', tenuto: '\uE4A4', fermata: '\uE4C0', breath: '\uE4CE' };
	/** The surface's `DOT_GLYPH` and `NOTE_H`, so the scale is the duration cells'. */
	const DOT = '\uE1E7';
	const NOTE_H = 26;
	/** JUDGEMENT. Clear air between the notehead and its mark, and the cell's margin, in measured units (100 px glyphs). */
	const GAP = 12;
	const PAD = 4;

	let boxes = $state<Record<string, InkBox>>({});
	onMount(() => {
		let alive = true;
		measureGlyphInkInBrowser([...LENGTH_CELLS.map((d) => d.glyph), DOT, HEAD, ...Object.values(GLYPH)])
			.then((next) => {
				if (alive) boxes = next;
			})
			.catch(() => {});
		return () => {
			alive = false;
		};
	});

	/** px per measured unit: the duration cells' common box drawn 26 px tall. */
	const scale = $derived.by(() => {
		const set = [...LENGTH_CELLS.map((d) => d.glyph), DOT].map((g) => boxes[g]).filter((b): b is InkBox => !!b);
		const h = commonInkBox(set).height;
		return h > 0 ? NOTE_H / h : 0;
	});

	/** The notehead at the origin and the mark placed over it (after it, for the breath), with the box that holds both. */
	function drawing(mark: SingerMark): { viewBox: string; width: number; height: number; mx: number; my: number } | null {
		const head = boxes[HEAD];
		const g = boxes[GLYPH[mark]];
		if (!head || !g || scale <= 0) return null;
		const headTop = head.y;
		// Mark origin chosen so its ink bottom sits GAP above the head's ink top, centred on the head (breath: past the head's right edge).
		const mx = mark === 'breath' ? head.x + head.width + GAP - g.x : head.x + head.width / 2 - (g.x + g.width / 2);
		const my = headTop - GAP - (g.y + g.height);
		const left = Math.min(head.x, mx + g.x) - PAD;
		const right = Math.max(head.x + head.width, mx + g.x + g.width) + PAD;
		const top = my + g.y - PAD;
		const bottom = head.y + head.height + PAD;
		const w = right - left;
		const h = bottom - top;
		return { viewBox: `${left} ${top} ${w} ${h}`, width: w * scale, height: h * scale, mx, my };
	}
</script>

{#if cells}{#each cells.marks as m (m.mark)}
	{@const d = drawing(m.mark)}
	<button type="button" class="cell-g" class:engaged={m.on} data-mark-cell={m.mark} aria-pressed={m.on} aria-label={T(`correct.${m.mark}`)} disabled={!m.enabled} onclick={() => cells.onmark(m.mark)}>
		{#if d}
			<svg class="mark-glyph" viewBox={d.viewBox} width={d.width} height={d.height} aria-hidden="true" focusable="false">
				<text x="0" y="0" font-family="Finale Maestro" font-size={MEASURE_PX} fill="currentColor">{HEAD}</text>
				<text x={d.mx} y={d.my} font-family="Finale Maestro" font-size={MEASURE_PX} fill="currentColor">{GLYPH[m.mark]}</text>
			</svg>
		{:else}{T(`correct.${m.mark}`)}{/if}
	</button>
{/each}{/if}

<style>
	.mark-glyph {
		display: block;
		overflow: visible;
	}
</style>
