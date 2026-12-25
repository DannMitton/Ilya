/** What INSIGHTS calls a bar, by its index in the score: its printed number, and its verse where a later pass sings it (A9). */
import { barNumberOf, type ParsedScore } from '@ilya/score-parser';

export type BarName = (measureIndex: number) => string;

/** The name of each bar of `score`. `tag` adds the verse (`sung-reading.ts`, `verseBars`); without it a bar is named as printed. */
export const barNamer = (score: ParsedScore | null, tag: (bar: string, measureIndex: number) => string = (bar) => bar): BarName =>
	(measureIndex) => tag(barNumberOf(score, measureIndex), measureIndex);
