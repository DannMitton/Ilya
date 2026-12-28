<script lang="ts">
	/**
	 * THE TIME SIGNATURE CARD (QUEUE row 138, ruled by Dann 2026-11-09 21:35 and 21:38; Finale is the model).
	 *
	 * Change the time signature from the held bar: to the next change, or to the end of the song. Two fields and a list of the common signatures,
	 * any signature typable; one button writes it as one Undo step ("time signature changed"). The bars keep the barlines the reading has; the
	 * ones that now add up lose their flag, the others keep it (`rebar.ts`). "Rebar the notes" (T2, off by default) instead moves the notes across
	 * barlines to fill bars of the new signature, tying any note that crosses one (`rebar-notes.ts`).
	 *
	 * The card is the key signature's too (`SignatureCard.svelte`). The tap areas over the drawn signatures are here, on the
	 * `ClefControls.svelte` pattern. NOTHING PRINTS (`CONTRACT.md` §8).
	 *
	 * EVERY STRING IS RATIFIED (`rulings-2026-11-09-evening.md`, 22:08 and 22:09). The card's one button reads `correct.tsChange`, the ratified
	 * sentence, and its way out `upload.ask.cancel`; no string was coined for it. DESK DEFAULT, to strike.
	 */
	import { t, type Language } from '$lib/i18n';
	import { sourceIdOf } from '@ilya/score-parser';
	import { timeSignatureUi } from './time-signature-ui.svelte';
	import { COMMON_SIGNATURES } from './time-signature';
	import { TAP_FLOOR_PX, watchCoarsePointer } from '$lib/input-modality';
	import { portal } from '$lib/portal';
	import { followPage } from './follow-page.svelte';
	import SignatureCard from './SignatureCard.svelte';

	let { language, pages }: { language: Language; pages: readonly string[] | null } = $props();

	/** A time signature drawn on the score: where it is on screen, and an entry of the bar it opens. */
	interface Anchor { left: number; top: number; width: number; height: number; id: string }
	let anchors = $state<Anchor[]>([]);
	let coarse = $state(false);

	/**
	 * Reads every drawn time signature's place on screen (`data-meter`, `staff-renderer.ts`). The bar it opens is the bar of the first
	 * note or rest drawn to its right on the same system (`data-hit` carries the entry's id): the renderer's output is pinned by approved
	 * SVGs, so it carries no bar number and none is added.
	 */
	function measure(): void {
		const out: Anchor[] = [];
		for (const el of document.querySelectorAll<SVGGElement>('.markup-paper-container .score-page [data-meter]')) {
			const r = el.getBoundingClientRect();
			const svg = el.ownerSVGElement;
			if (!svg) continue;
			let best: { id: string; dx: number; left: number } | null = null;
			for (const h of svg.querySelectorAll<SVGElement>('[data-hit], [data-verse-hit]')) {
				const b = h.getBoundingClientRect();
				const dx = b.left - r.right;
				if (dx < -2 || b.bottom < r.top - 40 || b.top > r.bottom + 40) continue;
				if (!best || dx < best.dx) best = { id: sourceIdOf(h.getAttribute('data-hit') ?? h.getAttribute('data-verse-hit') ?? ''), dx, left: b.left }; // a later-pass copy names its source bar
			}
			if (!best?.id) continue;
			const min = coarse ? TAP_FLOOR_PX : 24;
			const height = Math.max(r.height + 8, min);
			const left = r.left + r.width / 2 - Math.max(r.width + 8, min) / 2;
			/* IT STOPS SHORT OF THE NEXT NOTE: a hit stands over the page, and one that reached the first note's own area would take its tap
			   (the phone suite caught exactly that). The tap is a convenience; the pane's button is the entry that always has its 44 px. */
			const width = Math.min(Math.max(r.width + 8, min), best.left - 2 - left);
			if (width < 16) continue;
			out.push({ left, top: r.top + r.height / 2 - height / 2, width, height, id: best.id });
		}
		anchors = out;
	}
	const schedule = followPage(measure, () => {
		void pages; // a signature changed, a barline was added
		void language;
		void timeSignatureUi.open;
	});
	$effect(() => watchCoarsePointer((c) => { coarse = c; schedule(); })); // the tap areas are sized by the pointer
	const visible = (a: Anchor) => a.top + a.height > 0 && a.top < (typeof window === 'undefined' ? 0 : window.innerHeight);

	const on = (b: number, u: number) => Number(timeSignatureUi.beats) === b && Number(timeSignatureUi.beatType) === u;
	const T = (key: string) => t(key, language);
</script>

{#if anchors.length > 0 && !timeSignatureUi.open}
	<div class="ts-overlay" data-ts-hits use:portal>
		{#each anchors as a, i (i)}
			{#if visible(a)}
				<button type="button" class="ts-hit" data-ts-hit={a.id} aria-haspopup="dialog" aria-label={T('correct.tsChange')} style="left:{a.left}px;top:{a.top}px;width:{a.width}px;height:{a.height}px" onclick={(e) => timeSignatureUi.show(e.currentTarget, a.id)}></button>
			{/if}
		{/each}
	</div>
{/if}

{#if timeSignatureUi.open}
	<SignatureCard
		kind="ts"
		title={T('loupe.timeSignature')}
		action={T('correct.tsChange')}
		cancel={T('upload.ask.cancel')}
		scope={{ next: T('correct.tsToNext'), end: T('correct.tsToEnd') }}
		bind:through={timeSignatureUi.through}
		option={{ hook: 'rebar', label: T('correct.tsRebar'), help: T('correct.tsRebarHelp') }}
		bind:optionOn={timeSignatureUi.rebar}
		valid={timeSignatureUi.valid}
		first="input[data-ts-beats]"
		onapply={() => timeSignatureUi.apply()}
		onclose={() => timeSignatureUi.close()}
	>
		{#snippet common()}
			<div class="common" role="group" aria-label={T('loupe.timeSignature')}>
				{#each COMMON_SIGNATURES as s (`${s.beats}/${s.beatType}`)}
					<button type="button" class="chip" class:on={on(s.beats, s.beatType)} aria-pressed={on(s.beats, s.beatType)} data-ts-common="{s.beats}/{s.beatType}" onclick={() => timeSignatureUi.choose(s.beats, s.beatType)}>{s.beats}/{s.beatType}</button>
				{/each}
			</div>
		{/snippet}
		{#snippet fields()}
			<label class="field">
				<span>{T('correct.tsBeats')}</span>
				<input type="number" inputmode="numeric" min="1" max="99" step="1" data-ts-beats bind:value={timeSignatureUi.beats} />
			</label>
			<label class="field">
				<span>{T('correct.tsBeatType')}</span>
				<input type="number" inputmode="numeric" list="ts-beat-types" min="1" max="64" step="1" data-ts-beat-type bind:value={timeSignatureUi.beatType} />
				<datalist id="ts-beat-types">
					{#each timeSignatureUi.beatTypes as n (n)}<option value={n}></option>{/each}
				</datalist>
			</label>
		{/snippet}
	</SignatureCard>
{/if}

<style>
	.ts-overlay {
		display: contents;
	}

	/* The clef's hit areas' rule (`ClefControls.svelte`), one layer UNDER theirs: where the two meet the clef's wins (the phone suite caught
	   this one taking the clef button's tap). Under the drawer's 60 and the Loupe's 9100. */
	.ts-hit {
		position: fixed;
		z-index: 44;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
		border-radius: 6px;
	}

	.ts-hit:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
	}

	.common {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4);
		margin-bottom: var(--space-12);
	}

	.chip {
		appearance: none;
		min-height: 44px;
		min-width: 44px;
		padding: 0 var(--space-12);
		box-sizing: border-box;
		border: 1px solid var(--lavender);
		border-radius: 6px;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--text-2);
		cursor: pointer;
	}

	.chip.on {
		background: var(--lavender-jewel);
		color: var(--ink-on-jewel);
	}

	.chip:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
	}

	@media print {
		.ts-overlay {
			display: none;
		}
	}
</style>
