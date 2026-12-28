<script lang="ts">
	/**
	 * ONE BLOCK OF THE ROUND 2 PAGE (QUEUE row 66). `singer-blocks.ts` decides
	 * the words; this draws them. The pane draws every block twice: once off
	 * screen to measure it, once on its page. So nothing here holds state of
	 * its own, and the two copies are identical, but for "N more observations":
	 * the pane holds whether it is open, and measures it open (QUEUE row 96).
	 *
	 * Controls, as built: the range offer's link and decline, and "Try this
	 * key". None of them prints (`CONTRACT.md` §6); on paper the key prints as
	 * the ruler's readout in words.
	 */
	import type { KeyChoice } from '@ilya/score-parser';
	import { t, type Language } from '$lib/i18n';
	import type { Run } from '$lib/italics';
	import type { RenderedComment } from '$lib/insights/comment-text';
	import { richParts, textParts } from '$lib/insights/text-parts';
	import type { Block } from '$lib/insights/singer-blocks';
	import type { InsightsLinks } from '$lib/insights/links';
	import { linkParts } from '$lib/blank-state';
	import PitchSeconds from '$lib/insights/PitchSeconds.svelte';
	import OctaveLine from '$lib/components/OctaveLine.svelte';
	import ReportLink from '$lib/components/ReportLink.svelte';
	import { jumpToObservation } from '$lib/insights/observation-jump';

	interface Props {
		block: Block;
		language: Language;
		/** The block's printed width, in px. */
		width: number;
		ontry?: (stop: KeyChoice) => void;
		onaddrange?: () => void;
		/** The notes block's links to other parts of the app (`links.ts`); drawn on screen only, never printed. */
		links?: InsightsLinks;
		/** The Method line's key is one of the three generic ones (`isGenericMethodKey`): L4 follows it. */
		methodGeneric?: boolean;
		ondecline?: () => void;
		/** Row 47: the octave line's tap (`kind: 'octave'`). */
		onoctave?: () => void;
		/** Row 48: the tap that opens the tempo control (`kind: 'prose'` with a `link`). */
		ontempo?: () => void;
		/** "N more observations" (`kind: 'more'`) and "Show keys that reach higher" (`kind: 'keyreveal'`): open, and told when the singer opens or closes it. */
		open?: boolean;
		ontoggle?: (open: boolean) => void;
		/** The Report link's song ("Title · Composer"); each observation carries the link when this is given (`lib/report.ts`). */
		song?: string;
	}

	let { block, language, width, ontry, onaddrange, links, methodGeneric = false, ondecline, onoctave, ontempo, open = false, ontoggle, song }: Props = $props();
	const T = (key: string) => t(key, language);
	/* The Report link's plain words for an observation: its runs, in order (`lib/report.ts`). */
	const said = (...lists: Run[][]): string => lists.map((l) => l.map((r) => r.text).join('')).join(' ');

	/* The ring's circumference at r = 32. */
	const C = 2 * Math.PI * 32;
	/* Step 5: the past arc of a ring resting on a placeholder is drawn in dashes (the rows' own convention), the arc's length unchanged. */
	const arcDash = (share: number, dashed: boolean): string => {
		const len = share * C;
		if (!dashed) return `${len} ${C}`;
		const parts: number[] = [];
		for (let at = 0; at < len; at += 7) parts.push(Math.min(4, len - at), at + 7 < len ? 3 : C);
		return parts.length ? parts.join(' ') : `0 ${C}`;
	};
	/* The vowel track: 300 px on the letter page, narrower on a phone so the text column keeps room. */
	const TRACK = $derived(Math.max(80, Math.min(300, width - 250)));
</script>

{#snippet rich(text: string)}{#each richParts(text) as p, j (j)}{#if p.sub}<sub>{p.text}</sub>{:else if p.ipa}<span class="ipa">{p.text}</span>{:else if p.acc}<span class="acc">{p.text}</span>{:else if p.mus}<span class="mus">{p.text}</span>{:else if p.em}<em>{p.text}</em>{:else}{p.text}{/if}{/each}{/snippet}

{#snippet prose(text: string)}{#each textParts(text) as part, j (j)}{#if part.ipa}<span class="ipa">{part.text}</span>{:else if part.acc}<span class="acc">{part.text}</span>{:else}{part.text}{/if}{/each}{/snippet}

<!-- A run with `jump` is "bar 11", a link to the observation it names (`observation-jump.ts`). A span with the link role, not an
     <a href>: no URL can name the entry (the pane draws it more than once), and print must gain no link. It prints as plain text. -->
{#snippet runs(list: Run[])}{#each list as r, j (j)}{#if r.jump}<span class="jump-link" role="link" tabindex="0" onclick={(e) => jumpToObservation(e.currentTarget, r.jump!)} onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); jumpToObservation(e.currentTarget, r.jump!); } }}>{@render prose(r.text)}</span>{:else if r.learn}<a class="learn-link" href="#{r.learn}" onclick={(e) => { if (links?.learn) { e.preventDefault(); links.learn(r.learn!); } }}>{@render prose(r.text)}</a>{:else if r.title}<em>{r.text}</em>{:else if r.sub}<sub>{r.text}</sub>{:else}{@render prose(r.text)}{/if}{/each}{/snippet}

{#snippet keyLine(l: { text: string; stop?: KeyChoice })}<p class="forward">{@render rich(l.text)}{#if l.stop && ontry}{' '}<button type="button" class="try-key" onclick={() => ontry?.(l.stop!)}>{T('insights.tryKey')}</button>{/if}</p>{/snippet}

{#snippet heading(text: string | undefined)}{#if text}<p class="section-head sheet-label" role="heading" aria-level="2">{text}</p>{/if}{/snippet}

{#snippet comment(tag: string, c: RenderedComment, teacher: string | undefined, placeholder: string | undefined, extra: Run[] | undefined, dashed: boolean | undefined)}
	<!-- QUEUE row 69: a comment resting on a placeholder fR1 is ruled dashed. Row 130: its sentence prints once per vowel on the page, so the rule reads its own flag. -->
	<div class="comment" class:on-placeholder={!!dashed} data-placeholder={dashed ? 'true' : undefined} data-observation={c.comment.eventId}>
		<p class="tag" role="heading" aria-level="3">{@render prose(tag)}{' · '}<span class="ipa">[{c.comment.vowel}]</span></p>
		<p class="body">{@render runs(c.frame)}{#if c.consequence.length}{' '}{@render runs(c.consequence)}{/if}{#if c.pointBack}{' '}{@render runs(c.pointBack)}{/if}{#each c.visible as s (s.id)}{' '}{@render runs(s.runs)}{/each}{#if song !== undefined}{' '}<ReportLink subject={{ kind: 'claim', song, place: `${tag} \u00b7 [${c.comment.vowel}]`, claim: said(c.frame, c.consequence, ...(c.pointBack ? [c.pointBack] : []), ...c.visible.map((v) => v.runs)) }} {language} />{/if}</p>
		<!-- QUEUE row 130: a full entry names the later bars of the same demand, directly after its first paragraph. -->
		{#if c.alsoAt}<p class="body also-at">{@render runs(c.alsoAt)}</p>{/if}
		<!-- The other approaches: a plain second paragraph of the same observation, same type, no label (2026-11-03). -->
		{#if c.hidden.length}<p class="body other-approaches">{@render runs(c.otherApproaches)}{#each c.hidden as s (s.id)}{' '}{@render runs(s.runs)}{/each}</p>{/if}
		<!-- The leap's own fact and question, where it arrives on this note. -->
		{#if extra}<p class="body event-extra">{@render runs(extra)}</p>{/if}
		{#if placeholder}<p class="placeholder-note">{@render prose(placeholder)}</p>{/if}
		{#if teacher}<p class="teacher">{teacher}</p>{/if}
	</div>
{/snippet}

<div class="block block-{block.kind}" class:narrow={width < 520} style="width: {width}px;">
	{#if block.kind === 'frame'}
		<p class="frame">{block.text}</p>
	{:else if block.kind === 'silence'}
		{@render heading(block.heading)}
		{#each block.lines as line, j (j)}<p class="prose">{@render rich(line)}</p>{/each}
		{#if block.withheld}<ul class="withheld">{#each block.withheld as w, j (j)}<li>{@render rich(w)}</li>{/each}</ul>{/if}
		{#if block.action}<p><button type="button" class="voice-door" onclick={block.action.run}>{block.action.label}</button></p>{/if}
	{:else if block.kind === 'conclusion'}
		{@render heading(block.heading)}
		{#if block.offer}
			<p class="verdict">{T('insights.offer.before')}{' '}<button type="button" class="offer-link" onclick={() => onaddrange?.()}>{T('insights.offer.link')}</button>{T('insights.offer.after')}{' '}<button type="button" class="offer-decline" onclick={() => ondecline?.()}>{T('insights.offer.decline')}</button></p>
		{/if}
		{#if block.paragraph}<p class="verdict">{@render rich(block.paragraph)}</p>{/if}{#if block.load}<p class="verdict">{@render rich(block.load)}</p>{/if}
		{#if block.forward}
			{#each block.forward.lines as l (l.text)}{@render keyLine(l)}{/each}
			{#if block.forward.note}<p class="verdict">{@render rich(block.forward.note)}</p>{/if}
			{#if block.forward.teacher}<p class="teacher">{block.forward.teacher}</p>{/if}
		{/if}
		{#if block.reasons.length}
			<div class="reasons">
				{#each block.reasons as r (r.label)}
					<p class="reason-label">{r.label}</p>
					<div class="reason-lines">{#each r.lines as line, j (j)}<p>{@render rich(line)}</p>{/each}</div>
				{/each}
			</div>
		{/if}
	{:else if block.kind === 'comment'}
		{@render heading(block.heading)}
		{@render comment(block.tag, block.comment, block.teacher, block.placeholder, block.extra, block.dashed)}
	{:else if block.kind === 'event'}
		<!-- An acoustic-event note, drawn as a comment's body is (the same type and rule), with no tag: it names its own bars. -->
		{@render heading(block.heading)}
		<div class="comment event" class:on-placeholder={!!block.dashed} data-placeholder={block.dashed ? 'true' : undefined}>
			{#each block.paragraphs as para, j (j)}<p class="body">{@render runs(para)}{#if song !== undefined && j === block.paragraphs.length - 1}{' '}<ReportLink subject={{ kind: 'claim', song, place: '', claim: said(...block.paragraphs) }} {language} />{/if}</p>{/each}
			{#if block.placeholder}<p class="placeholder-note">{@render prose(block.placeholder)}</p>{/if}
		</div>
		{#if block.close}<div class="comment event-close"><p class="body">{@render runs(block.close)}</p></div>{/if}
	{:else if block.kind === 'keyreveal'}
		<details class="reveal" {open} ontoggle={(e) => ontoggle?.(e.currentTarget.open)}>
			<summary>{block.label}</summary>
			{#each block.lines as l (l.text)}{@render keyLine(l)}{/each}
		</details>
	{:else if block.kind === 'more'}
		<details class="more" {open} ontoggle={(e) => ontoggle?.(e.currentTarget.open)}>
			<summary>{block.label}</summary>
			{#each block.comments as m (m.comment.comment.eventId)}{@render comment(m.tag, m.comment, m.teacher, m.placeholder, m.extra, m.dashed)}{/each}
		</details>
	{:else if block.kind === 'note'}
		{@render heading(block.heading)}
		<p class="remainder">{block.text}</p>
	{:else if block.kind === 'ask'}
		{@render heading(block.heading)}
		<p class="prose ask">{#each linkParts(block.text, language, links?.passaggi ? ['voice'] : []) as p, j (j)}{#if p.kind === 'link'}<button type="button" class="offer-link" data-link={p.to} onclick={() => links?.passaggi?.()}>{p.text}</button>{:else}{@render rich(p.text)}{/if}{/each}</p>
	{:else if block.kind === 'cycles'}
		{@render heading(block.heading)}
		<p class="prose">{block.sentence}</p>
		{#if block.bar}
			<div class="stack" role="img" aria-label={block.legend.join('; ')}>
				<span class="under" style="width: {block.bar.under * 100}%;"></span><span class="within" style="width: {block.bar.within * 100}%;"></span><span class="above" style="width: {block.bar.above * 100}%;"></span>
			</div>
			<ul class="legend">
				<li><span class="swatch under"></span><span>{@render prose(block.legend[0])}</span></li>
				<li><span class="swatch within"></span><span>{@render prose(block.legend[1])}</span></li>
				<li><span class="swatch above"></span><span>{@render prose(block.legend[2])}</span></li>
			</ul>
		{/if}
	{:else if block.kind === 'pitches'}
		{@render heading(block.heading)}
		<p class="caption">{block.caption}</p>
		<PitchSeconds figure={block.figure} typedTessitura={block.typedTessitura} {language} {width} />
	{:else if block.kind === 'vowels'}
		{@render heading(block.heading)}
		<p class="caption">{block.caption}</p>
		<p class="sub-caption">{block.sub}</p>
		{#if block.ring !== null && block.turns.pastShare !== null}
			<div class="ring">
				<svg width="80" height="80" viewBox="0 0 80 80" role="img" aria-label={block.ring}>
					<circle cx="40" cy="40" r="32" class="ring-before"></circle>
					<circle cx="40" cy="40" r="32" class="ring-past" class:dashed={!!block.ringPlaceholder} data-placeholder={block.ringPlaceholder ? 'true' : undefined} stroke-dasharray={arcDash(block.turns.pastShare, !!block.ringPlaceholder)} transform="rotate(-90 40 40)"></circle>
					<text x="40" y="45" text-anchor="middle">{Math.round(block.turns.pastShare * 100)}%</text>
				</svg>
				<div>
					<p class="prose">{block.ring}</p>
					<ul class="legend">
						<li><span class="swatch before"></span><span>{T('insights.r2.vowels.before')}</span></li>
						<li><span class="swatch past"></span><span>{T('insights.r2.vowels.past')}</span></li>
					</ul>
				</div>
			</div>
		{/if}
		<div class="vowel-rows" style="grid-template-columns: 30px {TRACK}px 1fr;">
			{#each block.rows as row (row.vowel)}
				<span class="vowel ipa">[{row.vowel}]</span>
				<span class="track" class:dashed={!!row.placeholder} data-placeholder={row.placeholder ? 'true' : undefined}><span class="before" style="width: {row.before * TRACK}px;"></span><span class="past" style="width: {row.past * TRACK}px;"></span></span>
				<span class="vowel-text">{row.text}{#if row.turn}{' · '}<b>{@render prose(row.turn)}</b>{/if}</span>
			{/each}
		</div>
		{#if block.placeholder}<p class="placeholder-note">{@render prose(block.placeholder)}</p>{/if}
	{:else if block.kind === 'notes'}
		<!-- QUEUE row 79: the notes as endnotes; the footnote's marker in the text keeps its number. QUEUE row 50:
		     Pacheco 2013 is verified (the desk, 2026-10-08, p. 559), so no marker follows it. -->
		{@render heading(block.heading)}
		{#if block.footnote}<p class="source-line"><sup>1</sup>&#8201;{@html block.footnote}</p>{/if}
		<p class="source-line">{block.method}</p>
		{#if links?.shares || (methodGeneric && links?.record)}
			<p class="source-line notes-links">
				{#if links.shares}<button type="button" class="offer-link" onclick={() => links.shares?.()}>{T('calib.pane.door.insights')}</button>{/if}
				{#if methodGeneric && links.record && links.recordKey}<button type="button" class="offer-link" onclick={() => links.record?.()}>{T(links.recordKey)}</button>{/if}
			</p>
		{/if}
	{:else if block.kind === 'prose'}
		{@render heading(block.heading)}
		<p class:prose={!block.small} class:source-line={block.small}>{@render rich(block.text)}{#if block.link}{' '}<button type="button" class="tempo-link" tabindex={ontempo ? 0 : -1} onclick={() => ontempo?.()}>{block.link}</button>{/if}</p>
	{:else if block.kind === 'octave'}
		<OctaveLine {language} shift={block.shift} applied={block.applied} basis={block.basis} part={block.part} ontoggle={onoctave} interactive={!!onoctave} />
	{:else if block.kind === 'endnote'}
		{@render heading(block.heading)}
		{#if block.teacher}<p class="teacher-c">{block.teacher}</p>{/if}
		{#if block.sharedTopic}<p class="shared-topic">{block.sharedTopic}</p>{/if}
		<p class="reference">{@render runs(block.reference)}</p>
		{#each block.topics as topic, j (j)}<p class="reading-topic">{@render runs(topic)}</p>{/each}
	{/if}
</div>

<style>
	.block {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.block p {
		margin: 0;
	}

	.section-head {
		font-size: var(--text-3);
		line-height: 1.5;
		color: var(--rose-ink);
		margin-bottom: var(--space-2) !important;
	}

	.frame {
		font-family: var(--font-serif);
		font-size: var(--text-2);
		line-height: 1.5;
		font-style: italic;
		color: var(--ink-secondary);
	}

	.verdict,
	.prose,
	.body {
		font-family: var(--font-serif);
		font-size: var(--text-3);
		line-height: 1.45;
		color: var(--ink-primary);
	}
	.forward {
		margin-top: var(--space-4) !important;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 700;
		letter-spacing: 0.02em;
		color: var(--rose-ink);
	}

	.teacher {
		margin-top: var(--space-4) !important;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.02em;
		color: var(--rose-ink);
	}

	.teacher-c {
		font-family: var(--font-serif);
		font-size: var(--text-2);
		line-height: 1.45;
		font-style: italic;
		color: var(--ink-secondary);
		margin-bottom: var(--space-4) !important;
	}

	.reasons {
		display: grid;
		grid-template-columns: 150px 1fr;
		column-gap: var(--space-16);
		margin-top: var(--space-12);
	}

	/* On a narrow page each reason's label stands over its lines. */
	.narrow .reasons {
		grid-template-columns: 1fr;
	}

	.narrow .reason-lines {
		border-top: none;
		padding-top: 0;
	}

	.reason-label {
		padding: var(--space-8) 0 var(--space-8);
		border-top: 1px solid color-mix(in srgb, var(--rose) 50%, transparent);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		line-height: calc(var(--text-3) * 1.45); /* the lines beside it, so the two share a baseline */
		color: var(--rose-ink);
	}

	.reason-lines {
		padding: var(--space-8) 0;
		border-top: 1px solid color-mix(in srgb, var(--rose) 50%, transparent);
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		font-family: var(--font-serif);
		font-size: var(--text-3);
		line-height: 1.45;
		color: var(--ink-primary);
	}

	.tag {
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.06em;
		color: var(--ink-tertiary);
	}

	.comment {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.remainder,
	.source-line {
		font-family: var(--font-serif);
		font-size: var(--text-1);
		line-height: 1.4;
		color: var(--ink-secondary);
	}

	.source-line sup {
		font-size: 0.62em; /* type: a superscript sits by its text */
		line-height: 0;
	}

	.caption {
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		color: var(--ink-tertiary);
	}

	.sub-caption {
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 500;
		letter-spacing: 0.02em;
		color: var(--ink-tertiary);
	}

	.ipa {
		font-family: var(--font-sans);
	}

	.acc {
		font-family: var(--font-sans);
	}

	/* A metronome note in the notation face (row 48), the page's own Finale Maestro. */
	.mus {
		font-family: var(--font-notation);
		font-style: normal;
		font-size: 1.15em; /* type: a music glyph sits by the text it is in */
		line-height: 1;
		vertical-align: -0.1em;
	}

	/* "Change the tempo" (row 48): a quiet tap after the sentence, screen only. */
	.tempo-link {
		appearance: none;
		margin: 0;
		padding: var(--space-2) var(--space-2);
		border: 0;
		background: none;
		font: inherit;
		color: var(--lavender-ink);
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	.tempo-link:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
		border-radius: 6px;
	}

	sub {
		font-size: 0.7em; /* type: a subscript sits by its symbol */
	}

	/* ── The cycle dose bar: under, within, above, low to high (Dann 03:42) ── */
	.stack {
		display: flex;
		gap: 1px; /* space: a hairline between two parts of one bar */
		height: 10px;
		width: 100%;
		margin-top: var(--space-8);
	}

	.under {
		background: var(--rose-wash);
		box-shadow: inset 0 0 0 1px var(--rose);
	}

	.within {
		background: var(--rose);
	}

	.above,
	.past {
		background: var(--rose-ink);
	}

	.before {
		background: var(--rose-head);
	}

	/* QUEUE row 69: a row whose turn rests on a placeholder fR1 is drawn dashed, as an outline. */
	.track.dashed .before,
	.track.dashed .past {
		box-sizing: border-box;
		background: transparent;
	}

	.track.dashed .before {
		border: 1px dashed var(--rose);
	}

	.track.dashed .past {
		border: 1px dashed var(--rose-ink);
	}

	.comment.on-placeholder {
		border-left: 1.5px dashed var(--rose-ink);
		padding-left: 9px; /* space: with the 1 px marker, 10 px */
		/* The marker hangs in the squircle's padding (measured: the 1.5px border draws as 1px, so 1 + 9 = 10 px) so the comment's text starts where every other block's does, at 123. */
		margin-left: -10px; /* space: hangs the marker in the squircle's padding */
	}

	.placeholder-note {
		font-family: var(--font-serif);
		font-size: var(--text-2);
		line-height: 1.4;
		color: var(--rose-ink);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4) var(--space-16);
		margin: var(--space-8) 0 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		color: var(--ink-secondary);
	}

	.legend li {
		display: flex;
		align-items: center;
		gap: var(--space-8);
	}

	.swatch {
		display: inline-block;
		width: 12px;
		height: 10px;
		flex: none;
	}

	/* ── Time per vowel: the ring, then one two-shade bar per vowel ── */
	.ring {
		display: flex;
		align-items: center;
		gap: var(--space-16);
		margin: var(--space-4) 0;
	}

	.ring svg {
		flex: none;
	}

	.ring-before,
	.ring-past {
		fill: none;
		stroke-width: 12;
	}

	.ring-before {
		stroke: var(--rose-head);
	}

	.ring-past {
		stroke: var(--rose-ink);
	}

	.ring text {
		font-family: var(--font-sans);
		font-size: var(--text-3);
		font-weight: 700;
		fill: var(--ink-primary);
	}

	.vowel-rows {
		display: grid;
		grid-template-columns: 30px 300px 1fr;
		column-gap: var(--space-12);
		row-gap: var(--space-4);
		align-items: center;
		font-family: var(--font-sans);
	}

	.vowel {
		font-size: var(--text-2);
		text-align: right;
	}

	.track {
		display: flex;
		height: 10px;
	}

	.vowel-text {
		font-size: var(--text-1);
		color: var(--ink-secondary);
	}

	.vowel-text b {
		font-weight: 600;
		color: var(--rose-ink);
	}

	/* Further reading: a work's full reference on its own line, then one indented line per topic it is cited for. */
	.reference,
	.shared-topic,
	.reading-topic {
		font-family: var(--font-serif);
		font-size: var(--text-1);
		line-height: 1.4;
		color: var(--ink-secondary);
	}

	.reading-topic {
		padding-left: var(--space-16);
	}

	.withheld {
		margin: var(--space-4) 0 0;
		padding-left: var(--space-16);
		font-family: var(--font-serif);
		font-size: var(--text-3);
	}

	/* ── Controls: never printed ── */
	.try-key,
	.offer-link,
	.offer-decline {
		font: inherit;
		cursor: pointer;
	}

	.try-key {
		margin-left: var(--space-8);
		padding: var(--space-2) var(--space-12);
		border: 1px solid var(--ink-primary);
		border-radius: 999px;
		background: transparent;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 500;
		color: var(--ink-primary);
	}

	.notes-links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4) var(--space-16);
	}
	.ask .offer-link,
	.notes-links .offer-link {
		font: inherit;
		cursor: pointer;
	}
	/* "bar 11", the pointer's link. No padding or border, so the measured lines and the pages are the same. */
	.jump-link,
	.learn-link {
		color: var(--rose-ink);
		text-decoration: underline;
		cursor: pointer;
	}
	.jump-link:focus-visible,
	.learn-link:focus-visible {
		outline: 2px solid var(--rose-ink);
		outline-offset: 2px;
		border-radius: 6px;
	}
	/* The entry it lands on: lit once it arrives, then gone (`FLASH_MS`); a static tint under reduced motion. Layout-neutral: a
	   background only, no spread, which a cut entry's part would clip. Set from script, so the selector is global. */
	:global(.insights-container .comment[data-jump-flash]) {
		background: color-mix(in srgb, var(--rose) 24%, transparent);
		border-radius: 6px;
		animation: jump-fade 1.6s ease-in forwards;
	}
	:global(.insights-container .comment:focus) {
		outline: none;
	}
	:global(.insights-container .comment:focus-visible) {
		outline: 2px solid var(--rose-ink);
		outline-offset: 3px;
		border-radius: 6px;
	}
	@keyframes jump-fade {
		0%,
		55% {
			background-color: color-mix(in srgb, var(--rose) 24%, transparent);
		}
		100% {
			background-color: transparent;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.insights-container .comment[data-jump-flash]) {
			animation: none;
		}
	}

	.offer-link {
		border: none;
		padding: 0;
		background: none;
		color: var(--rose-ink);
		text-decoration: underline;
	}

	/* The empty page's way to VOICE. It opens the VOICE band (`links.voice`), never the takeover, and does not print. */
	.voice-door {
		font: 600 0.85rem var(--font-sans);
		color: var(--ink-primary);
		background: var(--rose);
		border: none;
		border-radius: 999px;
		padding: var(--space-8) var(--space-16);
		cursor: pointer;
		position: relative;
	}
	/* A 44 px hit area on screen, whatever the page's fit scale (`PageFit` sets `--fit-scale` on a phone). */
	.voice-door::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: max(100%, calc(44px / var(--fit-scale, 1)));
		height: max(100%, calc(44px / var(--fit-scale, 1)));
		transform: translate(-50%, -50%);
	}
	.offer-decline {
		border: none;
		padding: 0;
		background: none;
		color: var(--ink-secondary);
	}

	.more summary {
		cursor: pointer;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		color: var(--rose-ink);
	}

	/* N.182: the keys beyond the range. The summary takes the quiet ink; each key is told apart by its words, never by shade (review A6). */
	.reveal summary {
		cursor: pointer;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		color: var(--ink-secondary);
	}

	@media print {
		.try-key,
		.voice-door,
		.notes-links,
		.offer-decline,
		.tempo-link,
		.more,
		.reveal {
			display: none;
		}

		.offer-link,
		.jump-link,
		.learn-link {
			text-decoration: none;
			color: inherit;
		}

		:global(.insights-container .comment[data-jump-flash]),
		:global(.insights-container .comment:focus-visible) {
			background: none;
			animation: none;
			outline: none;
		}
	}
</style>
