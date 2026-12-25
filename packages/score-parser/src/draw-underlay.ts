/**
 * The two lines of words under a system: where they stand, and their hyphens, extenders, and marks.
 */
import { breakText } from './break-mark';
import type { DrawnNotes } from './draw-note';
import { INK, IPA_INK } from './ink';
import type { MelismaRuns } from './melisma-runs';
import { escAttr, escText } from './printed-marks';
import { round2 } from './round2';
import type { DrawnWord } from './staff-drawing';
import type { Placed, StaffFrame } from './staff-frame';
import { wordRunsOn } from './underlay-channels';
import { CYR_FONT_FAMILY, CYR_FONT_SIZE, HYPHEN_HALF, HYPHEN_PAD, IPA_FONT_FAMILY, IPA_FONT_SIZE, IPA_TO_CYR_BASELINE, LINE_END_HYPHEN_OFFSET_PX, WITHHELD_SIGLA, clampHyphenX } from './underlay-metrics';
import { estimateCyrillicWidthPx } from './underlay-widths';

/** One note's words, its x, and where the letters stand on it. */
export interface UnderlayEntry {
  x: number;
  cyr: string;
  ipa: string;
  brk: boolean;
  withheld: boolean;
  align: 'middle' | 'start';
  sylType?: 'whole' | 'start' | 'middle' | 'end';
  evId: string;
}

/** Draws the words. `foot` is the baseline of the lower line, and `firstWord` the first Cyrillic on it. */
export function drawUnderlay(frame: StaffFrame, placed: readonly Placed[], notes: DrawnNotes, melisma: MelismaRuns): { foot: number; firstWord: DrawnWord | null } {
  const { parts, ink, staffBottom } = frame;
  const { underlay, breaks } = notes;
  // Underlay baselines: clear of the lowest ink, never above the classic
  // fixed offsets (compact systems keep their compact look).
  //
  // IPA IS THE NEAR LINE, Cyrillic beneath it (Dann's ruling, 2026-08-05).
  // Two reasons, and neither is cosmetic. Transcribe's word stack is already
  // IPA over Cyrillic (`Paper/WordStack.svelte:172, :181`), and Ilya's output
  // is ONE study document, so a singer learns the reading order once and
  // never relearns it when the score pages begin. And the IPA is the line
  // acted on at the moment of phonation, so it belongs nearest the notes:
  // Gould r13 asks the text to sit as close to the stave as it can and does
  // not say which line, so this serves her rationale rather than departing
  // from it (INFERENCE, r13 states no order for a pronunciation line; r45's
  // original-language-nearest rule governs two LANGUAGES, and IPA is not a
  // second language but a pronunciation guide, which she treats separately
  // at r49 and r50 without ordering it).
  const ipaY = Math.max(staffBottom + 28, Math.ceil(ink.lowest) + 14);
  const cyrY = ipaY + IPA_TO_CYR_BASELINE;
  for (const u of underlay) {
    if (u.cyr) parts.push(`<text x="${u.x}" y="${cyrY}" text-anchor="${u.align}" font-size="${CYR_FONT_SIZE}" font-family="${CYR_FONT_FAMILY}" fill="${INK}">${escText(u.cyr)}</text>`);
    // IPA is ALWAYS upright, in the app's 'IPA Vowel Sans' subset (Mitton 2020
    // §§4.6.6–4.6.7 via Grayson): italics flatten double-storey [a] toward
    // single-storey, destroying the bright-a / dark-a contrast that sung
    // Russian depends on (dark [ɑ] default, bright [a] interpalatal only).
    //
    // `data-ipa-of` IS A HANDLE, N.141. The selection squircle captures the
    // note AND its IPA syllable, so it has to find the syllable that belongs to
    // the note; the column's x is not a safe key, because a melisma's syllable
    // is left-anchored rather than centred. Same stamping as `data-withheld`.
    if (u.ipa) parts.push(`<text data-ipa-of="${escAttr(u.evId)}" x="${u.x}" y="${ipaY}" text-anchor="${u.align}" font-size="${IPA_FONT_SIZE}" fill="${IPA_INK}" font-family="${IPA_FONT_FAMILY}">${escText(u.ipa)}</text>`);
    else if (u.withheld) parts.push(withheldSigla(u, ipaY));
    if (u.brk) parts.push(breakText(u, escAttr(u.evId), ipaY, IPA_FONT_SIZE, IPA_FONT_FAMILY));
  }
  // Phonation breaks: [#] on the IPA line, in full ink for attention.
  for (const bx of breaks) {
    parts.push(`<text data-analysis="phonation-break" x="${bx}" y="${ipaY}" text-anchor="middle" font-size="${IPA_FONT_SIZE}" fill="${INK}" font-family="${IPA_FONT_FAMILY}">[#]</text>`);
  }
  drawHyphens(frame, placed, underlay, cyrY);
  drawExtenders(frame, underlay, melisma, cyrY);
  const first = underlay.find((u) => u.cyr);
  return { foot: cyrY, firstWord: first ? { text: first.cyr, x: first.x, y: cyrY, align: first.align } : null };
}

/** A hyphen centred at `hx`, over the words' baseline, named by the syllable it follows. The Loupe draws one of its own with this. */
export function hyphenMark(hx: number, baseline: number, id: string): string {
  const y = baseline - 4; // raised to roughly x-height midpoint
  return `<line x1="${round2(hx - HYPHEN_HALF)}" y1="${y}" x2="${round2(hx + HYPHEN_HALF)}" y2="${y}" stroke="${INK}" stroke-width="1" data-hyphen="${escAttr(id)}"/>`;
}

/**
 * N.10b: the withheld sigla, standing in the IPA line's slot, sitting on
 * the same baseline as the transcription it replaces. Tagged
 * `data-withheld` with the event id, matching `data-hyphen` and
 * `data-extender`, so the mark is addressable in the DOM.
 */
function withheldSigla(u: UnderlayEntry, ipaY: number): string {
  const g = WITHHELD_SIGLA;
  const r = g.diameterPx / 2;
  // Melisma openings are left-anchored (Gould r5) and everything else is
  // centred, so the sigla follows whichever anchor its column uses.
  const cx = round2(u.align === 'start' ? u.x + r : u.x);
  const cy = round2(ipaY - g.baselineLiftPx);
  // The glyph is centred in the ring, not baselined, because the ring is
  // now what sits on the line.
  const sc = g.glyphPx / g.h;
  const tx = round2(cx - sc * (g.x + g.w / 2));
  const ty = round2(cy - sc * (g.y + g.h / 2));
  // The stroke straddles the path, so the drawn radius is pulled in by
  // half the ring to keep the OUTER diameter at `diameterPx`, which is
  // what `WITHHELD_SIGLA_WIDTH_PX` promised the spacing engine.
  const ringR = round2(r - g.ringPx / 2);
  return (
    `<g data-withheld="${escAttr(u.evId)}">` +
      `<circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="${g.colour}" stroke-width="${g.ringPx}"/>` +
      `<g transform="translate(${tx} ${ty}) scale(${sc.toFixed(5)})" fill="${g.colour}"><path d="${g.path}"/></g>` +
    `</g>`
  );
}

/**
 * Measured advances, not a character count. The old `s.length * 7.5`
 * overstated any string with modifier letters by more than twice, so
 * hyphen and extender ends were computed from a width the glyphs never
 * occupied (`underlay-widths.ts`).
 */
const cyrWidth = (s: string): number => estimateCyrillicWidthPx(s, CYR_FONT_SIZE);
const rightEdgeOf = (u: UnderlayEntry): number => (u.align === 'start' ? u.x + cyrWidth(u.cyr) : u.x + cyrWidth(u.cyr) / 2);
const leftEdgeOf = (u: UnderlayEntry): number => (u.align === 'start' ? u.x : u.x - cyrWidth(u.cyr) / 2);

/**
 * Hyphens and extenders (melisma build 2; Dann's Gould extraction,
 * rules 26–40). The distinction is semantic: a hyphen is RAISED and
 * means the word continues; an extender sits ON THE BASELINE at
 * staff-line thickness and means the word has ended while its final
 * sound continues, running to the last notehead and no further.
 */
function drawHyphens(frame: StaffFrame, placed: readonly Placed[], underlay: readonly UnderlayEntry[], cyrY: number): void {
  const { parts } = frame;
  const noteXs = placed.filter((p) => p.ev.type === 'note').map((p) => p.x);

  // Hyphens: between consecutive syllables of one word (start|middle
  // followed by middle|end). One per gap; wide gaps fill at intervals;
  // a hyphen never sits directly under a note column (nudged clear).
  // An entry with IPA alone sits inside a syllable, so it is no neighbour here (c-D4).
  const words = underlay.filter((u) => u.cyr);
  const hyphenAt = (hx: number, id: string): void => {
    parts.push(hyphenMark(hx, cyrY, id));
  };
  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i];
    const b = words[i + 1];
    if (!wordRunsOn(a.sylType, b.sylType)) continue;
    const from = rightEdgeOf(a) + HYPHEN_PAD;
    const to = leftEdgeOf(b) - HYPHEN_PAD;
    // N.129 step 2: never omitted (Dann, 2026-09-14). A gap narrower than the
    // hyphen falls to `clampHyphenX`'s guard, which centres it.
    const count = Math.max(1, Math.floor((to - from) / 60));
    for (let k = 1; k <= count; k++) {
      let hx = from + ((to - from) * k) / (count + 1);
      if (noteXs.some((x2) => Math.abs(x2 - hx) < 7)) hx += 8; // clear of note columns
      hx = clampHyphenX(hx, from, to); // N.11: the nudge above is unbounded
      hyphenAt(hx, a.evId);
    }
  }

  // N.155: a word broken across a system. The paginator renders each system
  // as its own slice, so the loop above never sees the pair that straddles the
  // break. But `start` or `middle` on the slice's last syllable already
  // means a further syllable exists, and it can only be on the next system, so
  // the slice draws the hyphen itself. It reserves no room: it sits in the
  // trailing space `columnAdvance` leaves after the last syllable. If the
  // continuation never arrives (malformed underlay, or a whole score rendered
  // in one call), the result is one spurious hyphen and nothing worse.
  // The last entry that CARRIES Cyrillic: a melisma's continuation notes are
  // entries too (IPA only, no Cyrillic), and they trail the syllable they hold.
  const lastU = words[words.length - 1];
  if (lastU && (lastU.sylType === 'start' || lastU.sylType === 'middle')) {
    hyphenAt(rightEdgeOf(lastU) + LINE_END_HYPHEN_OFFSET_PX, lastU.evId);
  }
}

/** Extenders: a word-final syllable (whole|end) opening a melisma. */
function drawExtenders(frame: StaffFrame, underlay: readonly UnderlayEntry[], melisma: MelismaRuns, cyrY: number): void {
  const { parts, staffLineT } = frame;
  for (const u of underlay) {
    if ((u.sylType === 'whole' || u.sylType === 'end') && melisma.endX.has(u.evId)) {
      const x1 = rightEdgeOf(u) + 3;
      const x2 = melisma.endX.get(u.evId)! + 6;
      if (x2 > x1) {
        parts.push(`<line x1="${round2(x1)}" y1="${cyrY}" x2="${round2(x2)}" y2="${cyrY}" stroke="${INK}" stroke-width="${staffLineT}" data-extender="${escAttr(u.evId)}"/>`);
      }
    }
  }
}
