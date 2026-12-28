/**
 * TIME ABOVE THE PRIMO, AND THE LONGEST STRETCH THERE. The text is RULED by Dann in both languages, 2026-12-24 20:34 UTC (project chat), and "at or above" on 2026-12-28:
 * a song that lies mostly above the primo can suit a singer with good technique, so the page says that the range fits, then says how much of the
 * singing lies there and where the voice stays longest without a rest. It states and suggests a plan; it judges nothing.
 *
 * WHEN IT SPEAKS. More than half of the sung time at or above the primo (Dann's own figure for a baritone, walk 5, 2026-12-08; JUDGEMENT, no source
 * gives a number), for the voices whose primo *Ilya* measures (`primoApplies`, Dann 2026-10-11: tenor, baritone, bass-baritone, bass).
 * Women's songs ordinarily lie above the primo: "For females, the melody should contain pitches between the passaggi; for males, pitches below
 * the passaggio are more helpful" (Arneson and Athey-Janka 2014, p. 10). So the line says nothing for the treble voices.
 *
 * THE STRETCH: the most sung time in a row with every note at or above the primo. It ends at a rest, a bar with no note in it, a caesura (the
 * sound stops), a spoken note, or a note below the primo. A breath mark and a fermata do not end it: the text says "without a rest", and a
 * breath inside the stretch is what the singer is asked to plan. A grace note takes no time and ends nothing. It never runs from one verse into the
 * next (the rule of `key-suggest.ts`, A9), and the first of equal stretches wins. DESK DEFAULTS, Dann's to overturn.
 */
import { fractionToNumber, pitchToMidi, soundingFromNotation, type ParsedScore, type VoiceProfileSnapshot } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { shortCitation } from './comment-sources';
import type { InsightsModel } from './insights';
import { primoApplies } from './key-suggest';
import { percent, shareAtOrAbovePrimo } from './singer-page';

/** The observation speaks above this share of sung time, 0 to 1. JUDGEMENT (see the header). */
export const PRIMO_LOAD_SHARE = 0.5;
/** The row it cites, for the text and for Further reading. */
export const PRIMO_LOAD_ROW = 'SAE16-018';

export interface PrimoLoad {
	/** Share of sung time at or above the primo, 0 to 1. */
	share: number;
	/** The printed bars the longest stretch starts and ends in; equal for one bar. */
	from: string;
	to: string;
}

interface Verses {
	place: (index: number) => number;
	tag: (bar: string, index: number) => string;
}

/** The longest stretch at or above `primo`, as the indexes of its first and last bar, or null where nothing lies there. */
export function longestStretch(score: ParsedScore, primo: number, place: Verses['place'] = () => 1): { from: number; to: number } | null {
	let best: { from: number; to: number; time: number } | null = null;
	let run: { from: number; to: number; time: number } | null = null;
	const close = () => {
		if (run && (!best || run.time > best.time + 1e-9)) best = run;
		run = null;
	};
	for (const ev of score.vocalLine) {
		if (ev.type === 'rest' || !ev.pitch || pitchToMidi(ev.pitch) < primo) {
			close();
			continue;
		}
		const at = ev.measureIndex;
		if (run && (at > run.to + 1 || place(at) !== place(run.to))) close();
		run ??= { from: at, to: at, time: 0 };
		run.to = at;
		run.time += fractionToNumber(soundingFromNotation(ev.duration));
		if (ev.articulations?.includes('caesura')) close();
	}
	close();
	return best && { from: (best as { from: number }).from, to: (best as { to: number }).to };
}

export function primoLoad(
	score: ParsedScore,
	model: Pick<InsightsModel, 'phonation'>,
	profile: VoiceProfileSnapshot,
	voiceType: string | undefined,
	verses?: Verses,
): PrimoLoad | null {
	const share = shareAtOrAbovePrimo(model.phonation.zones);
	if (!primoApplies(voiceType) || !profile.passaggio || share === null || share <= PRIMO_LOAD_SHARE) return null;
	const s = longestStretch(score, pitchToMidi(profile.passaggio.primo), verses?.place);
	if (!s) return null;
	const bar = (k: number) => score.measures[k]?.number || String(k + 1);
	const to = verses ? verses.tag(bar(s.to), s.to) : bar(s.to);
	return { share, from: s.from === s.to ? to : bar(s.from), to };
}

/**
 * The text. `suits`: Dann's whole paragraph, where the range fits. `alone`: the same without its first sentence and "That being said", under a
 * verdict that says something else. `noShare`: also without the percentage, where the verdict above has just printed it.
 */
export function primoLoadText(load: PrimoLoad, form: 'suits' | 'alone' | 'noShare', language: Language): string {
	const where = t(load.from === load.to ? 'insights.load.where.one' : 'insights.load.where.many', language);
	const [citation] = shortCitation(PRIMO_LOAD_ROW, language, false, true);
	const vars: Record<string, string> = { where, from: load.from, to: load.to, n: String(percent(load.share)), citation: citation.text };
	return `${t(`insights.load.${form}`, language)} ${t('insights.load.rest', language)}`.replace(/\{where\}/g, where).replace(/\{(\w+)\}/g, (_, k: string) => vars[k]);
}
