/**
 * A9 done-when 5 (`docs/sessions/brief-code-a9-insights-by-verse_r2_2026-12-07.md`): MELODY's pages of every
 * strophic fixture are byte-identical to the lane's base (`Shane` `73a637dc`), in English and in French. The lane
 * lifted the later verse's view and resolvers into `$lib/analysis/verse-resolvers.ts`; `strophic-byte-baseline.test.ts`
 * guards the one-verse scores and names these fixtures as not in its baseline, so this file pins them. The hashes
 * were taken on the base with the call that file makes. Lane 114 (A8, 2026-12-08) re-took four, each of which draws one
 * printed slur that A8's cubic and height law redraw: strophic-repeat, strophic-repeat-grace, strophic-repeat-key, and
 * strophic-repeat-meter (`docs/sessions/report-cloud-lane-114-a8-slur-peak_r2_2026-12-08.md`). Lane 159 (Grayson pp. 102-103, и after a hard
 * final reads [ɨ]) re-took two, whose «туман и» now prints [ɨ]: strophic-stacked and strophic-volta-23.
 * Lane 198 (c-D6) re-took strophic-repeat-grace: drawn without the music font, as here, a lone grace note keeps its flag.
 */
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyzeScore, MusicXmlScoreParser } from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { ENGRAVING_DEFAULTS } from '$lib/score/engraving';
import { paginateMelody } from './melody-pages';

const FIX = fileURLToPath(new URL('../../../../../packages/score-parser/src/fixtures/', import.meta.url));

describe('done-when 5: MELODY is byte-identical to the base on every strophic fixture', () => {
	const BASE: Record<string, { en: string; fr: string }> = {"repeat-one-verse.musicxml":{"en":"64608039587204399918528f9a819b9543102a18b4650df0a5a0571ba609e59b","fr":"64608039587204399918528f9a819b9543102a18b4650df0a5a0571ba609e59b"},"strophic-repeat-grace.musicxml":{"en":"ef6792cbf99046e3c6702c04d24b56bde217e62ced8eb1a9480ff3aeef47d470","fr":"5efc24df17558e06541dbb5a597db800bdce834f397bcc998d233d872b0537e9"},"strophic-repeat-key.musicxml":{"en":"30866857f8387cd20a93546a9c12261bf078f3e5e82241415eb161baf5dc45a0","fr":"40c2b9c7c628696a754a93303cd187d74b2252ebf669d13e6046dc8a0ef37d38"},"strophic-repeat-meter.musicxml":{"en":"a4de23573d7a832c0f8f249bf1689cfb29a4ba69d732c84e05008f292944f8fb","fr":"1d796c5412058533d6edd1b6873b5666fc63687231bdcefdb0d07f6a8fdc04ef"},"strophic-repeat.musicxml":{"en":"c7fbff8e307412485b3ff09e73464a66a7c314a92f47cf88ec4e670dbbb1020c","fr":"3058e62a755c762c6c9a9a490077b1bfc2f0df462aaffff57e881b8fc60b06b6"},"strophic-stacked.musicxml":{"en":"05c7761d2741c6a23ba419d4d958b53f4f771e88aa9a064f72ae5f5a5c983229","fr":"41d198f4085827c720cc501e2f80cf732eeb050b15f6a90c49a05a159c45b9fc"},"strophic-tacet-boundary.musicxml":{"en":"9927c02a74654527c32e9d26d8b6fc94ce5b19377a508ecb30b0c82111c97da9","fr":"9fcbcaac8b609b8a75d4a21ab795c4a90bd6c920e1ed930e26be0bd1d1e66bd0"},"strophic-volta-23.musicxml":{"en":"ef89e1d06d0863c76b5a191f5d5934a40bad01156a3be9b0fba8f7cc35aa9764","fr":"2b0a526c369d099ffd9ce0e2e24cf4df620db1eddb28b1939700e6d7726c838d"},"strophic-volta-from-top.musicxml":{"en":"58724cff35c27b909f2b4497f9e08a918e3f3cc5e1e9e084b0a5da7e9c0add78","fr":"2d9392404b4c80f6b1c2ed8be4cb7caeb35ae9655f18cf445169bacb79e190b8"},"strophic-volta.musicxml":{"en":"58724cff35c27b909f2b4497f9e08a918e3f3cc5e1e9e084b0a5da7e9c0add78","fr":"2d9392404b4c80f6b1c2ed8be4cb7caeb35ae9655f18cf445169bacb79e190b8"}};
	it.each(Object.keys(BASE))('%s', async (name) => {
		const parsed = (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(readFileSync(FIX + name, 'utf8')) as never } as never)).score;
		const analyzed = analyzeScore(parsed, { fR1: {} }, () => undefined, { generatedAt: '2026-10-11T00:00:00.000Z' });
		for (const language of ['en', 'fr'] as const) {
			const { pages } = paginateMelody({ score: parsed, analyzed, pageWidth: 624, pageHeight: 727, laterPageHeight: 727, engraving: ENGRAVING_DEFAULTS, channels: {}, verses: { profile: { fR1: {} }, notationPrefs: { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false }, openSyllabification: false }, language });
			expect(createHash('sha256').update(pages.join('\u0000')).digest('hex')).toBe(BASE[name][language]);
		}
	});
});
