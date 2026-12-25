/**
 * The words under the notes: where they come from, and when two of them are one word.
 */
import type { VocalLineEvent } from './types';

/**
 * What the singer's own words, readings, and melismas put under the notes: the
 * five channels by which a correction reaches the page. They describe one text,
 * so they travel as one object. Every caller builds it once and hands it on whole.
 */
export interface UnderlayChannels {
  /**
   * Per event id, the full syllable IPA for the underlay's NEAR line, the
   * one closest to the stave since the 2026-08-05 swap
   * (Dann, 2026-07-17: every lyric MELODY underlays gets two lines, IPA then
   * Cyrillic; "one vowel per syllable per rhythmic value" is the rule,
   * consonants included, never just the acoustic vowel). Verbatim from
   * Ilya's GraysonEngine; the renderer never synthesizes IPA (Dann's
   * tethering requirement, 2026-07-12). In production this is built by
   * `buildUnderlayResolvers` (`apps/web/.../vowel-resolver.ts`) walking
   * every event through its `.ipa` resolver; the demo fixture supplies its
   * own placeholder strings for the font lab instead. Not to be confused
   * with `SyllableInfo.verses`, which carries real sung text for OTHER
   * verses (§A.86) and must never be read as an IPA source (the two were
   * conflated here until a 2026-07-17 fix). WIRED since N.5:
   * `MarkupPane.svelte` passes it into `paginateScore`, and
   * `renderDemo` populates it too. This comment claimed the opposite until
   * N.10 corrected it on 8 August 2026.
   */
  ipaPreview?: Record<string, string>;
  /**
   * N.10b: the events whose syllable the resolver DECLINED to transcribe.
   *
   * Dann's ruling of 7 August, E.29 §5.1 ruled A: a withheld syllable
   * carries a mark at the syllable itself. `vowel-resolver.ts` abstains
   * where the score's per-note syllable count and the engine's per-word
   * count disagree, and that abstention is correct. What it was not, until
   * now, is visible: the syllable keeps its Cyrillic and simply has nothing
   * above it, which is why `RULE-the-page-walk.md` needed an item to catch
   * it and why Dann found it with a checklist rather than with his eye.
   *
   * The mark is drawn only where no IPA reached the column by any path, so
   * it can never displace a transcription, and it is fed into
   * `underlayHalfWidth` below, because ink the spacing engine cannot see is
   * ink that collides.
   */
  withheldIpa?: ReadonlySet<string>;
  /**
   * N.113. The notes the SINGER marked as a melisma continuation.
   *
   * WHY THE RENDERER NEEDS TELLING AT ALL. Its own melisma detection reads the
   * FILE: a note carrying `ev.syllable` followed by notes carrying none opens a
   * run. That is right for the engraving and blind to the singer, because on a
   * lyric-bearing score every note carries a syllable, so no run is ever found,
   * and on a score with no underlay none is. `{ kind: 'melisma' }` has existed
   * in the pairing map since N.55b and nothing has ever drawn it.
   *
   * IT IS NOT THE SAME AS A BLANK, and keeping the two apart is the whole
   * reason this is a set of its own rather than an inference from empty text.
   * A blanked note (N.111's seated run, and rider 0's vacated tail) draws
   * nothing and extends nothing: the singer removed the word. A marked note
   * draws nothing and DOES extend: the singer is sustaining the word. Read off
   * an empty cell the two are identical, and one of them would grow an extender
   * it has no business having.
   *
   * A marked note draws no Cyrillic, no IPA and no withheld siglum, and this
   * file enforces that itself rather than trusting the caller to have blanked
   * it, so the two facts cannot come apart.
   */
  melismaPreview?: ReadonlySet<string>;
  /**
   * N.55b, R6 (Dann, E.47). Per event id, the Cyrillic the SINGER paired
   * to this note, overriding `ev.syllable?.text`. A score that arrived
   * with no lyric underlay carries no Cyrillic at all by the data model
   * (`VocalLineEvent.syllable`), so without this channel a pairing can put IPA
   * under a note and never the word it transcribes. Fed into
   * `underlayHalfWidth` for the same reason `withheldIpa` is: ink the
   * spacing engine cannot see is ink that collides.
   */
  cyrPreview?: Record<string, string>;
  /**
   * N.113b item 3. Per event id, WHERE INSIDE ITS WORD the syllable the singer
   * paired to this note stands, overriding `ev.syllable?.type`.
   *
   * WHY IT HAS TO EXIST: `cyrPreview` above overrides the TEXT and nothing
   * overrode the word position, so this file drew hyphens and extenders from
   * the file's own word division while drawing the singer's words. The two
   * agree only while every seat sits where the publisher's underlay put it.
   * The moment one moves, which is what a melisma mark does to every seat after
   * it, the file says `start` under a syllable that ends a word.
   *
   * WHAT IT COST, Dann's eye on the page 2026-09-07 late: he marked a melisma
   * on the B♭3 of measure 7 of Without Sun no. 1, whose sustain belongs to the
   * word-final «ня» of «песня», and the page drew a raised HYPHEN, which says
   * the word continues, where the baseline extender belonged. `pairings.ts`'s
   * `pairedSyllableType` is the canonical statement of the rule that fills this.
   */
  sylTypePreview?: Record<string, 'whole' | 'start' | 'middle' | 'end'>;
}

/** The Cyrillic under a note: the singer's pairing over the file's own syllable, and empty where neither has one. */
export const wordUnder = (ev: VocalLineEvent, options: UnderlayChannels): string => options.cyrPreview?.[ev.id] ?? ev.syllable?.text ?? '';

/** Whether a syllable typed `b` carries on the word a syllable typed `a` left open. */
export const wordRunsOn = (a: string | undefined, b: string | undefined): boolean => (a === 'start' || a === 'middle') && (b === 'middle' || b === 'end');

/**
 * Whether `ev` continues the word `prevEv` opened or carried: the same test the
 * hyphen loop applies to consecutive underlay entries, on the same text and
 * syllable-type sources the drawing reads.
 */
export function joinsWord(prevEv: VocalLineEvent, ev: VocalLineEvent, options: UnderlayChannels): boolean {
  const a = options.sylTypePreview?.[prevEv.id] ?? prevEv.syllable?.type;
  const b = options.sylTypePreview?.[ev.id] ?? ev.syllable?.type;
  return wordRunsOn(a, b) && wordUnder(prevEv, options) !== '' && wordUnder(ev, options) !== '';
}
