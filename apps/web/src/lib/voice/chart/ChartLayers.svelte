<!--
	THE CHART'S DRAWING (N.199 Step 2; the sheet draws with it now, `VowelChart.svelte` will in Step 4a). One SVG group of layers
	for a view: the vowels' zones (flat, translucent, one colour each, no outline), the grid over them, the hull of what is sung,
	the placeholders (hollow, with their symbol), and the sung dots (filled, with their symbol). Nothing here animates and nothing
	here judges: the view is handed in (`geometry.ts`), and a zone is a neighbourhood, never a goal (brief section 1).

	Ruled by Dann 2026-11-12, entries 19 to 22: the zones are flat fills with no outline, the grid shows over them, the chart is
	coded to Voice and the symbols are IPA Vowel Sans. The overlap is wanted, so zones blend by multiplication.
	Lane 127 (Dann 2026-12-10): VOICE turned rose, so the hull, its dots, and the guide strokes here are rose; the four personal
	ovals keep lavender (`--zone-personal`) so they stay apart from the rose [ɑ] zone (Dann ruled 2026-12-10 01:18 UTC: a data colour, not VOICE's section colour).
-->
<script lang="ts">
	import type { Vowel } from '../engine/types';
	import { project, hull, gridTicks, axisWordBoxes, numberColBaseline, NUMBER_ROW_X, NUMBER_ROW_LIFT, type View } from './geometry';
	import type { PlaceholderDot, SungDot, Zone } from './zones';
	import { zoneColour } from './colours';
	import { placeLabels, type LabelAnchor } from './labels';
	import { barAcross, zoneEllipse } from './tap';
	import { discPath, progress, type Arriving } from './arrival';

	let {
		view,
		width,
		height,
		zones,
		placeholders,
		sung,
		active = null,
		hullDashed,
		symbolSize = 18,
		labelSize = 11,
		axisWords = null,
		arriving = null
	}: {
		view: View;
		width: number;
		height: number;
		zones: Zone[];
		placeholders: PlaceholderDot[];
		sung: SungDot[];
		/** The vowel being measured: its zone takes a deeper saturation. */
		active?: Vowel | null;
		/** The hull is dashed until all ten are sung. */
		hullDashed: boolean;
		/** Pixel size of the IPA symbols, in the SVG's own units. */
		symbolSize?: number;
		/** Pixel size of the grid's numbers. */
		labelSize?: number;
		/** The words for the axes, drawn small inside the frame's edges (the capture chart; the sheet draws its own outside). Absent: none. */
		axisWords?: { front: string; back: string; open: string } | null;
		/** The recording circle is becoming this chart (`arrival.ts`). Null, as nearly always: the chart stands. */
		arriving?: Arriving | null;
	} = $props();

	const r1 = (n: number) => Math.round(n * 10) / 10;
	const PERSONAL: readonly Vowel[] = ['ɪ', 'ɨ', 'a', 'ʌ'];

	const ellipses = $derived(
		zones.map((z) => {
			const { cx, cy, rx, ry } = zoneEllipse(z, view, width, height);
			// Board D's opacities: 0.24 for a Bozeman zone, 0.30 for a personal one on the guard's window, 0.15 on a placeholder; 0.5 when active.
			const op = z.vowel === active ? 0.5 : PERSONAL.includes(z.vowel) ? (z.basis === 'guard' ? 0.3 : 0.15) : 0.24;
			return { vowel: z.vowel, cx: r1(cx), cy: r1(cy), rx: r1(rx), ry: r1(ry), fill: zoneColour(z.vowel), op };
		})
	);
	// The lines stay as dense as `gridTicks` makes them; a number that would run into another, an axis word, or the frame is not drawn (Step 2).
	const grid = $derived(gridTicks(view, width, height, labelSize, axisWords ? axisWordBoxes(width, height, labelSize, axisWords) : []));
	const cols = $derived(grid.f2.map((f) => ({ f, x: r1(project(view, width, height, 1, f).x) })).filter((c) => c.x > 0 && c.x < width));
	const colNumbers = $derived(cols.filter((c) => grid.f2Numbers.includes(c.f)));
	const rows = $derived(grid.f1.map((f) => ({ f, y: r1(project(view, width, height, f, 1).y) })).filter((r) => r.y > 0 && r.y < height));
	const rowNumbers = $derived(rows.filter((r) => grid.f1Numbers.includes(r.f)));
	const dots = $derived(
		sung.map((s) => {
			const p = project(view, width, height, s.f1, s.f2 ?? 1);
			return { vowel: s.vowel, hasF2: s.f2 !== undefined, uncertain: s.uncertain, x: r1(p.x), y: r1(p.y) };
		})
	);
	const ghosts = $derived(
		placeholders.map((p) => {
			const q = project(view, width, height, p.f1, p.f2);
			return { vowel: p.vowel, x: r1(q.x), y: r1(q.y), r: p.wide ? 9 : 5.5 };
		})
	);
	// During intake the chart fills item by item with her own dots and draws no hollow dot (Dann 2026-12-16 18:24 UTC). A zone with
	// neither still carries its symbol, at its centre, so no zone is told apart by colour alone.
	const zoneSymbols = $derived(ellipses.filter((e) => !dots.some((d) => d.vowel === e.vowel) && !ghosts.some((g) => g.vowel === e.vowel)));
	// Where each symbol goes: four places round its dot, the first clear of every dot and every symbol already set (`labels.ts`).
	const labelAt = $derived.by(() => {
		const anchors: LabelAnchor[] = [];
		for (const d of dots) {
			const e = ellipses.find((q) => q.vowel === d.vowel);
			// A reading with no fR2: its symbol sits on its bar's midpoint, across its zone or, with no zone, at the frame's centre (`barAcross`).
			anchors.push(d.hasF2 ? { id: d.vowel, x: d.x, y: d.y, r: d.uncertain ? 10 : 6 } : { id: d.vowel, x: r1(barAcross(e, width).mid), y: d.y, r: 0 });
		}
		for (const g of ghosts) anchors.push({ id: g.vowel, x: g.x, y: g.y, r: g.r });
		for (const z of zoneSymbols) anchors.push({ id: z.vowel, x: z.cx, y: z.cy, r: 0 });
		return new Map(placeLabels(anchors, symbolSize, { w: width, h: height }).map((l) => [l.id, l]));
	});
	const corners = $derived(hull(dots.filter((d) => d.hasF2).map((d) => [d.x, d.y] as [number, number])));
	const outline = $derived(corners.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' '));
	const come = $derived(arriving ? progress(arriving.seconds) : null);
	/** Each vowel on its way: its circle closes to a dot, and its symbol steps out beside it. */
	const travelling = $derived.by(() => {
		if (!arriving || !come) return [];
		return dots.map((d, i) => {
			const from = arriving.vowels[d.vowel] ?? { x: d.x, y: d.y, r: 6 };
			const p = come.vowel(i);
			const go = (a: number, b: number) => r1(a + (b - a) * p);
			const end = labelAt.get(d.vowel) ?? d;
			return { vowel: d.vowel, p, x: go(from.x, d.x), y: go(from.y, d.y), r: go(from.r, d.hasF2 ? 6 : 0), size: go(from.r * 0.89, symbolSize), sx: go(from.x, end.x), sy: go(from.y, end.y) };
		});
	});
	// The bar for a reading with no fR2, at its fR1: across its own zone, or, where the vowel has no zone, a short bar across the frame's centre.
	const bars = $derived(
		dots
			.filter((d) => !d.hasF2)
			.map((d) => {
				const b = barAcross(ellipses.find((q) => q.vowel === d.vowel), width);
				return { vowel: d.vowel, x1: r1(b.x1), x2: r1(b.x2), y: d.y };
			})
	);
</script>

<g class="layers">
	<g class="zones">
		{#each ellipses as e (e.vowel)}
			<ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} style="fill: {e.fill}; fill-opacity: {e.op * (come?.ground ?? 1)}; mix-blend-mode: multiply" data-zone={e.vowel} />
		{/each}
	</g>
	<g class="grid" aria-hidden="true" opacity={come?.ground}>
		{#each cols as c (c.f)}
			<line x1={c.x} y1="0" x2={c.x} y2={height} />
		{/each}
		{#each rows as r (r.f)}
			<line x1="0" y1={r.y} x2={width} y2={r.y} />
		{/each}
	</g>
	{#if arriving && come && come.disc < 1}
		<path d={discPath(arriving.circle, corners, come.disc)} style="fill: var(--rose-jewel); fill-opacity: {1 - 0.94 * come.disc}" />
	{:else if outline}
		<polygon class="hull" class:dashed={hullDashed} points={outline} stroke-opacity={come?.outline} />
	{/if}
	{#each bars as b (b.vowel)}
		<line class="bar" opacity={come?.ground} x1={b.x1} y1={b.y} x2={b.x2} y2={b.y} />
	{/each}
	<g class="zone-syms" opacity={come?.ground}>
		{#each zoneSymbols as z (z.vowel)}
			<text class="sym ghost-sym" x={labelAt.get(z.vowel)?.x ?? z.cx} y={labelAt.get(z.vowel)?.y ?? z.cy} font-size={symbolSize} text-anchor="middle" dominant-baseline="central" data-zone-sym={z.vowel}>{z.vowel}</text>
		{/each}
	</g>
	<g class="placeholders" opacity={come?.ground}>
		{#each ghosts as g (g.vowel)}
			<circle class="ghost" class:wide={g.r > 5.5} cx={g.x} cy={g.y} r={g.r} data-placeholder={g.vowel} />
			<text class="sym ghost-sym" x={labelAt.get(g.vowel)?.x ?? g.x} y={labelAt.get(g.vowel)?.y ?? g.y} font-size={symbolSize} text-anchor="middle" dominant-baseline="central">{g.vowel}</text>
		{/each}
	</g>
	{#each travelling as d (d.vowel)}
		<circle class="travels" cx={d.x} cy={d.y} r={d.r} fill-opacity={d.p} style="stroke: color-mix(in srgb, var(--paper-light) {d.p * 100}%, var(--rose-ink))" />
		<text class="sym dot-sym halo" x={d.sx} y={d.sy} font-size={d.size} stroke-opacity={1 - (come?.ground ?? 1)} text-anchor="middle" dominant-baseline="central">{d.vowel}</text>
	{/each}
	<g class="dots" display={arriving ? 'none' : undefined}>
		{#each dots as d (d.vowel)}
			{#if d.hasF2}
				{#if d.uncertain}<circle class="ring" cx={d.x} cy={d.y} r="10" data-uncertain={d.vowel} />{/if}
				<circle class="dot" cx={d.x} cy={d.y} r="6" data-sung={d.vowel} />
			{:else if d.uncertain}
				<!-- No fR2, so no dot: the ring goes round the symbol on its bar. -->
				<circle class="ring" cx={labelAt.get(d.vowel)?.x ?? d.x} cy={labelAt.get(d.vowel)?.y ?? d.y} r={symbolSize * 0.7} data-uncertain={d.vowel} />
			{/if}
			<text class="sym dot-sym" x={labelAt.get(d.vowel)?.x ?? d.x} y={labelAt.get(d.vowel)?.y ?? d.y} font-size={symbolSize} text-anchor="middle" dominant-baseline="central">{d.vowel}</text>
		{/each}
	</g>
	{#if axisWords}
		<!-- The axis words, small, in the grid's grey, inside the frame so the chart's height does not change (Step 6b). fR2 runs across, fR1 down; the symbol is Titze et al. (2015), Table I: an italic f, a subscript R1 or R2 with the R a full capital (Dann 2026-11-13 15:44). -->
		<g class="axis-words" aria-hidden="true" font-size={labelSize}>
			<text x="5" y={height - 5} text-anchor="start">{axisWords.front}</text>
			<text x={width - 5} y={height - 5} text-anchor="end">{axisWords.back}</text>
			<text x={width / 2} y={height - 5} text-anchor="middle"><tspan font-style="italic">f</tspan><tspan class="sub" dy="2">R2</tspan></text>
			<text transform="translate({width - 5 - labelSize} {height / 2}) rotate(90)" text-anchor="middle"><tspan font-style="italic">f</tspan><tspan class="sub" dy="2">R1</tspan><tspan dy="-2" dx="0.4em">{axisWords.open}</tspan></text>
		</g>
	{/if}
	<g class="numbers" aria-hidden="true" font-size={labelSize} opacity={come?.ground}>
		{#each colNumbers as c (c.f)}
			<text x={c.x} y={numberColBaseline(labelSize)} text-anchor="middle">{c.f}</text>
		{/each}
		{#each rowNumbers as r (r.f)}
			<text x={NUMBER_ROW_X} y={r.y - NUMBER_ROW_LIFT} text-anchor="start">{r.f}</text>
		{/each}
	</g>
</g>

<style>
	.grid line {
		stroke: var(--stone-300);
		stroke-width: 1;
	}
	.hull {
		fill: color-mix(in srgb, var(--rose-jewel) 6%, transparent);
		stroke: var(--rose-jewel);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.hull.dashed {
		stroke-dasharray: 5 4;
	}
	.bar {
		stroke: var(--rose-jewel);
		stroke-width: 2.5;
		stroke-linecap: round;
	}
	.ghost {
		fill: var(--paper-light);
		stroke: var(--rose-jewel);
		stroke-width: 1.5;
		stroke-dasharray: 2.5 2;
	}
	/* [ɨ]'s synthetic value, a likely neighbourhood. */
	.ghost.wide {
		stroke-width: 1;
		stroke-dasharray: 1.5 2.5;
	}
	.dot {
		fill: var(--rose-jewel);
		stroke: var(--paper-light);
		stroke-width: 1.5;
	}
	.travels {
		fill: var(--rose-jewel);
		stroke-width: 1.5;
	}
	.halo {
		paint-order: stroke;
		stroke: var(--paper-light);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	/* A ring, not a paler dot, so the mark does not rest on colour. */
	.ring {
		fill: none;
		stroke: var(--rose-jewel);
		stroke-width: 1.5;
	}
	.sym {
		font-family: var(--font-ipa-label);
		line-height: 1;
	}
	.ghost-sym {
		fill: var(--ink-tertiary);
	}
	.dot-sym {
		fill: var(--ink-primary);
	}
	.axis-words text {
		fill: var(--ink-tertiary);
		font-family: var(--font-sans);
		paint-order: stroke;
		stroke: color-mix(in srgb, var(--paper-light) 85%, transparent);
		stroke-width: 3px;
	}
	/* The subscript R1 or R2 is one tspan, so the R and the numeral share one size (Titze et al. 2015, Table I; Dann 2026-11-13 15:44). */
	.axis-words .sub {
		font-size: 0.78em; /* type: a subscript sits by its symbol */
	}
	.numbers text {
		fill: var(--ink-tertiary);
		font-family: var(--font-sans);
		paint-order: stroke;
		stroke: color-mix(in srgb, var(--paper-light) 75%, transparent);
		stroke-width: 3px;
	}
</style>
