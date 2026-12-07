<script lang="ts">
	/**
	 * THE SUMMARY'S NOTES (lane 107; brief `brief-code-reading-outside-its-zone_r4_2026-12-06.md`, item 4). YOUR VOWEL SPACE opens with up to three notes, in this
	 * order, one note per vowel: the far-off [ɨ]'s (`farOffIgh`, lane 67, Step 7), the unstable readings' (`outsideVowels`, lane 67), and the readings outside their
	 * own vowel's coloured oval (`outsideZoneVowels`, lane 107). Each describes; none changes, drops, or demotes a reading. The lists are derived here from the
	 * stored profile as it is; the wizard owns the profile and the three actions (`keepOutside`, `retakeFromSummary`, `useIghEstimate`), so Keep and Re-take
	 * do in the zone note exactly what they do in the unstable one.
	 */
	import type { Snippet } from 'svelte';
	import type { Language } from '$lib/i18n';
	import type { CalibratedFormant, Vowel } from './engine/types';
	import OutsideNote from './OutsideNote.svelte';
	import { farOffIgh, outsideVowels, zoneExcursions } from './outside';

	interface Props {
		profile: Partial<Record<Vowel, CalibratedFormant>>;
		/** The active voice's declared type, as the chart and the guard read it. */
		voiceType?: string;
		language: Language;
		/** The roster's order (the wizard's `ALL_VOWELS`). */
		order: readonly Vowel[];
		tag: Snippet<[Vowel]>;
		onkeep: (vowels: Vowel[]) => void;
		onretake: (vowel: Vowel, ...more: Vowel[]) => void;
		onuseestimate: () => void;
	}

	let { profile, voiceType, language, order, tag, onkeep, onretake, onuseestimate }: Props = $props();

	let farIgh = $derived(farOffIgh(profile));
	let unstable = $derived(outsideVowels(profile, order));
	let excursions = $derived(zoneExcursions(profile, order, voiceType));
	let zone = $derived(excursions.map((e) => e.vowel));

	// The console's trail (DESK ADDITION, item 6): one line per vowel newly named, with the reading, the zone's window and centre, and the normalised distance.
	let logged = new Set<Vowel>();
	$effect(() => {
		const now = new Set<Vowel>();
		for (const e of excursions) {
			now.add(e.vowel);
			if (logged.has(e.vowel)) continue;
			const { dot, zone: z } = e;
			console.info('[voice] zone excursion', JSON.stringify({ vowel: e.vowel, f1: dot.f1, f2: dot.f2 ?? null, f1Low: z.f1Low, f1High: z.f1High, f1Centre: Math.sqrt(z.f1Low * z.f1High), f2Centre: z.f2Centre, f2HalfSpanSemitones: z.f2HalfSpanSemitones, distance: Math.sqrt(e.distanceSquared), voiceType: voiceType ?? null }));
		}
		logged = now;
	});
</script>

{#if farIgh}<OutsideNote kind="igh" vowels={['ɨ']} {language} {tag} onkeep={() => onkeep(['ɨ'])} onretake={() => onretake('ɨ')} {onuseestimate} />{/if}
{#if unstable.length}<OutsideNote vowels={unstable} {language} {tag} onkeep={() => onkeep(unstable)} onretake={() => onretake(unstable[0], ...unstable.slice(1))} />{/if}
{#if zone.length}<OutsideNote kind="zone" vowels={zone} {language} {tag} onkeep={() => onkeep(zone)} onretake={() => onretake(zone[0], ...zone.slice(1))} />{/if}
