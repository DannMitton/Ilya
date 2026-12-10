<!--
	"How Ilya works": the schematic in the GUIDE's How Ilya Works chapter, after "What does Ilya do?".
	The SVG is inlined so it can use the app's own fonts. Its <style> is scoped to .hiw and its ids carry
	the hiw- prefix, so nothing leaks into the page. Regenerate both SVGs with tools/guide-schematic/gen.py.
	English approved and French ratified by Dann on 2026-12-09 (14:59 Toronto), labels and legend alike.
-->
<script lang="ts">
	import type { Language } from '$lib/i18n';
	import en from './schematic/how-ilya-works.en.svg?raw';
	import fr from './schematic/how-ilya-works.fr.svg?raw';

	let { language }: { language: Language } = $props();

	const SG = '#45693C', LV = '#6C4D8C', RS = '#7C4E59', INK3 = '#6A655F';
	const LEGEND = {
		en: {
			colours: '<strong>Sage</strong> for words, <strong>lavender</strong> for music, <strong>rose</strong> for your voice',
			solid: '<strong>Solid:</strong> what you bring',
			raised: '<strong>Raised:</strong> the screens <em>Ilya</em> makes for you',
			pale: '<strong>Pale:</strong> what <em>Ilya</em> works out',
			outlined: '<strong>Outlined:</strong> a supporting part',
			dashed: '<strong>Dashed:</strong> a reader. OCR (optical character recognition) reads words, and OMR (optical music recognition) reads notes. Each can misread, so you check its work.',
			arrow: '<strong>Arrow:</strong> goes into',
			line: '<strong>Line:</strong> attached to',
			download: '<strong>Dashed arrow:</strong> a download',
			caption: 'Read from top to bottom.'
		},
		fr: {
			colours: '<strong>Sauge</strong> pour les mots, <strong>lavande</strong> pour la musique, <strong>rose</strong> pour votre voix',
			solid: '<strong>Plein :</strong> ce que vous apportez',
			raised: '<strong>En relief :</strong> les écrans qu’<em>Ilya</em> produit pour vous',
			pale: '<strong>Pâle :</strong> ce qu’<em>Ilya</em> détermine',
			outlined: '<strong>Contour :</strong> un élément d’appui',
			dashed: '<strong>Pointillé :</strong> un lecteur. La ROC (reconnaissance optique de caractères) lit les mots, et la ROM (reconnaissance optique de la musique) lit les notes. Chacun peut se tromper, alors vous vérifiez son travail.',
			arrow: '<strong>Flèche :</strong> va vers',
			line: '<strong>Trait :</strong> rattaché à',
			download: '<strong>Flèche pointillée :</strong> un téléchargement',
			caption: 'Lisez de haut en bas.'
		}
	} as const;
	const L = $derived(LEGEND[language === 'fr' ? 'fr' : 'en']);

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
	{@html language === 'fr' ? fr : en}
	<figcaption>{L.caption}</figcaption>
</figure>

<ul class="hiw-key">
	<li class="wide">
		<svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={SG} /></svg>
		<svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={LV} /></svg>
		<svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={RS} /></svg>
		<span>{@html L.colours}</span>
	</li>
	<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={SG} /></svg><span>{@html L.solid}</span></li>
	<li><svg viewBox="0 0 28 28" aria-hidden="true" style="overflow:visible"><path d={full} transform="translate(0 3)" fill="#3A2F25" opacity=".3" /><path d={full} fill={LV} /></svg><span>{@html L.raised}</span></li>
	<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill="#C4D3C1" /></svg><span>{@html L.pale}</span></li>
	<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={thin} fill="#ECF0EA" stroke={SG} stroke-width="2.2" /></svg><span>{@html L.outlined}</span></li>
	<li class="wide"><svg viewBox="0 0 28 28" aria-hidden="true"><path d={thin} fill="#F1EDF5" stroke={LV} stroke-width="2.2" stroke-dasharray="4 3" /></svg><span>{@html L.dashed}</span></li>
	<li><svg class="wide-mark" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 14 H31" stroke={INK3} stroke-width="2" /><path d="M29 9 L37 14 L29 19 Z" fill={INK3} /></svg><span>{@html L.arrow}</span></li>
	<li><svg class="wide-mark" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 14 H37" stroke={INK3} stroke-width="2" /></svg><span>{@html L.line}</span></li>
	<li><svg class="wide-mark" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 14 H31" stroke={INK3} stroke-width="2" stroke-dasharray="4 4" /><path d="M29 9 L37 14 L29 19 Z" fill={INK3} /></svg><span>{@html L.download}</span></li>
</ul>

<style>
	.hiw-figure {
		margin: 1.5rem 0 1rem;
	}
	.hiw-figure :global(svg.hiw) {
		display: block;
		width: 100%;
		height: auto;
	}
	.hiw-figure figcaption {
		margin-top: 0.5rem;
		font-size: 0.85rem;
		color: var(--ink-secondary, #4a4540);
	}
	.hiw-key {
		list-style: none;
		padding: 0;
		margin: 0 0 2rem;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
		gap: 0.5rem 1.5rem;
		font-family: var(--font-sans);
		font-size: 0.85rem;
		line-height: 1.4;
	}
	.hiw-key li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
	}
	.hiw-key .wide {
		grid-column: 1 / -1;
	}
	.hiw-key svg {
		width: 2.2rem;
		height: 1.5rem;
		flex: none;
	}
</style>
