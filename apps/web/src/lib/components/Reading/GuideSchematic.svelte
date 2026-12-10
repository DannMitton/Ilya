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
			text: 'Text',
			music: 'Music',
			voice: 'Voice',
			solid: '<strong>Solid:</strong> what you bring',
			raised: '<strong>Raised:</strong> the screens <em>Ilya</em> makes for you',
			pale: '<strong>Pale:</strong> what <em>Ilya</em> works out',
			outline: '<strong>Outline:</strong> a supporting part',
			dashed: '<strong>Dashed line:</strong> a reader. OCR (optical character recognition) reads words, and OMR (optical music recognition) reads notes. Each can misread, so you check its work.',
			arrow: '<strong>Arrow:</strong> goes into',
			line: '<strong>Line:</strong> attached to',
			download: '<strong>Dashed arrow:</strong> a download'
		},
		fr: {
			text: 'Texte',
			music: 'Musique',
			voice: 'Voix',
			solid: '<strong>Plein :</strong> ce que vous apportez',
			raised: '<strong>En relief :</strong> les écrans qu’<em>Ilya</em> produit pour vous',
			pale: '<strong>Pâle :</strong> ce qu’<em>Ilya</em> détermine',
			outline: '<strong>Contour :</strong> un élément d’appui',
			dashed: '<strong>Pointillé :</strong> un lecteur. La ROC (reconnaissance optique de caractères) lit les mots, et la ROM (reconnaissance optique de la musique) lit les notes. Chacun peut se tromper, alors vous vérifiez son travail.',
			arrow: '<strong>Flèche :</strong> va vers',
			line: '<strong>Trait :</strong> rattaché à',
			download: '<strong>Flèche pointillée :</strong> un téléchargement'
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
</figure>

<div class="hiw-key">
	<div class="hiw-col">
		<ul class="colours">
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={SG} /></svg><span>{L.text}</span></li>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={LV} /></svg><span>{L.music}</span></li>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={RS} /></svg><span>{L.voice}</span></li>
		</ul>
		<ul>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill={SG} /></svg><span>{@html L.solid}</span></li>
			<li><svg viewBox="0 0 28 28" aria-hidden="true" style="overflow:visible"><path d={full} transform="translate(0 3)" fill="#3A2F25" opacity=".3" /><path d={full} fill={LV} /></svg><span>{@html L.raised}</span></li>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={full} fill="#DBC8CC" /></svg><span>{@html L.pale}</span></li>
		</ul>
	</div>
	<div class="hiw-col">
		<ul>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={thin} fill="#ECF0EA" stroke={SG} stroke-width="2.2" /></svg><span>{@html L.outline}</span></li>
			<li><svg viewBox="0 0 28 28" aria-hidden="true"><path d={thin} fill="#F1EDF5" stroke={LV} stroke-width="2.2" stroke-dasharray="4 3" /></svg><span>{@html L.dashed}</span></li>
		</ul>
		<ul>
			<li><svg class="wide-mark" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 14 H31" stroke={INK3} stroke-width="2" /><path d="M29 9 L37 14 L29 19 Z" fill={INK3} /></svg><span>{@html L.arrow}</span></li>
			<li><svg class="wide-mark" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 14 H37" stroke={INK3} stroke-width="2" /></svg><span>{@html L.line}</span></li>
			<li><svg class="wide-mark" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 14 H31" stroke={INK3} stroke-width="2" stroke-dasharray="4 4" /><path d="M29 9 L37 14 L29 19 Z" fill={INK3} /></svg><span>{@html L.download}</span></li>
		</ul>
	</div>
</div>

<style>
	.hiw-figure {
		margin: 1.5rem 0 1rem;
	}
	.hiw-figure :global(svg.hiw) {
		display: block;
		width: 100%;
		height: auto;
	}
	.hiw-key {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		column-gap: 2rem;
		margin: 0 0 2rem;
		font-size: 0.85rem;
		line-height: 1.4;
	}
	.hiw-key ul {
		list-style: none;
		padding: 0;
		margin: 0 0 0.9rem;
		display: grid;
		grid-template-columns: 1fr;
		gap: 0.45rem;
	}
	.hiw-key ul.colours {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem 1.25rem;
	}
	.hiw-key li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
	}
	.hiw-key svg {
		width: 2.2rem;
		height: 1.5rem;
		flex: none;
	}
	.hiw-key ul.colours svg {
		width: 1.5rem;
	}
</style>
