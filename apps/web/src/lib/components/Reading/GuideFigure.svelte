<script lang="ts">
	/*
	 * One GUIDE picture (lane 164, beta). Shot from the build by the harness in
	 * docs/sessions/guide-pictures-beta/ and served from static/guide/pictures/. A picture with a phone
	 * shot serves it below 768 px (the app's phone breakpoint); every picture is lazy, so a GUIDE screen
	 * opens no slower, and a tap opens the full-size picture.
	 */
	import type { Language } from '$lib/i18n';
	import FIGURES from './guide-figures.json';

	type Size = [number, number];
	type Entry = { desk: Size; phone?: Size; phoneOnly?: boolean };

	let { name, alt, language }: { name: string; alt: string; language: Language } = $props();

	const entry = $derived((FIGURES as unknown as Record<string, Entry>)[`${name}_${language}`]);
	const base = $derived(`/guide/pictures/${name}_${language}`);
	// A phone-only picture (the second half of the phone map) has no desk shot and hides above the breakpoint.
	const main = $derived(entry?.phoneOnly ? `${base}_phone.webp` : `${base}_desk.webp`);
</script>

{#if entry}
	<figure class="guide-figure" class:phone-only={entry.phoneOnly}>
		<a href={main} target="_blank" rel="noopener">
			<picture>
				{#if entry.phone && !entry.phoneOnly}
					<source media="(max-width: 767px)" srcset="{base}_phone.webp" width={entry.phone[0]} height={entry.phone[1]} />
				{/if}
				<img src={main} {alt} width={entry.desk[0]} height={entry.desk[1]} loading="lazy" decoding="async" />
			</picture>
		</a>
	</figure>
{/if}

<style>
	.guide-figure {
		margin: 0.85rem 0 0.25rem 0;
	}
	@media (min-width: 768px) {
		.guide-figure.phone-only {
			display: none;
		}
	}
	.guide-figure a {
		display: inline-block;
		max-width: 100%;
		border-radius: 12px;
		line-height: 0;
	}
	.guide-figure img {
		display: block;
		max-width: 100%;
		height: auto;
		max-height: 70vh;
		width: auto;
		border: 1px solid var(--cobalt-head, #B9CBEB);
		border-radius: 12px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
	}
	.guide-figure a:focus-visible {
		outline: 3px solid var(--cobalt-jewel, #2953A6);
		outline-offset: 3px;
	}
</style>
