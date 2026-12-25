/**
 * A9 done-when 5 (`docs/sessions/brief-code-a9-insights-by-verse_r2_2026-12-07.md`): MELODY's pages of every
 * strophic fixture are byte-identical to the lane's base (`Shane` `73a637dc`), in English and in French. The lane
 * lifted the later verse's view and resolvers into `$lib/analysis/verse-resolvers.ts`; `strophic-byte-baseline.test.ts`
 * guards the one-verse scores and names these fixtures as not in its baseline, so this file pins them. The hashes
 * were taken on the base with the call that file makes. Lane 114 (A8, 2026-12-08) re-took four, each of which draws one
 * printed slur that A8's cubic and height law redraw: strophic-repeat, strophic-repeat-grace, strophic-repeat-key, and
 * strophic-repeat-meter (`docs/sessions/report-cloud-lane-114-a8-slur-peak_r2_2026-12-08.md`). Lane 159 (Grayson pp. 102-103, и after a hard
 * final reads [ɨ]) re-took two, whose «туман и» now prints [ɨ]: strophic-stacked and strophic-volta-23.
 * The verse label's squircle and lower seat (Dann, 2026-12-02 20:09) re-took the nine that draw a label.
 * Lane 198 (c-D6) re-took strophic-repeat-grace: drawn without the music font, as here, a lone grace note keeps its flag.
 */
import { describe, expect, it } from 'vitest';
import { pageHash, STROPHIC_FIXTURES } from './page-hash.support';

const FIXTURES = 'packages/score-parser/src/fixtures/';
const BASE: Record<string, { en: string; fr: string }> = {
	'repeat-one-verse.musicxml': {
		en: '64608039587204399918528f9a819b9543102a18b4650df0a5a0571ba609e59b',
		fr: '64608039587204399918528f9a819b9543102a18b4650df0a5a0571ba609e59b',
	},
	'strophic-repeat-grace.musicxml': {
		en: '9e4fd9af96bfba1a7418d63431e1366094ed0916dfdd0e0dbe80258e06b1b9bd',
		fr: '8dd190fd92a655a7eda7dfd00ebd1fa4176705a82a051e7f0c934088f2a9449d',
	},
	'strophic-repeat-key.musicxml': {
		en: '248202c001913e62b9bcf9fa839780d7fccd95a14055cb06226e5fe79ae9d440',
		fr: 'addcd9e7357c3ab2f93fd9236088fc4a76d03f0d895dba327afd0ab300f4a0cd',
	},
	'strophic-repeat-meter.musicxml': {
		en: 'cc60127b14bc481f5c9db6e17e4a0177bbe4fc79282682ff9a722c1e2582f682',
		fr: '144da596d729e0aacab883710d51a323641201adc546144a2d499b1936c10bd8',
	},
	'strophic-repeat.musicxml': {
		en: 'e09a5aed10c7bdc77cbec8e8666f4cf2bf25c0eec42e6ce4fdc0d49f56bab6fd',
		fr: '5a0854191330dbdcfb6f15d369cd75520a2d060421ef2df5a64ba83d347e7b7f',
	},
	'strophic-stacked.musicxml': {
		en: '00fbf4d165ac5c65e59f8b48bd755e0355b21fa2f94fe2b02d2e5c9114f13b56',
		fr: '075b9047d8a8b652de2f2807daf1243a3cd125523cd926a05c052656c617ebb0',
	},
	'strophic-tacet-boundary.musicxml': {
		en: 'c37437f7a3f2d65ec74f8ecda5e8cc020800c865dcf5b3ccfa03a1a5c1fde585',
		fr: '14fc919708753b311d6b4159d8fc66f0b16036541ff3fde670abf5f0c57a7302',
	},
	'strophic-volta-23.musicxml': {
		en: '72059f63c17aa2360d016b5f19be0a209dac8836899437336fc276443952e004',
		fr: 'c9a708fe9ba080f12229df890cebed760a6f9d71da696d23678d92675be5aea2',
	},
	'strophic-volta-from-top.musicxml': {
		en: '35cdb97be15ee0cd33b35e9d47138051eab0478f45dbbe4d06bf326634c6f8d2',
		fr: '3bbfbc4c5e4cfd35b46c690fed43704caa0e9db42bc3bd2c39c01371ac0901a0',
	},
	'strophic-volta.musicxml': {
		en: '35cdb97be15ee0cd33b35e9d47138051eab0478f45dbbe4d06bf326634c6f8d2',
		fr: '3bbfbc4c5e4cfd35b46c690fed43704caa0e9db42bc3bd2c39c01371ac0901a0',
	},
};

describe('done-when 5: MELODY is byte-identical to the base on every strophic fixture', () => {
	it('pins exactly the fixtures the one-verse baseline leaves out', () => {
		expect(Object.keys(BASE).map((name) => FIXTURES + name).sort()).toEqual([...STROPHIC_FIXTURES].sort());
	});
	it.each(Object.keys(BASE))('%s', async (name) => {
		for (const language of ['en', 'fr'] as const) expect(await pageHash(FIXTURES + name, language)).toBe(BASE[name][language]);
	});
});
