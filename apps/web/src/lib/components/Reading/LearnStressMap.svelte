<script lang="ts">
	/*
	 * LEARN Section 4: the five places a syllable can hold relative to the stress (lane 168, 2026-12-18).
	 * After Grayson 2012, p. 66 ("Quick View Chart"), which aligns an English and a Russian word of six syllables
	 * stressed on the fourth. The place names come from the same i18n keys as the word card's syllable headers
	 * (`ribbon.*`), so LEARN and the card can never disagree. The Russian IPA is the engine's own reading of
	 * неодинаковый (learn-stress-map.test.ts holds it to the engine), which agrees with Grayson 2012, p. 97: ⟨о⟩ keeps
	 * [ɑ] only just before the stress or at the start of a word, so the ⟨о⟩ of ко after the stress reads [ʌ].
	 * French stresses its last sounded syllable, so no French word can share the Russian columns: in French the
	 * figure adds a strip of its own under the Russian one, with French's own two places (Fable review, 2026-12-18).
	 * Style: reading-screens.css (`.stress-map`). Real tables, so a screen reader reads each syllable under its place.
	 */
	import { t, type Language } from '$lib/i18n';
	import { sayIpa } from '$lib/spoken-ipa.js';

	let { language }: { language: Language } = $props();

	const fr = $derived(language === 'fr');
	/* Column groups: remote pre-stress spans two syllables. `tone` sets the ochre step: further from the stress, paler. */
	const places = [
		{ key: 'ribbon.remotePre', span: 2, tone: 'far' },
		{ key: 'ribbon.immediatePre', span: 1, tone: 'near' },
		{ key: 'ribbon.stressed', span: 1, tone: 'stress' },
		{ key: 'ribbon.immediatePost', span: 1, tone: 'near' },
		{ key: 'ribbon.remotePost', span: 1, tone: 'far' },
	];
	/* Soft hyphens at the morpheme, so a narrow phone column breaks post-/tonique, never postto-/nique. */
	const shy = (s: string): string => s.replace(/(pré|post)(tonique)/, '$1\u00AD$2').replace(/immé(diate)/, 'immé\u00AD$1');
	const tones = ['far', 'far', 'near', 'stress', 'near', 'far'];
	const russian = ['не', 'о', 'ди', 'на', 'ко', 'вый'];
	const ipa = ['ɲɪ', 'ʌ', 'dʲi', 'ˈnɑ', 'kʌ', 'vɨj'];
	const english = ['the', 'a', 'tri', 'cal', 'i', 'ty'];
	const french = ['thé', 'â', 'tra', 'li', 'sa', 'tion'];
	const stressedWord = $derived(t('ribbon.stressed', language));
</script>

<figure class="stress-map" aria-labelledby="stress-map-caption">
	<table class:ru-only={fr}>
		<colgroup><col class="row-head" /></colgroup>
		{#each places as p}<colgroup span={p.span}></colgroup>{/each}
		<thead>
			<tr>
				<td class="corner"></td>
				{#each places as p}
					{@const [first, ...rest] = shy(t(p.key, language)).split(' ')}
					<th scope="colgroup" colspan={p.span} class="tone-{p.tone}">{first}{#if rest.length}{' '}<span class="place-rest">{rest.join(' ')}</span>{/if}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			<tr class="row-ru">
				<th scope="row">{fr ? 'Russe' : 'Russian'}</th>
				{#each russian as s, i}
					<td class="tone-{tones[i]}"><span class="syl" lang="ru">{#if i === 3}<strong>{s}</strong>{:else}{s}{/if}</span><code class="syl-ipa" data-said={sayIpa(ipa[i], language)}><span aria-hidden="true">{ipa[i]}</span></code>{#if i === 3}<span class="visually-hidden"> ({stressedWord})</span>{/if}</td>
				{/each}
			</tr>
			{#if !fr}
				<tr class="row-other">
					<th scope="row">English</th>
					{#each english as s, i}
						<td class="tone-{tones[i]}" lang="en">{#if i === 3}<strong>{s}</strong><span class="visually-hidden"> (stressed)</span>{:else}{s}{/if}</td>
					{/each}
				</tr>
			{/if}
		</tbody>
	</table>
	{#if fr}
		<table class="strip-fr" lang="fr">
			<colgroup><col class="row-head" /></colgroup>
			<colgroup span="5"></colgroup>
			<colgroup span="1"></colgroup>
			<thead>
				<tr>
					<td class="corner"></td>
					<th scope="colgroup" colspan="5" class="tone-far">pré&#173;tonique</th>
					<th scope="colgroup" class="tone-stress">tonique</th>
				</tr>
			</thead>
			<tbody>
				<tr class="row-other">
					<th scope="row">Français</th>
					{#each french as s, i}
						<td class="tone-{i === 5 ? 'stress' : 'far'}">{#if i === 5}<strong>{s}</strong><span class="visually-hidden"> (tonique)</span>{:else}{s}{/if}</td>
					{/each}
				</tr>
			</tbody>
		</table>
		<figcaption id="stress-map-caption"><span lang="ru">неодинаковый</span> <code>/ɲɪ ʌ dʲi ˈnɑ kʌ vɨj/</code> (inégal) porte l’accent sur la quatrième de ses six syllabes&#160;: deux syllabes le suivent. En français, l’accent tombe sur la dernière syllabe prononcée, comme dans <em>théâtralisation</em>&#160;: aucune syllabe ne le suit. D’après Grayson 2012, p. 66.</figcaption>
	{:else}
		<figcaption id="stress-map-caption"><span lang="ru">неодинаковый</span> <code>/ɲɪ ʌ dʲi ˈnɑ kʌ vɨj/</code> (unequal) and <em>theatricality</em> both carry the stress on the fourth of six syllables. After Grayson 2012, p. 66.</figcaption>
	{/if}
</figure>
