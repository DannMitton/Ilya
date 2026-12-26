/** The log's softness is the palatalization map's (N.204 unit a, D5): й is soft in the log, as the map holds it. */
import { expect, it } from 'vitest';
import { transcribeWord } from '../src/index';

it('says й is soft, by the reason the map gives', () => {
  const y = transcribeWord('мой', 0).transcriptionLog.find((e) => e.char === 'й')!;
  expect(y.features).toMatchObject({ soft: true, palReason: 'always-soft' });
});
