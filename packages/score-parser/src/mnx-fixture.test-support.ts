/**
 * The MNX fixture that `mnx-parser.test.ts` asserts on and
 * `approval/mnx-parser.approval.test.ts` pins. One copy, so the two suites
 * always read the same score.
 */

/** One note or rest event in the compact fixture-builder vocabulary. */
export function ev(
	base: string,
	opts: {
		dots?: number;
		rest?: boolean;
		step?: string;
		octave?: number;
		alter?: number;
		noteId?: string;
		tieTo?: string;
		lyrics?: Record<string, { text: string; type: string }>;
		markings?: Record<string, unknown>;
	} = {},
): Record<string, unknown> {
	const duration: Record<string, unknown> = { base };
	if (opts.dots) duration.dots = opts.dots;
	if (opts.rest) return { duration, rest: {} };
	const note: Record<string, unknown> = {
		...(opts.noteId ? { id: opts.noteId } : {}),
		pitch: { step: opts.step ?? 'C', octave: opts.octave ?? 4, ...(opts.alter !== undefined ? { alter: opts.alter } : {}) },
		...(opts.tieTo ? { ties: [{ target: opts.tieTo, targetType: 'nextNote' }] } : {}),
	};
	return {
		duration,
		notes: [note],
		...(opts.lyrics ? { lyrics: { lines: opts.lyrics } } : {}),
		...(opts.markings ? { markings: opts.markings } : {}),
	};
}

/**
 * The main synthetic fixture: three measures of 3/4, one flat, quarter=60.
 * Measure 0 is a one-quarter anacrusis. Measure 1 carries the word
 * "погрузись" as start/middle/end syllables with a melisma note inside the
 * word and a tie into measure 2. Measure 2 resolves the tie and closes
 * with an eighth-note triplet (note, rest, note). Two lyric lines: v1
 * Cyrillic, v2 IPA — listed v2-first on events to prove that verse
 * ordering follows global.lyrics.lineOrder, not object-key order.
 */
export function mainFixture(): Record<string, unknown> {
	return {
		mnx: { version: 17 },
		global: {
			lyrics: {
				lineMetadata: { v1: { label: 'Verse 1' }, v2: { label: 'Verse 2' } },
				lineOrder: ['v1', 'v2'],
			},
			measures: [
				{
					id: 'm1',
					key: { fifths: -1 },
					time: { count: 3, unit: 4 },
					tempos: [{ bpm: 60, value: { base: 'quarter' } }],
				},
				{ id: 'm2' },
				{ id: 'm3' },
			],
		},
		parts: [
			{
				id: 'P1',
				measures: [
					{
						sequences: [
							{
								content: [
									ev('quarter', {
										step: 'E',
										octave: 3,
										alter: -1,
										lyrics: {
											v2: { text: 'tɨ', type: 'whole' },
											v1: { text: 'Ты', type: 'whole' },
										},
									}),
								],
							},
						],
					},
					{
						sequences: [
							{
								content: [
									ev('eighth', {
										dots: 1,
										step: 'D',
										octave: 3,
										lyrics: {
											v2: { text: 'pʌ', type: 'start' },
											v1: { text: 'по', type: 'start' },
										},
									}),
									ev('16th', {
										step: 'E',
										octave: 3,
										lyrics: {
											v2: { text: 'ɡru', type: 'middle' },
											v1: { text: 'гру', type: 'middle' },
										},
									}),
									// Melisma: the word's vowel carries across this
									// note, so it has no lyric of its own.
									ev('eighth', { step: 'F', octave: 3 }),
									ev('eighth', {
										step: 'G',
										octave: 3,
										noteId: 'n-tie-start',
										tieTo: 'n-tie-stop',
										markings: { breath: { symbol: 'comma' } },
										lyrics: {
											v2: { text: 'zisʲ', type: 'end' },
											v1: { text: 'зись', type: 'end' },
										},
									}),
									ev('quarter', { rest: true }),
								],
							},
						],
					},
					{
						sequences: [
							{
								content: [
									ev('half', { step: 'G', octave: 3, noteId: 'n-tie-stop' }),
									{
										type: 'tuplet',
										inner: { duration: { base: 'eighth' }, multiple: 3 },
										outer: { duration: { base: 'eighth' }, multiple: 2 },
										content: [
											ev('eighth', { step: 'A', octave: 3 }),
											ev('eighth', { rest: true }),
											ev('eighth', { step: 'B', octave: 3, alter: -1 }),
										],
									},
								],
							},
						],
					},
				],
			},
			{
				id: 'P2',
				measures: [
					{ sequences: [{ content: [ev('quarter', { rest: true })] }] },
					{ sequences: [{ content: [] }] },
					{ sequences: [{ content: [] }] },
				],
			},
		],
	};
}
