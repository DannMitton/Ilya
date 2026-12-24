/**
 * INSIGHTS NAMES THE ACOUSTIC EVENT THAT MATTERS FOR EACH VOICE TYPE (lane 120; brief
 * `docs/sessions/brief-code-insights-acoustic-events_r3_2026-12-08.md`, the desk's answers to Step 0 of 2026-12-08).
 *
 * Where each event happens: items 4 to 9 of the brief, as pure functions over the facts the note comments
 * already read (`noteFacts`, `comments.ts`). The words are `acoustic-event-text.ts`; the citations are
 * `acoustic-event-sources.ts`. Every ruling below is in the memo
 * (`docs/sessions/memo-thread-acoustic-events-by-voice-type_r1_2026-12-07.md`, §9 to §16).
 *
 * MARK THE CHANGE, NOT THE STATE (memo §10, Dann 2026-12-06 20:56 Toronto, "for now"). A place is a run of
 * consecutive sung notes (tie-chain heads, in performance order) that pass the same test; one place, one mention.
 *
 * Tags: SOURCED (a ruling or a page), DESK (the desk's call, Dann's to change), JUDGEMENT (unsourced taste).
 */
import { aggregatePhonation, CROSSING_TOLERANCE_CENTS, fractionToNumber, pitchToMidi, transposePitch, type IntakeTopic, type ParsedScore, type Pitch, type VoiceProfileSnapshot } from '@ilya/score-parser';
import { CLOSE_VOWELS, COMMENT_DEFAULTS, OPEN_VOWELS, isTreble, type CommentKind, type NoteComment, type NoteFacts } from './comments';

// ── The numbers ──────────────────────────────────────────────────────

/**
 * The close vowels of item 4's "why first" clause and item 6's named places: [i], [u], [ɨ]. SOURCED: item 6 names
 * them (memo §15, Dann 2026-12-08 11:54); the clause names "[i] and [u]" (Henrich et al. 2011, §III.C). Item 8
 * reads `CLOSE_VOWELS` instead (DESK, answer 4 to Step 0).
 */
export const ACOUSTIC_CLOSE_VOWELS: ReadonlySet<string> = new Set(['i', 'u', 'ɨ']);

/**
 * "Sustained" where the score gives no metronome mark: a dotted quarter or longer over the tie chain, in quavers.
 * JUDGEMENT (the memo's §13 test, "a dotted quarter or longer"), adopted by the desk (answer 3 to Step 0, 2026-12-08):
 * `NoteCondition.held` where the score states a tempo, this where it states none, so a song with no mark is not silent.
 */
export const SUSTAINED_QUAVERS_NO_TEMPO = 3;

/** Item 5, the soprano hand-off: D5 to F5, MIDI 74 to 77. SOURCED: Miller 2008, ch. 9, Fig. 9.1 (memo §2, §12 item 2). */
export const HANDOFF_SPAN = { low: 74, high: 77 } as const;

/**
 * Item 6, the mezzo zone: E♭4 to G4, MIDI 63 to 67. SOURCED: Bozeman 2022, p. 185 (memo §3). Miller 2008, ch. 11,
 * puts the mezzo's change lower (C4 to D♭4); the page names Bozeman's span only (desk, answer to Step 0 item 6).
 */
export const MEZZO_ZONE = { low: 63, high: 67 } as const;

/**
 * The zone's width when it follows the singer's typed primo: a major third, the width of Bozeman's E♭4 to G4.
 * ILYA'S ADAPTATION, NOT BOZEMAN'S STATEMENT (Dann 2026-12-08 21:50 Toronto: "we can adjust to the user's output with
 * a note comparing it to Bozeman's published values"). The citation stays on his E♭4 to G4.
 */
export const MEZZO_ZONE_WIDTH = MEZZO_ZONE.high - MEZZO_ZONE.low;

/**
 * The mezzo share line prints when the song's share of sung time in the zone reaches this. A PROVISIONAL JUDGEMENT
 * (Dann, 2026-12-08, from the memo §15), not a sourced value. The reason: in both test songs about a third of a mezzo's
 * sung time fell in E♭4 to G4 (36% and 30%), so 25% flags a song that lives there and passes one that only visits. The
 * zone's sources: Bozeman 2022, p. 185; Miller 2008, ch. 11. "Reaches" is `>=` (the desk's choice, brief r3 item 6).
 */
export const MEZZO_ZONE_SHARE_THRESHOLD = 0.25;

/**
 * Item 7, "a long climb": consecutive rising notes in one phrase spanning at least this many semitones, a fifth,
 * ending on the turn. JUDGEMENT (lane 120, Step 0; adopted by the desk, answer 5).
 */
export const LONG_CLIMB_SEMITONES = 7;

/**
 * Item 7, "on the turn": 2fo within this many cents of fR1. The ring's own band, applied to 2fo (`overlay-engine.ts`,
 * read, never copied; DESK, answer 8 to Step 0).
 */
export const ON_TURN_CENTS = CROSSING_TOLERANCE_CENTS;

// ── Voice types ──────────────────────────────────────────────────────

/** `cluster` is not acoustic: the consonant-cluster note (`clusters.ts`) prints among these, so it shares their page and Further reading. */
export type EventItem = 'cluster' | 'whoop' | 'handoff' | 'mezzoPlace' | 'colour' | 'tenorClose' | 'leap';
export type WhoopCue = 'treble' | 'men' | 'none';

export interface Landmarks {
	/** Item 4's cue: the treble line, the men's line, or no question (the "not sure" voice with no typed secondo). */
	cue: WhoopCue;
	/** The bass's second fact (memo §10 and §14; ruled 2026-12-08 15:25). */
	bassFact: boolean;
	/** Items 5 to 8, as the brief's table gives them. */
	handoff: boolean;
	mezzo: boolean;
	colour: boolean;
	tenorClose: boolean;
}

/**
 * VOICE TYPE DECIDES THE LANDMARKS FOR THE NEW ITEMS (brief r3, Step 1 table, DESK DEFAULT, Dann's to overrule).
 * Item 5 for a mezzo and item 6 for a contralto are WIDER THAN THE RULED VOICE (DESK DEFAULT). Countertenor and
 * bass-baritone have no row in the memo. Comments 1 to 3 keep `isTreble` in this lane.
 */
const BY_TYPE: Record<string, Omit<Landmarks, 'cue'> & { cue: Exclude<WhoopCue, 'none'> }> = {
	soprano: { cue: 'treble', bassFact: false, handoff: true, mezzo: false, colour: false, tenorClose: false },
	'mezzo-soprano': { cue: 'treble', bassFact: false, handoff: true, mezzo: true, colour: false, tenorClose: false },
	contralto: { cue: 'treble', bassFact: false, handoff: false, mezzo: true, colour: false, tenorClose: false },
	countertenor: { cue: 'treble', bassFact: false, handoff: false, mezzo: false, colour: false, tenorClose: false },
	tenor: { cue: 'men', bassFact: false, handoff: false, mezzo: false, colour: true, tenorClose: true },
	baritone: { cue: 'men', bassFact: false, handoff: false, mezzo: false, colour: true, tenorClose: false },
	'bass-baritone': { cue: 'men', bassFact: false, handoff: false, mezzo: false, colour: true, tenorClose: false },
	bass: { cue: 'men', bassFact: true, handoff: false, mezzo: false, colour: true, tenorClose: false },
};

/** "Not sure", or none: the cue from `isTreble`; with no typed secondo, no question (the note prints place, fact, and pencil). Item 4 only. */
export function landmarksFor(voiceType: string | undefined, profile: VoiceProfileSnapshot): Landmarks {
	const own = voiceType ? BY_TYPE[voiceType] : undefined;
	// Lane 180: "near the top of your range" speaks only where the singer typed a range. With none, the page has
	// just said it doesn't know the range yet, and the voice type alone made the second line contradict it.
	if (own) return own.bassFact && !profile.range ? { ...own, bassFact: false } : own;
	const treble = isTreble(profile);
	return { cue: treble === undefined ? 'none' : treble ? 'treble' : 'men', bassFact: false, handoff: false, mezzo: false, colour: false, tenorClose: false };
}

/** Which Q6 topic hides each item (DESK, answer 5 to Step 0). The whoop note and item 8 answer to none, as comment 3. */
export const EVENT_TOPIC: Record<EventItem, IntakeTopic | null> = {
	cluster: null,
	whoop: null,
	handoff: 'passaggi',
	mezzoPlace: 'passaggi',
	colour: 'passaggi',
	tenorClose: null,
	leap: 'passaggi',
};

// ── The tests, one note at a time ────────────────────────────────────

/** The tie-chain heads of the song, each with its summed quavers, in performance order. */
export interface Head {
	f: NoteFacts;
	quavers: number;
	/** Index among the heads. */
	k: number;
}

export function headsOf(facts: readonly NoteFacts[]): Head[] {
	const quavers = new Map<number, number>();
	facts.forEach((f) => quavers.set(f.headIndex, (quavers.get(f.headIndex) ?? 0) + f.note.quavers));
	return facts.filter((f) => f.chainHead).map((f, k) => ({ f, quavers: quavers.get(f.headIndex) ?? 0, k }));
}

/** Sustained: `held` where the score states a tempo; a dotted quarter or longer where it states none (answer 3). */
export function isSustained(h: Head): boolean {
	if (h.f.note.held) return true;
	const noMark = h.f.note.heldBasis === 'inferred-tempo' || h.f.note.heldBasis === 'fermata-only';
	return noMark && h.quavers >= SUSTAINED_QUAVERS_NO_TEMPO - 1e-9;
}

/** Item 4: the ring's own test, read from the overlay (`fR1Band === 'crossing'` is `AnalyzedEvent.crossing`). */
export const isRinged = (h: Head): boolean => h.f.note.fR1Band === 'crossing';

/** Item 7's "on the turn": 2fo within `ON_TURN_CENTS` of fR1. */
export function onTheTurn(h: Head): boolean {
	if (h.f.fR1Hz === undefined) return false;
	return Math.abs(1200 * Math.log2((2 * h.f.foHz) / h.f.fR1Hz)) <= ON_TURN_CENTS + 1e-9;
}

/** Item 7's long climb: consecutive rising heads in one phrase, spanning at least `LONG_CLIMB_SEMITONES`, ending here. */
export function topOfLongClimb(heads: readonly Head[], h: Head): boolean {
	let j = h.k;
	while (j > 0 && heads[j - 1].f.note.phrase.index === h.f.note.phrase.index && heads[j - 1].f.note.midi < heads[j].f.note.midi) j--;
	return h.f.note.midi - heads[j].f.note.midi >= LONG_CLIMB_SEMITONES;
}

/** Item 8 as the change (Step 0 item 2): a close vowel that passes above its fR1 where the note before it in the phrase was not above its own. */
export function entersAboveOnCloseVowel(heads: readonly Head[], h: Head): boolean {
	const v = h.f.note.vowel;
	if (v === undefined || !CLOSE_VOWELS.has(v) || h.f.note.fR1Band !== 'above') return false;
	const prev = heads[h.k - 1];
	return !(prev && prev.f.note.phrase.index === h.f.note.phrase.index && prev.f.note.fR1Band === 'above');
}

/** Item 9: an ascending leap of `leapSemitones` or more whose start lies under the arriving vowel's turning pitch or fR1, and whose arrival reaches it. */
export function leapCrossesBoundary(h: Head): boolean {
	const a = h.f.note.approach;
	if (!a || a.band !== 'leap-up' || a.semitones < COMMENT_DEFAULTS.leapSemitones || h.f.fR1Hz === undefined) return false;
	const fromHz = 440 * 2 ** ((h.f.note.midi - a.semitones - 69) / 12);
	return [h.f.fR1Hz / 2, h.f.fR1Hz].some((b) => fromHz < b && h.f.foHz >= b);
}

/** Bozeman's span as the page spells it. */
export const MEZZO_ZONE_PITCHES: { low: Pitch; high: Pitch } = { low: { step: 'E', alter: -1, octave: 4 }, high: { step: 'G', alter: 0, octave: 4 } };

export interface MezzoZone {
	low: number;
	high: number;
	lowPitch: Pitch;
	highPitch: Pitch;
	/** The zone follows the typed primo, not Bozeman's E♭4. */
	moved: boolean;
}

/** Item 6: the zone, following a typed primo (Dann 21:50), else Bozeman's. */
export function mezzoZone(profile: VoiceProfileSnapshot): MezzoZone {
	const typed = profile.passaggio?.primo;
	const primo = typed ? pitchToMidi(typed) : undefined;
	if (!typed || primo === undefined || primo === MEZZO_ZONE.low) {
		return { low: MEZZO_ZONE.low, high: MEZZO_ZONE.high, lowPitch: MEZZO_ZONE_PITCHES.low, highPitch: MEZZO_ZONE_PITCHES.high, moved: false };
	}
	return { low: primo, high: primo + MEZZO_ZONE_WIDTH, lowPitch: typed, highPitch: transposePitch(typed, MEZZO_ZONE_WIDTH), moved: true };
}

/** The share of sung time in [low, high], from the phonation totals by sounding pitch (as `PassaggioZones` measures shares). */
export function zoneShare(score: ParsedScore, zone: { low: number; high: number }): number {
	const totals = aggregatePhonation(score);
	const total = fractionToNumber(totals.total);
	if (total <= 0) return 0;
	let inside = 0;
	for (const [midi, q] of totals.byPitch) if (midi >= zone.low && midi <= zone.high) inside += fractionToNumber(q);
	return inside / total;
}

// ── The places ───────────────────────────────────────────────────────

/** One mention: consecutive heads that pass one item's test. */
export interface Place {
	item: EventItem;
	heads: Head[];
	/** Performance order of the first note, for the page's order. */
	order: number;
	eventId: string;
	vowels: string[];
}

function runsOf(item: EventItem, heads: readonly Head[], hit: (h: Head) => boolean): Place[] {
	const out: Place[] = [];
	let run: Head[] = [];
	const close = () => {
		if (run.length) out.push({ item, heads: run, order: run[0].f.note.order, eventId: run[0].f.note.eventId, vowels: [...new Set(run.map((h) => h.f.note.vowel!))] });
		run = [];
	};
	for (const h of heads) {
		if (h.f.note.vowel !== undefined && hit(h)) run.push(h);
		else close();
	}
	close();
	return out;
}

export interface AcousticEvents {
	landmarks: Landmarks;
	/** Every place, in performance order, each note in at most one (no place carries two cues). */
	places: Place[];
	/** Item 6's share line, or null where it does not print (not a mezzo or contralto, or under the threshold). */
	mezzoShare: { share: number; zone: MezzoZone } | null;
	/** Comment kinds a place replaces on its notes (DESK, answer 5c): comment 3 under the whoop note, comment 2 under item 7. */
	replaces: Map<string, CommentKind[]>;
}

export interface EventsInput {
	facts: readonly NoteFacts[];
	profile: VoiceProfileSnapshot;
	voiceType: string | undefined;
	/** The performance-order score the facts were read from, for item 6's share. */
	score: ParsedScore;
}

/**
 * Every place for this voice. One cue per note, by precedence (DESK): item 6's named place over the whoop note
 * (ruled: "a place that prints this does not also print item 4"); the whoop note over items 5, 7, 8, and 9 (the GUIDE
 * promises every ring a description, `GuideContent.svelte:407`); then items 5, 7, 8, and 9 in that order.
 */
export function acousticEvents(input: EventsInput): AcousticEvents {
	const landmarks = landmarksFor(input.voiceType, input.profile);
	const heads = headsOf(input.facts);
	const taken = new Set<string>();
	const free = (h: Head) => !taken.has(h.f.note.eventId);
	const places: Place[] = [];
	const add = (item: EventItem, hit: (h: Head) => boolean) => {
		for (const p of runsOf(item, heads, (h) => free(h) && hit(h))) {
			places.push(p);
			for (const h of p.heads) taken.add(h.f.note.eventId);
		}
	};

	const zone = mezzoZone(input.profile);
	const inZone = (h: Head) => h.f.note.midi >= zone.low && h.f.note.midi <= zone.high;
	if (landmarks.mezzo) add('mezzoPlace', (h) => inZone(h) && ACOUSTIC_CLOSE_VOWELS.has(h.f.note.vowel!) && isSustained(h));
	add('whoop', isRinged);
	if (landmarks.handoff) add('handoff', (h) => h.f.note.midi >= HANDOFF_SPAN.low && h.f.note.midi <= HANDOFF_SPAN.high && OPEN_VOWELS.has(h.f.note.vowel!) && isSustained(h));
	if (landmarks.colour) add('colour', (h) => onTheTurn(h) && (isSustained(h) || topOfLongClimb(heads, h)));
	if (landmarks.tenorClose) add('tenorClose', (h) => entersAboveOnCloseVowel(heads, h));
	add('leap', leapCrossesBoundary);
	places.sort((a, b) => a.order - b.order);

	let mezzoShare: AcousticEvents['mezzoShare'] = null;
	if (landmarks.mezzo) {
		const share = zoneShare(input.score, zone);
		if (share >= MEZZO_ZONE_SHARE_THRESHOLD - 1e-12) mezzoShare = { share, zone };
	}

	const replaces = new Map<string, CommentKind[]>();
	for (const p of places) {
		const kind: CommentKind | null = p.item === 'whoop' ? 'closedU' : p.item === 'colour' ? 'turning' : null;
		if (kind) for (const h of p.heads) replaces.set(h.f.note.eventId, [kind]);
	}
	return { landmarks, places, mezzoShare, replaces };
}

/**
 * NO PLACE CARRIES TWO CUES (DESK, answer 5c). A comment loses the kinds a place replaces on its note; a comment
 * left with none is dropped. The rest of the comment, its leap and its sustain, stays.
 */
export function withoutReplaced(comments: readonly NoteComment[], replaces: ReadonlyMap<string, readonly CommentKind[]>): NoteComment[] {
	const out: NoteComment[] = [];
	for (const c of comments) {
		const drop = replaces.get(c.eventId);
		if (!drop) {
			out.push(c);
			continue;
		}
		const kinds = c.kinds.filter((k) => !drop.includes(k));
		if (kinds.length === 0 && c.kinds.length > 0) continue;
		const challenges = c.challenges.filter((ch) => (ch === 'turn' ? kinds.includes('turning') : ch === 'closedU' ? kinds.includes('closedU') : true));
		out.push({
			...c,
			kinds,
			challenges,
			...(kinds.includes('turning') ? {} : { turn: undefined }),
			...(drop.includes('closedU') && !kinds.includes('sustained') ? { resonance: undefined } : {}),
		});
	}
	return out;
}
