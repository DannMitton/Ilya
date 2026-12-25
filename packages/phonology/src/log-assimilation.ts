/**
 * THE LOG FOLLOWS THE WORD through regressive voicing: each consonant's entry takes the sound that the word's IPA carries at that
 * consonant's own place, so the word card and the printed line say the same thing.
 *
 * The log is built letter by letter before voicing passes through the word (`applyRegressiveVoicing`, Grayson 2012, p. 247). Until
 * lane 202 this step asked only whether the entry's old sound still appeared ANYWHERE in its syllable. That fails where the
 * syllable holds the same sound twice: сгустится [zɡusʲ ˈtʲi tːsʌ] kept [s] on its first ⟨с⟩ because the syllable also ends in
 * [sʲ], and сорвавшись [sɑr ˈvɑf ʃɨsʲ] kept [v] on its second ⟨в⟩ because of its first.
 *
 * It now walks the log and the IPA side by side. Voicing swaps a sound for one of the same length, so each entry lines up with one
 * stretch of the IPA. Where the two do not line up (an unusual cluster), it stops and leaves the rest to the syllable test.
 *
 * WHEN IT FAILS: a card shows a voiced consonant where the line shows its voiceless partner, or the reverse. The whole library is
 * checked in apps/web `card-line-agreement.pipeline.test.ts`.
 */
import type { SyllableData } from './engine-types';
import type { TranscriptionLogEntry } from './log-entry';

type Pairs = Readonly<Record<string, string>>;

/** Give each consonant entry the voicing that the word's IPA has at its place, flagged as `voicingAssimilation`. */
export function followVoicing(log: TranscriptionLogEntry[], syllables: readonly SyllableData[], voiced: Pairs, voiceless: Pairs): void {
  const flat = syllables.map((s) => s.ipa).join('');
  let at = 0;
  let k = 0;
  for (; k < log.length; k++) {
    const entry = log[k];
    if (!entry.ipa) continue;
    if (!flat.startsWith(entry.ipa, at)) {
      const heard = entry.features?.type === 'consonant' ? [voiceless[entry.ipa], voiced[entry.ipa]].find((s) => s && flat.startsWith(s, at)) : undefined;
      if (!heard) break;
      change(entry, heard, heard === voiceless[entry.ipa]);
    }
    at += entry.ipa.length;
  }
  for (const entry of log.slice(k)) bySyllable(entry, syllables[entry.syllableIndex]?.ipa, voiced, voiceless);
}

/** The older test, for the letters after a place where the log and the IPA part: the entry's sound is gone from its syllable, and its partner is there. */
function bySyllable(entry: TranscriptionLogEntry, ipa: string | undefined, voiced: Pairs, voiceless: Pairs): void {
  if (entry.features?.type !== 'consonant' || !ipa || ipa.includes(entry.ipa)) return;
  const heard = [voiceless[entry.ipa], voiced[entry.ipa]].find((s) => s && ipa.includes(s));
  if (heard) change(entry, heard, heard === voiceless[entry.ipa]);
}

function change(entry: TranscriptionLogEntry, heard: string, devoiced: boolean): void {
  entry.ipa = heard;
  entry.features.voicingAssimilation = true;
  entry.features[devoiced ? 'devoiced' : 'voiced'] = true;
}
