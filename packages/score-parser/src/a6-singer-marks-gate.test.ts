/**
 * A6: the drawing's gate for a singer's mark. The read's own marks keep `drawsKind`'s meaning; a kind the singer
 * added in Corrections (`VocalLineEvent.singerMarks`) is drawn on every score, a scan included, per kind.
 */
import { describe, expect, it } from 'vitest';
import { drawsKind, drawsKindOn, drawsOnEvent, READ_SCAN_ORIGIN } from './printed-marks';
import type { ParsedScore } from './types';

const file = { source: { origin: 'musicxml-direct' } } as unknown as Pick<ParsedScore, 'source'>;
const scan = { source: { origin: READ_SCAN_ORIGIN } } as unknown as Pick<ParsedScore, 'source'>;

describe('drawsOnEvent', () => {
  it('draws every kind on a file, hers or not', () => {
    for (const k of ['staccato', 'tenuto', 'fermata', 'breath-mark'] as const) expect(drawsOnEvent(file, {}, k)).toBe(true);
  });
  it('on a scan draws only the measured kinds of the read, and every kind of hers', () => {
    expect(drawsOnEvent(scan, {}, 'staccato')).toBe(false);
    expect(drawsOnEvent(scan, {}, 'fermata')).toBe(true);
    expect(drawsOnEvent(scan, { singerMarks: ['staccato'] }, 'staccato')).toBe(true);
    expect(drawsOnEvent(scan, { singerMarks: ['staccato'] }, 'tenuto')).toBe(false);
    expect(drawsOnEvent(scan, { singerMarks: ['breath-mark'] }, 'breath-mark')).toBe(true);
  });
  it('drawsKindOn agrees with drawsKind', () => {
    for (const k of ['slur', 'accent', 'staccato', 'fermata', 'breath-mark'] as const) {
      expect(drawsKindOn(true, k)).toBe(drawsKind(scan, k));
      expect(drawsKindOn(false, k)).toBe(drawsKind(file, k));
    }
  });
});
