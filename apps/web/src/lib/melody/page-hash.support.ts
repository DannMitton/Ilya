/** MELODY's pages of a tracked score as one hash, for the two tests that pin them. Test support: nothing in the app imports this. */
import type { Language } from '$lib/i18n';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeScore, MusicXmlScoreParser, type ParsedScore } from '@ilya/score-parser';
import { ENGRAVING_DEFAULTS } from '$lib/score/engraving';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { paginateMelody } from './melody-pages';

export const REPO = fileURLToPath(new URL('../../../../../', import.meta.url));
const PAGE = { pageWidth: 624, pageHeight: 727 };

/** The strophic fixtures. `strophic-melody-unchanged.test.ts` pins these, in both languages; `strophic-byte-baseline.test.ts` pins every other tracked score. */
export const STROPHIC_FIXTURES: readonly string[] = [
	'packages/score-parser/src/fixtures/repeat-one-verse.musicxml',
	'packages/score-parser/src/fixtures/strophic-repeat-grace.musicxml',
	'packages/score-parser/src/fixtures/strophic-repeat-key.musicxml',
	'packages/score-parser/src/fixtures/strophic-repeat-meter.musicxml',
	'packages/score-parser/src/fixtures/strophic-repeat.musicxml',
	'packages/score-parser/src/fixtures/strophic-stacked.musicxml',
	'packages/score-parser/src/fixtures/strophic-tacet-boundary.musicxml',
	'packages/score-parser/src/fixtures/strophic-volta-23.musicxml',
	'packages/score-parser/src/fixtures/strophic-volta-from-top.musicxml',
	'packages/score-parser/src/fixtures/strophic-volta.musicxml',
];

/** A tracked `.musicxml`, by its path from the repository's root. */
export async function parseTracked(rel: string): Promise<ParsedScore> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(readFileSync(join(REPO, rel), 'utf8')) as unknown as Document } as never);
	return res.score;
}

/** The pages as MELODY draws them: through the function the page calls (`paginateMelody`), with no later verse built. */
export async function pageHash(rel: string, language: Language = 'en'): Promise<string> {
	const parsed = await parseTracked(rel);
	const analyzed = analyzeScore(parsed, { fR1: {} }, () => undefined, { generatedAt: '2026-10-11T00:00:00.000Z' });
	const { pages } = paginateMelody({ score: parsed, analyzed, ...PAGE, laterPageHeight: PAGE.pageHeight, engraving: ENGRAVING_DEFAULTS, channels: {}, verses: { profile: { fR1: {} }, notationPrefs: { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false }, openSyllabification: false }, language });
	return createHash('sha256').update(pages.join('\u0000')).digest('hex');
}
