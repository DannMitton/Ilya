<!--
	"How Ilya works": the schematic in the GUIDE's How Ilya Works chapter, after "What does Ilya do?".
	The SVG is inlined so it can use the app's own fonts. Its <style> is scoped to .hiw and its ids carry
	the hiw- prefix, so nothing leaks into the page. Regenerate both SVGs with tools/guide-schematic/gen.py.
	English approved and French ratified by Dann on 2026-12-09 (14:59 Toronto), labels and legend alike.
-->
<script lang="ts">
	import { sayIpa } from '$lib/spoken-ipa.js';
	import type { Language } from '$lib/i18n';
	import en from './schematic/how-ilya-works.en.svg?raw';
	import fr from './schematic/how-ilya-works.fr.svg?raw';
	import enPhone from './schematic/how-ilya-works.en.phone.svg?raw';
	import frPhone from './schematic/how-ilya-works.fr.phone.svg?raw';

	let { language }: { language: Language } = $props();

	const SG = 'var(--sage-jewel)', LV = 'var(--lavender-jewel)', RS = 'var(--rose-jewel)';
	const LEGEND = {
		en: {
			text: 'Text',
			music: 'Music',
			voice: 'Voice',
			outline: '<strong>Outline:</strong> a supporting part',
			dashed: '<strong>Dashed line:</strong> a reader. OCR (optical character recognition) reads words, and OMR (optical music recognition) reads notes. Each can misread, so you must check its work and apply corrections.'
		},
		fr: {
			text: 'Texte',
			music: 'Musique',
			voice: 'Voix',
			outline: '<strong>Contour :</strong> un élément d’appui',
			dashed: '<strong>Pointillé :</strong> un lecteur. La ROC (reconnaissance optique de caractères) lit les mots, et la ROM (reconnaissance optique de la musique) lit les notes. Chacun peut se tromper, alors vous devez vérifier son travail et apporter les corrections.'
		}
	} as const;
	const L = $derived(LEGEND[language === 'fr' ? 'fr' : 'en']);

	/** The drawing's letter «Я» is Russian, whatever the page's language, and its IPA is said in words (`$lib/spoken-ipa.js`). */
	const inRussian = (svg: string) =>
		svg.replace(/<text(?=[^>]*>Я<)/g, '<text lang="ru"').replace(/<text(?=[^>]*>(\[[^\]<]+\])<)/g, (tag, ipa: string) => {
			const words = sayIpa(ipa, language);
			return words ? `${tag} role="img" aria-label="${words}"` : tag;
		});

	// A small squircle (superellipse, n = 5), the drawing's own tile shape.
	function sq(s: number): string {
		const h = s / 2, n = 5, pts: string[] = [];
		for (let i = 0; i < 48; i++) {
			const a = (2 * Math.PI * i) / 48, c = Math.cos(a), si = Math.sin(a);
			pts.push(`${(14 + h * Math.abs(c) ** (2 / n) * Math.sign(c)).toFixed(1)},${(14 + h * Math.abs(si) ** (2 / n) * Math.sign(si)).toFixed(1)}`);
		}
		return 'M' + pts.join(' L') + 'Z';
	}
	const full = sq(24), thin = sq(21);
</script>

<figure class="hiw-figure">
	<div class="hiw-wide">{@html inRussian(language === 'fr' ? fr : en)}</div>
	<div class="hiw-narrow">{@html inRussian(language === 'fr' ? frPhone : enPhone)}</div>
</figure>

<div class="hiw-key">
	<ul>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={SG} /></svg><span>{L.text}</span></li>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={LV} /></svg><span>{L.music}</span></li>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={RS} /></svg><span>{L.voice}</span></li>
	</ul>
	<ul>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={thin} fill="var(--sage-wash)" stroke="var(--sage)" stroke-width="2.2" /></svg><span>{@html L.outline}</span></li>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={thin} fill="var(--lavender-wash)" stroke="var(--lavender)" stroke-width="2.2" stroke-dasharray="4 3" /></svg><span>{@html L.dashed}</span></li>
	</ul>
</div>

<style>
	.hiw-figure {
		margin: 1.5rem 0 1rem;
	}
	/* A phone gets its own, narrower drawing of the same parts. */
	.hiw-narrow {
		display: none;
	}
	@media (max-width: 40rem) {
		.hiw-wide {
			display: none;
		}
		.hiw-narrow {
			display: block;
		}
	}
	.hiw-figure :global(svg.hiw) {
		display: block;
		width: 100%;
		height: auto;
	}
	/* Two columns: colours, then outlines. Fills need no key (Dann, 2026-12-11). */
	.hiw-key {
		display: grid;
		grid-template-columns: max-content minmax(12rem, 1fr);
		column-gap: 1.75rem;
		align-items: start;
		/* lines up with the drawing's beige panel, which sits 20/960 in from each side */
		margin: 0 2.0833% 2rem;
		font-size: var(--text-2);
		line-height: 1.4;
	}
	.hiw-key ul {
		list-style: none;
		padding: 0;
		margin: 0 0 1rem;
		display: grid;
		grid-template-columns: 1fr;
		gap: 0.5rem;
	}
	@media (max-width: 40rem) {
		.hiw-key {
			grid-template-columns: 1fr;
			/* the phone drawing's panel sits 12/520 in */
			margin: 0 2.3077% 2rem;
		}
	}
	/* Swatches sit level with each entry's first line, so a long entry reads top-justified. */
	.hiw-key li {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		margin: 0;
	}
	.hiw-key svg {
		width: 1.6rem;
		height: 1.5rem;
		flex: none;
	}
</style>
