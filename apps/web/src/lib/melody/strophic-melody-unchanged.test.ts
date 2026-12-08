/**
 * A9 done-when 5 (`docs/sessions/brief-code-a9-insights-by-verse_r2_2026-12-07.md`): MELODY's pages of every
 * strophic fixture are byte-identical to the lane's base (`Shane` `73a637dc`), in English and in French. The lane
 * lifted the later verse's view and resolvers into `$lib/analysis/verse-resolvers.ts`; `strophic-byte-baseline.test.ts`
 * guards the one-verse scores and names these fixtures as not in its baseline, so this file pins them. The hashes
 * were taken on the base with the call that file makes.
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
	const BASE: Record<string, { en: string; fr: string }> = {"repeat-one-verse.musicxml":{"en":"64608039587204399918528f9a819b9543102a18b4650df0a5a0571ba609e59b","fr":"64608039587204399918528f9a819b9543102a18b4650df0a5a0571ba609e59b"},"strophic-repeat-grace.musicxml":{"en":"d39b0705f87890f06cc1d2960ef72450ddd07504721a05a53d25fae75efe2dc7","fr":"a5e364ce05895b395b18bcb2a2840f2ba0a5fac2482f3a3ab1f18adbf75cf9f9"},"strophic-repeat-key.musicxml":{"en":"b30d6b334a26749d815a855cddb208af84612f430cbf2aa858b1ae3df1db2390","fr":"4b38cbd2dbccd7d4a52ec31360d0680efd8a42db21fcd65efd804b4c93e533ef"},"strophic-repeat-meter.musicxml":{"en":"162b61229c299eb60ab396d5c14af31e3703837e7a633b591487ae379bf3aee8","fr":"8a5e442f20dd41a485e4c716e22e51b72f14d310419555fe0150cbae13daf1ef"},"strophic-repeat.musicxml":{"en":"ec2604598c3dccbe05c391513dd4932c0e4e603745f32f0578cbfc06cf2de894","fr":"59de152dd4f785337927ded191e746faeedb6a8d574d8b03be04c08f1417ece6"},"strophic-stacked.musicxml":{"en":"27610fb17dd54c08661c64e878baa233b6c581087cd3ee9103238fe407528f2c","fr":"cc0c10962add563af4e16ebb0f42b7b5b52c219d0042230047df9245949f919a"},"strophic-tacet-boundary.musicxml":{"en":"1116947921cb39259c131936bc8d35b5f024b4648d2436abe520841b493353d7","fr":"8dd0a89210e96a17432c40b47eaae427dd69f97617b2687664aecdeec21f3c1c"},"strophic-volta-23.musicxml":{"en":"afa3150c79e9b4144779b04b0555508d015bc3940ae3fd5f731418fcf9661327","fr":"2ff3f0dbd1bc88c35cadf2ccd096f13f978bbfc6868a73ae911e8ba8bd11d321"},"strophic-volta-from-top.musicxml":{"en":"cb38e9affe1b27afe2dd00b7b93bbb0ef3d418f7cd064357ed79447ebcdd1a66","fr":"407acccf21ab085d7876a7c8e8b822af502c815285acae15a1744982daf167e4"},"strophic-volta.musicxml":{"en":"cb38e9affe1b27afe2dd00b7b93bbb0ef3d418f7cd064357ed79447ebcdd1a66","fr":"407acccf21ab085d7876a7c8e8b822af502c815285acae15a1744982daf167e4"}};
	it.each(Object.keys(BASE))('%s', async (name) => {
		const parsed = (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(readFileSync(FIX + name, 'utf8')) as never } as never)).score;
		const analyzed = analyzeScore(parsed, { fR1: {} }, () => undefined, { generatedAt: '2026-10-11T00:00:00.000Z' });
		for (const language of ['en', 'fr'] as const) {
			const { pages } = paginateMelody({ score: parsed, analyzed, pageWidth: 624, pageHeight: 727, laterPageHeight: 727, engraving: ENGRAVING_DEFAULTS, channels: {}, verses: { profile: { fR1: {} }, notationPrefs: { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false }, openSyllabification: false }, language });
			expect(createHash('sha256').update(pages.join('\u0000')).digest('hex')).toBe(BASE[name][language]);
		}
	});
});
