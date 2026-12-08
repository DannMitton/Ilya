/**
 * A9 done-when 5 (`docs/sessions/brief-code-a9-insights-by-verse_r2_2026-12-07.md`): MELODY's pages of every
 * strophic fixture are byte-identical to the lane's base (`Shane` `73a637dc`), in English and in French. The lane
 * lifted the later verse's view and resolvers into `$lib/analysis/verse-resolvers.ts`; `strophic-byte-baseline.test.ts`
 * guards the one-verse scores and names these fixtures as not in its baseline, so this file pins them. The hashes
 * were taken on the base with the call that file makes. Lane 114 (A8, 2026-12-08) re-took four, each of which draws one
 * printed slur that A8's cubic and height law redraw: strophic-repeat, strophic-repeat-grace, strophic-repeat-key, and
 * strophic-repeat-meter (`docs/sessions/report-cloud-lane-114-a8-slur-peak_r2_2026-12-08.md`).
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
	const BASE: Record<string, { en: string; fr: string }> = {"repeat-one-verse.musicxml":{"en":"64608039587204399918528f9a819b9543102a18b4650df0a5a0571ba609e59b","fr":"64608039587204399918528f9a819b9543102a18b4650df0a5a0571ba609e59b"},"strophic-repeat-grace.musicxml":{"en":"e41aa05bd54047c46298c0f9f7af32449f37208328b753731efda2453d634798","fr":"778946c49676e3433f53185ccc0bd07025f67a938024c13741288e8a907263dd"},"strophic-repeat-key.musicxml":{"en":"27ff1974ea9606ee06f2c7b5517387592adc6b77310c2fef0773fda05fe96af0","fr":"c6bb91880d48939357092cec17ae051926ab5cbf0ddf519d3bb501cd2b86d5b3"},"strophic-repeat-meter.musicxml":{"en":"954ded5e04c8e0daf07b16307003875329c1c270330bc9da7f8a57194d67297b","fr":"e7ec5858a7efa3bd01da786950515dfa020cb26941efc9fec8cea6c9b1bd1763"},"strophic-repeat.musicxml":{"en":"557aa4745fe76f7ccfed12a1a15833d9b15c851e42699ea199579d2b58fff960","fr":"637ca2e4ff29bb15d3f3f53d36b2b52d5ae1b0fe8ab2c3cf905d36ebc7322766"},"strophic-stacked.musicxml":{"en":"27610fb17dd54c08661c64e878baa233b6c581087cd3ee9103238fe407528f2c","fr":"cc0c10962add563af4e16ebb0f42b7b5b52c219d0042230047df9245949f919a"},"strophic-tacet-boundary.musicxml":{"en":"1116947921cb39259c131936bc8d35b5f024b4648d2436abe520841b493353d7","fr":"8dd0a89210e96a17432c40b47eaae427dd69f97617b2687664aecdeec21f3c1c"},"strophic-volta-23.musicxml":{"en":"afa3150c79e9b4144779b04b0555508d015bc3940ae3fd5f731418fcf9661327","fr":"2ff3f0dbd1bc88c35cadf2ccd096f13f978bbfc6868a73ae911e8ba8bd11d321"},"strophic-volta-from-top.musicxml":{"en":"cb38e9affe1b27afe2dd00b7b93bbb0ef3d418f7cd064357ed79447ebcdd1a66","fr":"407acccf21ab085d7876a7c8e8b822af502c815285acae15a1744982daf167e4"},"strophic-volta.musicxml":{"en":"cb38e9affe1b27afe2dd00b7b93bbb0ef3d418f7cd064357ed79447ebcdd1a66","fr":"407acccf21ab085d7876a7c8e8b822af502c815285acae15a1744982daf167e4"}};
	it.each(Object.keys(BASE))('%s', async (name) => {
		const parsed = (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(readFileSync(FIX + name, 'utf8')) as never } as never)).score;
		const analyzed = analyzeScore(parsed, { fR1: {} }, () => undefined, { generatedAt: '2026-10-11T00:00:00.000Z' });
		for (const language of ['en', 'fr'] as const) {
			const { pages } = paginateMelody({ score: parsed, analyzed, pageWidth: 624, pageHeight: 727, laterPageHeight: 727, engraving: ENGRAVING_DEFAULTS, channels: {}, verses: { profile: { fR1: {} }, notationPrefs: { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false }, openSyllabification: false }, language });
			expect(createHash('sha256').update(pages.join('\u0000')).digest('hex')).toBe(BASE[name][language]);
		}
	});
});
