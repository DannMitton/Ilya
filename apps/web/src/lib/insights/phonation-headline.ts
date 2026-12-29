/**
 * The sentence that opens the phonation section. Four sentences, by where the tempo came from:
 *
 *   encoded    `headline`            a printed metronome mark, one figure
 *   inferred   `headlineInferred`    a printed tempo word, a range
 *   user       `headlineYours`       the singer's own tempo, one figure
 *   estimated  `estimatedMetre`      no tempo printed; Ilya's band from the metre,
 *              `estimatedWalking`    or from a walking pace where the score states no metre either
 *
 * `resolveTempo` always answers, so there is no "no tempo" sentence, and no interim line stands in its place (Dann
 * 2026-10-14: "We must not declare indefensible statements with confidence").
 *
 * `{beat}` is the metronome note in the notation face (`beat-glyph.ts`); the page sets the private-use characters in Finale
 * Maestro (`richParts`).
 */
import type { Language } from '$lib/i18n';
import { beatGlyph } from '$lib/tempo/beat-glyph';
import type { PhonationSection } from './phonation-section';

export interface HeadlineDeps {
	language: Language;
	/** A string from the table, in the language in force. */
	T: (key: string) => string;
	fill: (s: string, vars: Record<string, string | number>) => string;
	formatSeconds: (seconds: number) => string;
}

/** A scan's heading without the « … » that stands where a word could not be read: inside a sentence it reads as a pause. The TEMPO row keeps it. */
const wordsRead = (heading: string): string => heading.replace(/\s*…\s*/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '');

/** The sentence, or the empty string where there is nothing to say (nothing sung, no price). */
export function phonationHeadline(ph: PhonationSection, d: HeadlineDeps): string {
	const { T, fill, formatSeconds } = d;
	if (!ph.phonation || !ph.tempo) return '';
	const tempo = ph.tempo;
	const number = (n: number) => new Intl.NumberFormat(d.language === 'fr' ? 'fr-CA' : 'en-CA', { maximumFractionDigits: 1 }).format(n);
	/** The mark, held on one line: the note in the notation face, for the printed and the singer's tempo alike. */
	const mark = `${beatGlyph(tempo.beatUnit, tempo.beatUnitDots)}\u00a0=\u00a0${number(tempo.bpm)}`;

	if (ph.phonation.kind === 'range') {
		if (tempo.provenance === 'estimated') {
			const [low, high] = tempo.range ?? [tempo.bpm, tempo.bpm];
			const metre = tempo.estimateMetre;
			return fill(T(metre ? 'insights.phonation.estimatedMetre' : 'insights.phonation.estimatedWalking'), {
				beat: beatGlyph(tempo.beatUnit, tempo.beatUnitDots),
				low: number(low),
				high: number(high),
				metre: metre ? `${metre.beats}/${metre.beatType}` : '',
				t1: formatSeconds(ph.phonation.low),
				t2: formatSeconds(ph.phonation.high),
			});
		}
		return fill(T('insights.phonation.headlineInferred'), {
			low: formatSeconds(ph.phonation.low),
			high: formatSeconds(ph.phonation.high),
			tempoWord: wordsRead(tempo.printedText ?? tempo.term ?? ''),
		});
	}
	if (tempo.provenance === 'user') {
		return fill(T('insights.phonation.headlineYours'), {
			phonation: formatSeconds(ph.phonation.seconds),
			length: formatSeconds(ph.length ?? ph.phonation.seconds),
			tempo: `${beatGlyph(tempo.beatUnit, tempo.beatUnitDots)}\u00A0=\u00A0${number(tempo.bpm)}`,
		});
	}
	return fill(T('insights.phonation.headline'), {
		phonation: formatSeconds(ph.phonation.seconds),
		length: formatSeconds(ph.length ?? ph.phonation.seconds),
		tempo: mark,
	});
}
