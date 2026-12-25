/** The broad-analysis note: which of the singer's own values a page went without, in words. */
import { fill } from '$lib/phrasing';
import { t, type Language } from '$lib/i18n';
import type { AnalysisCompleteness } from './analyze-score-adapter';

/**
 * The broad-analysis legend text (§B.5): the print-native disclosure shown
 * in the Markup page footer when acoustic marks render but a characteristics
 * dimension was left blank. Composed from localized parts so EN and FR share
 * one structure; the two-item join is language-specific (EN "and", FR "ni",
 * the idiomatic "sans X ni Y"). Returns '' when nothing is broad, so an empty
 * result reads as "no legend".
 *
 * QUEUE row 166: `placeholders` is `AdaptedProfile.generic`. The note's closing
 * sentence says the forecast reflects the singer's measured resonances, which a
 * placeholder voice has none of, so that voice gets the note without it
 * (`analysis.broad.body.generic`, RATIFIED by Dann 2026-11-10).
 */
export function composeBroadNote(c: AnalysisCompleteness, language: Language, placeholders = false): string {
	const items: string[] = [];
	if (!c.range || !c.tessitura) items.push(t('analysis.broad.itemRange', language));
	if (!c.passaggio) items.push(t('analysis.broad.itemPassaggio', language));
	if (items.length === 0) return '';
	const list =
		items.length === 2 ? `${items[0]} ${t('analysis.broad.join', language)} ${items[1]}` : items[0];
	return fill(t(placeholders ? 'analysis.broad.body.generic' : 'analysis.broad.body', language), { items: list });
}
