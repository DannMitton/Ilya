/**
 * The INSIGHTS byte baseline (`melody/strophic-byte-baseline.test.ts` is MELODY's). It hashes the list of blocks INSIGHTS
 * paginates (`singerBlocks`, `singer-blocks.ts`) for every tracked one-verse `.musicxml`, in English and French, for three voices:
 *
 * - (a) `none`: no voice type and no samples. The pane then has no measured voice and prints its silence.
 * - (b) `bass`: the bass placeholder profile (declared type, nothing sung, nothing typed).
 * - (c) `sung`: ten sung vowels (the set `placeholder-profile-pages.test.ts` uses), no voice type, nothing typed.
 *
 * The chain is `InsightsPane.svelte`'s, with no intake, no key ruler, no octave or tempo choice, and the shipped dictionary
 * loaded. The committed file is `insights-blocks-baseline.json`; `UPDATE_INSIGHTS_BASELINE=1` writes it again.
 *
 * Before writing it again, list each hash that moves and why: `LANE120_DUMP=<dir>` writes each key's blocks as JSON, on the
 * tree and on its base, for the comparison. The commit that writes the file says what moved.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeScore, noteConditions, pitchToMidi, type ParsedScore } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { resolveAdvice } from '$lib/analysis/advice-resolver';
import { buildVoiceProfileSnapshot } from '$lib/analysis/analyze-score-adapter';
import { placeholderVowels } from '$lib/analysis/placeholder-line';
import { pitchName } from '$lib/voice/note-picker';
import { noteFacts, registerFor } from './comments';
import { commentsWithEvents } from './acoustic-event-page';
import { renderComments, songSeed, speaks, type RenderedComment } from './comment-text';
import { explainOnce } from './explain-once';
import { sungReading, sungWatchList, verseBars } from '$lib/analysis/sung-reading';
import { sungLine } from '$lib/analysis/sung-line';
import { buildInsights } from './insights';
import { formatSeconds, formatSecondsFine, secondsPerQuaver } from './seconds';
import { printsNoFindingsLine, verdictLine } from './verdict';
import type { PhonationSection } from './phonation-section';
import { cycleDoseSplit } from './singing-measures';
import { barNamer } from './bar-name';
import { firstOutsideRange, longestAboveSecondo, vowelTurns } from './singer-page';
import { suggestKeys } from './key-suggest';
import { keyWords } from './key-lines';
import { phonationHeadline } from './phonation-headline';
import { noScoreBlocks, singerBlocks, type PlacedBlock } from './singer-blocks';
import type { CalibratedFormant, Vowel } from '$lib/voice/engine/types';
import { isGenericMethodKey, methodLineKey, placeholderLabel, restsOnSamples } from './identity';
import { loadShardDictionary } from '../shipped-dictionary.support';
import { scoreFromText } from '../score/ingestion/parse-score.support';
import { capturedReading } from '../voice/captured-reading.support';

const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const BASELINE = fileURLToPath(new URL('./insights-blocks-baseline.json', import.meta.url));

/** The strophic fixtures, as `melody/strophic-byte-baseline.test.ts` names them (`FIXTURES_ADDED_BY_THE_LANE`); copied, since importing a test file runs its tests. */
const STROPHIC_FIXTURES: readonly string[] = [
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

const FORMANTS: Record<string, [number, number]> = { i: [280, 2250], e: [400, 2100], 'ɪ': [330, 1900], 'ɨ': [350, 1500], 'ɛ': [520, 1800], a: [700, 1300], 'ɑ': [650, 1000], 'ʌ': [600, 1200], o: [450, 900], u: [320, 800] };
const SUNG_TEN = Object.fromEntries(
	Object.entries(FORMANTS).map(([v, [f1, f2]]) => [v, capturedReading(f1, f2, { plausibility: 'plausible' })]),
) as unknown as Partial<Record<Vowel, CalibratedFormant>>;

interface Voice {
	voiceType?: string;
	sampled: Partial<Record<Vowel, CalibratedFormant>>;
}
const VOICES: Record<'none' | 'bass' | 'sung', Voice> = { none: { sampled: {} }, bass: { voiceType: 'bass', sampled: {} }, sung: { sampled: SUNG_TEN } };
type VoiceKey = keyof typeof VOICES;
const LANGUAGES: readonly Language[] = ['en', 'fr'];

function oneVerseScores(): string[] {
	const out = execFileSync('git', ['ls-files', '-z', '--', '*.musicxml'], { cwd: ROOT, encoding: 'utf8' });
	return out
		.split('\0')
		.filter((p) => p !== '' && /^(apps|docs|tools|packages)\//.test(p))
		.filter((p) => !STROPHIC_FIXTURES.includes(p))
		.sort();
}

async function parse(rel: string): Promise<ParsedScore> {
	const xml = readFileSync(join(ROOT, rel), 'utf8');
	return scoreFromText(xml, rel);
}

const fill = (s: string, vars: Record<string, string | number>) => Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, String(v)), s);

/** `InsightsPane.svelte`'s blocks for one score, one voice, one language. */
function insightsBlocks(parsed: ParsedScore, voice: Voice, language: Language): PlacedBlock[] {
	const T = (key: string) => t(key, language);
	const voiceType = voice.voiceType;
	const adapted = buildVoiceProfileSnapshot(voice.sampled, undefined, undefined, undefined, voiceType);
	const sung = sungReading(parsed, { openSyllabification: false });
	const analysisScore = sung.analysisScore;
	const vowelResolver = sung.vowelResolver;
	const verses = verseBars(sung.render, language);
	const barName = barNamer(analysisScore, verses.tag);
	const analyzed = resolveAdvice(analyzeScore(analysisScore, adapted.snapshot, vowelResolver));
	const placeholders = placeholderVowels(analyzed);
	const watchList = sungWatchList(sung, analyzed, adapted.snapshot);
	const measured = adapted.completeness.formants;
	const model = measured
		? buildInsights({ analysisScore, profile: adapted.snapshot, watchList, vowelForEvent: vowelResolver, analyzed, readingScore: sung.score })
		: null;

	const typed = adapted.completeness.range || adapted.completeness.tessitura || adapted.completeness.passaggio;
	const methodKey = methodLineKey({ generic: adapted.generic, typed, noScore: false, samples: restsOnSamples(adapted) });
	const methodLine =
		methodKey === null || !model ? '' : fill(T(methodKey), { date: '' }) + (model && language === 'fr' ? ` ${T('insights.r2.pitchKey')}` : '');
	void isGenericMethodKey;
	void noScoreBlocks;

	if (!model) {
		return [
			{ group: 'totals', block: { kind: 'silence', lines: [T('insights.silence.begins')] } },
		];
	}

	const commentNotes = noteConditions(analysisScore, adapted.snapshot, analyzed.events, { vowelForEvent: vowelResolver, barsFrom: sung.score }).notes;
	// The pane's own chain (`InsightsPane.svelte`, `commentRun`).
	const run = commentsWithEvents({
		notes: commentNotes,
		profile: adapted.snapshot,
		voiceType,
		time: model.time,
		language,
		barOf: barName,
		placeholders,
		generic: adapted.generic,
		syllableOf: sung.syllableOf,
		syllables: sungLine(sung),
		keep: (c) => !c.treble && speaks(c),
	});
	const selection = run.selection;
	const pitchById = new Map(analysisScore.vocalLine.filter((e) => e.pitch).map((e) => [e.id, e.pitch!]));
	const page = [...selection.shown, ...selection.more];
	const rendered = renderComments(page, songSeed(commentNotes.map((n) => `${n.eventId}:${n.midi}`)), {
		language,
		register: registerFor(undefined),
		measuredVowels: new Set(Object.keys(voice.sampled)),
		imagery: true,
		all: false,
		pitchOf: (id) => pitchById.get(id),
	});
	const P = (p: NonNullable<ParsedScore['vocalLine'][number]['pitch']>) => pitchName(p, language);
	const commentBar = (r: RenderedComment) => barName(r.comment.measureIndex);
	const commentPitch = (r: RenderedComment) => {
		const p = analysisScore.vocalLine.find((e) => e.id === r.comment.eventId)?.pitch;
		return p ? P(p) : '';
	};
	// QUEUE row 130: the pane's `explainOnce` step.
	const { shown, more, folded } = explainOnce(rendered.slice(0, selection.shown.length), rendered.slice(selection.shown.length), {
		language,
		barOf: commentBar,
		pitchOf: commentPitch,
		keep: new Set(run.events.joins.keys()),
	});
	const commentTag = (r: RenderedComment) => [T('loupe.measureTagShort').replace('%m', commentBar(r)), commentPitch(r)].filter(Boolean).join(' · ');

	const verdict = verdictLine(model, false);
	const noneFlagged = !model.flagged && printsNoFindingsLine(model.verdict);
	const facts = noteFacts(commentNotes, adapted.snapshot);
	const found = suggestKeys({ score: analysisScore, profile: adapted.snapshot, voiceType, facts, vowelForEvent: vowelResolver, intake: undefined, verses, barName });
	// No key ruler in this chain, so no stop: the pane's callback then answers `{}`.
	const keys = found && keyWords(found, () => ({}), language, undefined);
	const pricing = secondsPerQuaver(analysisScore);
	const typedTess = adapted.snapshot.tessitura;
	const untrusted = model.phonation.untrustedMeasures;
	const headline = (ph: PhonationSection) => phonationHeadline(ph, { language, T, fill, formatSeconds });

	return singerBlocks(
		{
			language,
			model,
			profile: adapted.snapshot,
			verdict,
			noneFlagged,
			held: longestAboveSecondo(facts, analysisScore, barName),
			outside: firstOutsideRange(analysisScore, adapted.snapshot, vowelResolver, barName),
			keys,
			comments: shown,
			more,
			folded,
			hiddenBySettings: selection.hiddenBySettings,
			tagOf: commentTag,
			barOf: commentBar,
			pitchOf: commentPitch,
			phonationHeadline: model.phonation.nothingSung ? null : headline(model.phonation),
			tempoLink: null,
			octave: null,
			untrustedLine: untrusted ? fill(T(untrusted.length === 1 ? 'insights.phonation.untrustedOne' : 'insights.phonation.untrustedMany'), { measures: untrusted.join(', ') }) : null,
			split: model.figure && typedTess ? cycleDoseSplit(model.figure.rows, pricing.price, { low: pitchToMidi(typedTess.low), high: pitchToMidi(typedTess.high) }) : null,
			cycles: model.figure?.cycles ?? null,
			turns: vowelTurns(analysisScore, adapted.snapshot, model.time),
			placeholders,
			generic: adapted.generic,
			events: run.events,
			voiceTypeLabel: placeholderLabel(adapted.generic, voiceType ? { voiceType: voiceType as never } : undefined, language),
			method: methodLine,
			footnote: model.tessitura.measured ? T('insights.footnote.tessitura') : null,
		},
		(s) => formatSecondsFine(s, language),
	);
}

async function hashOf(rel: string, voice: VoiceKey, language: Language): Promise<string> {
	const parsed = await parse(rel);
	const blocks = insightsBlocks(parsed, VOICES[voice], language);
	if (process.env.LANE120_DUMP) writeFileSync(join(process.env.LANE120_DUMP, createHash('sha1').update(keyOf(rel, voice, language)).digest('hex') + '.json'), JSON.stringify({ key: keyOf(rel, voice, language), blocks }, null, 1));
	// N204-t-F01: Node 22 and Node 24 sum `440 * 2 ** (...)` values to different last digits (28351.698769497674 against ...678), so every non-integer
	// number is rounded to 10 significant digits before hashing. This gives up: a change below about 5e-11 relative in a raw number no longer fails
	// this test. Every printed string is still hashed whole.
	const round = (_k: string, v: unknown) => (typeof v === 'number' && !Number.isInteger(v) ? Number(v.toPrecision(10)) : v);
	return createHash('sha256').update(JSON.stringify(blocks, round)).digest('hex');
}

const keyOf = (rel: string, voice: VoiceKey, language: Language) => `${rel} | ${voice} | ${language}`;

describe('lane 120: the INSIGHTS blocks are byte-identical to the base commit', () => {
	beforeAll(() => loadShardDictionary());
	const files = oneVerseScores();
	const baseline: Record<string, string> = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};

	if (process.env.UPDATE_INSIGHTS_BASELINE === '1') {
		it('writes the baseline (run once, on the base commit)', async () => {
			const out: Record<string, string> = {};
			for (const f of files) for (const v of Object.keys(VOICES) as VoiceKey[]) for (const l of LANGUAGES) out[keyOf(f, v, l)] = await hashOf(f, v, l);
			writeFileSync(BASELINE, JSON.stringify(out, null, '\t') + '\n');
		}, 600_000);
		return;
	}

	it('the baseline holds every tracked one-verse score, and nothing else', () => {
		const expected = files.flatMap((f) => (Object.keys(VOICES) as VoiceKey[]).flatMap((v) => LANGUAGES.map((l) => keyOf(f, v, l))));
		expect(Object.keys(baseline).sort()).toEqual(expected.sort());
	});

	for (const voice of Object.keys(VOICES) as VoiceKey[]) {
		it(`(${voice}) every score's blocks hash as on the base`, async () => {
			const moved: string[] = [];
			for (const f of files) for (const l of LANGUAGES) if ((await hashOf(f, voice, l)) !== baseline[keyOf(f, voice, l)]) moved.push(keyOf(f, voice, l));
			expect(moved).toEqual([]);
		}, 600_000);
	}
});
