/**
 * THE GEMINATE TOGGLE: every long consonant written one way, doubled [tt] or with a length mark [tː] (lane 161).
 *
 * Grayson writes a long consonant either way: "a doubled symbol and a length mark" carry the same message (p. 226). Ilya's
 * default is the doubled symbol; the toggle in CONTROLS (IPA) writes the length mark. Dann's ruling (2026-12-03, OPEN.md):
 * the toggle is GLOBAL, an appearance preference, never per word (confirmed 2026-12-16).
 *
 * The engine prints long consonants in several shapes, depending on the rule that made them:
 *   split by a syllable space      ванна ˈvɑn nɑ, сумма ˈsum mɑ
 *   split by a stress mark         отдать ɑd ˈdɑtʲ, кассир kɑsʲ ˈsʲir
 *   inside one syllable or clitic  класс ˈkɫɑss, жжёт ˈʒʒot, с сыном ˈssɨ nʌm
 *   a merged cluster, with ː       бесшумно bʲɪ ˈʃːum nʌ, сжигать ʒːɨ ˈɡɑtʲ (pp. 235-236), с шумом ˈʃːu mʌm
 *   a long affricate               младший ˈmɫɑ tʃːɨj, поджёг pɑ ˈdʒːok (p. 237), отца ɑ ˈtːsɑ (p. 238), вотчина ˈvotʲ tʃʲi nʌ
 *
 * Before lane 161 the toggle was one regular expression that joined only the first shape (`applyNotationPreferences`, notation-preferences.ts), so
 * everything else printed the same in both positions, and от тебя printed a malformed [ɑtːʲi]. Here every shape is first read into
 * ONE internal form, a long consonant (its segment, and the separator, if any, that the engine put between its halves), and then
 * written out in the chosen notation:
 *
 *   doubled (default)  the segment twice: ˈkɫɑss, bʲɪ ˈʃʃum nʌ, ˈmɫɑ tʃʃɨj
 *   length mark        the segment once with ː: ˈkɫɑsː, bʲɪ ˈʃːum nʌ, ˈmɫɑ tʃːɨj
 *   split by a space   two symbols in BOTH notations: ˈvɑn nɑ, ɑd ˈdɑtʲ. "A length mark can't straddle a boundary" (Dann,
 *                      2026-12-16 04:10 UTC). The page's default division keeps both halves in the later syllable (Dann, 04:07 UTC,
 *                      apps/web geminate-letters.ts), as Grayson prints them (отдать /ɑ ˈdːɑtʲ/, p. 227), so a split pair
 *                      is one the singer dragged apart, or MELODY's notes.
 *
 * Only IDENTICAL segments pair: от тебя (hard [t], soft [tʲ]; palatalization does not cross a preposition, pp. 249-250) is two
 * consonants, not one long one. щ (ʃʲʃʲ, ʃʲː) belongs to its own toggle and is left alone here; the UI cascades the two.
 *
 * A long AFFRICATE doubles its long half (Dann, 2026-12-16): `LONG_AFFRICATES` is the one place that says how.
 *
 * WHEN IT FAILS: a long consonant prints differently from its neighbours in one toggle position (бесшумно keeps [ʃː] with the toggle
 * on doubled), or a short consonant is doubled. `tests/geminate-notation.test.ts` pins every shape above in both positions.
 */

export type GeminateNotation = 'doubled' | 'mark';

/**
 * Each long affricate: its length-mark form, as Grayson prints it and the engine writes it, and its doubled form. THE SWITCH POINT.
 * Grayson marks the half that is long (read from page images, 2026-12-16): the fricative in тш, дш, чш /tʃː/ and дж, тж [dʒː]
 * (p. 237); the stop in тч, дч /tʲːʃʲ/ (p. 237, "double-stopped") and тц, дц, тс /tːs/ (p. 238, "an elongated stop on the
 * /t/-portion"). He never prints an affricate doubled; he doubles only the fricatives щ /ʃʲʃʲ/ (p. 171) and жж [ʒʲʒʲ] (p. 174).
 * RULED (Dann, 2026-12-16 03:52 UTC, "Double the long half"): the doubled form doubles the same half, so [tʃʃ], [dʒʒ], [tʲtʃʲ], [tts].
 */
const LONG_AFFRICATES: Readonly<Record<string, { mark: string; doubled: string; stop: string; fric: string; long: 'stop' | 'fric' }>> = {
  'tʃ': { mark: 'tʃː', doubled: 'tʃʃ', stop: 't', fric: 'ʃ', long: 'fric' },
  'dʒ': { mark: 'dʒː', doubled: 'dʒʒ', stop: 'd', fric: 'ʒ', long: 'fric' },
  'tʃʲ': { mark: 'tʲːʃʲ', doubled: 'tʲtʃʲ', stop: 'tʲ', fric: 'ʃʲ', long: 'stop' },
  'ts': { mark: 'tːs', doubled: 'tts', stop: 't', fric: 's', long: 'stop' },
  'tʲsʲ': { mark: 'tʲːsʲ', doubled: 'tʲtʲsʲ', stop: 'tʲ', fric: 'sʲ', long: 'stop' },
  'dʒʲ': { mark: 'dʲːʒʲ', doubled: 'dʲdʒʲ', stop: 'dʲ', fric: 'ʒʲ', long: 'stop' },
  'dz': { mark: 'dːz', doubled: 'ddz', stop: 'd', fric: 'z', long: 'stop' },
  'dzʲ': { mark: 'dʲːzʲ', doubled: 'dʲdzʲ', stop: 'dʲ', fric: 'zʲ', long: 'stop' },
};
const AFFRICATES = Object.keys(LONG_AFFRICATES).sort((a, b) => b.length - a.length);
/** Engine forms already long: every mark form, plus the engine's tʃː-style mark on the soft and voiced ones. */
const LONG_FORMS: ReadonlyArray<[string, string]> = Object.entries(LONG_AFFRICATES)
  .flatMap(([seg, f]): Array<[string, string]> => [[f.mark, seg], [seg + 'ː', seg]])
  .sort((a, b) => b[0].length - a[0].length);
const CONSONANT = /^[bdɡgfklɫmnɲprstvxzʃʒɣ]ʲ?/;
const SHCHA = /^ʃʲ(ʃʲ|ː)?/; // щ: its own toggle's
const SEPARATOR = /^[ ˈˌ]+/;

type Token =
  | { kind: 'seg'; seg: string; long: boolean; split: string }
  | { kind: 'sep' | 'other'; text: string };

function tokenize(ipa: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < ipa.length) {
    const rest = ipa.slice(i);
    const longForm = LONG_FORMS.find(([form]) => rest.startsWith(form));
    let m: RegExpMatchArray | null;
    if (longForm) { out.push({ kind: 'seg', seg: longForm[1], long: true, split: '' }); i += longForm[0].length; continue; }
    if ((m = rest.match(SHCHA))) { out.push({ kind: 'other', text: m[0] }); i += m[0].length; continue; }
    if ((m = rest.match(SEPARATOR))) { out.push({ kind: 'sep', text: m[0] }); i += m[0].length; continue; }
    const seg = AFFRICATES.find((a) => rest.startsWith(a)) ?? rest.match(CONSONANT)?.[0];
    if (seg) {
      const long = ipa[i + seg.length] === 'ː';
      out.push({ kind: 'seg', seg, long, split: '' });
      i += seg.length + (long ? 1 : 0);
      continue;
    }
    out.push({ kind: 'other', text: ipa[i] });
    i += 1;
  }
  return out;
}

/** Two short segments that make one long one: identical (n n), a stop and the affricate it begins (tʲ tʃʲ, t ts), or an affricate and
 *  the fricative it ends in, where that half is the long one (tʃ ʃ: под шапкой /pɑ tʃː/, p. 237). */
function joined(a: string, b: string): string | null {
  if (a === b) return a;
  if (LONG_AFFRICATES[b]?.long === 'stop' && LONG_AFFRICATES[b].stop === a) return b;
  if (LONG_AFFRICATES[a]?.long === 'fric' && LONG_AFFRICATES[a].fric === b) return a;
  return null;
}

/** Read the engine's shapes into one form: a long segment, with the separator the engine put between its halves. */
function readLong(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const a = tokens[i];
    if (a.kind === 'seg' && !a.long) {
      const sep = tokens[i + 1]?.kind === 'sep' ? (tokens[i + 1] as { text: string }).text : '';
      const b = tokens[i + 1 + (sep ? 1 : 0)];
      const seg = b?.kind === 'seg' && !b.long ? joined(a.seg, b.seg) : null;
      if (seg) {
        out.push({ kind: 'seg', seg, long: true, split: sep });
        i += sep ? 2 : 1;
        continue;
      }
    }
    out.push(a);
  }
  return out;
}

function write(t: Token, notation: GeminateNotation): string {
  if (t.kind !== 'seg') return t.text;
  if (!t.long) return t.seg;
  const aff = LONG_AFFRICATES[t.seg];
  // Split by a syllable or word space: two symbols in both notations, "because a length mark can't straddle a boundary" (Dann).
  if (t.split.includes(' ')) return halvesOf(t.seg).join(t.split);
  if (notation === 'mark') return t.split + (aff ? aff.mark : t.seg + 'ː');
  return t.split + (aff ? aff.doubled : t.seg + t.seg);
}

/** The two halves of a long segment, as the doubled notation writes them: n → [n, n], tʃ → [tʃ, ʃ], ts → [t, ts] (`LONG_AFFRICATES`). */
function halvesOf(seg: string): [string, string] {
  const aff = LONG_AFFRICATES[seg];
  if (!aff) return [seg, seg];
  return aff.long === 'stop' ? [aff.stop, seg] : [seg, aff.fric];
}

/** A letter's IPA split into the two halves of one long consonant (бесшумно ⟨сш⟩ ʃː → [ʃ, ʃ]; ⟨дш⟩ tʃː → [tʃ, ʃ]), or null. */
export function splitLong(ipa: string): [string, string] | null {
  const tokens = tokenize(ipa);
  const t = tokens[0];
  return tokens.length === 1 && t.kind === 'seg' && t.long ? halvesOf(t.seg) : null;
}

/** Whether two letters' IPA are the two halves of one long consonant (н n + н n; т tʲ + ч tʃʲ). */
export function isLongPair(a: string, b: string): boolean {
  const [x, y] = [tokenize(a), tokenize(b)];
  return x.length === 1 && y.length === 1 && x[0].kind === 'seg' && y[0].kind === 'seg' && !x[0].long && !y[0].long && joined(x[0].seg, y[0].seg) !== null;
}

/** Write every long consonant in `ipa` doubled or with a length mark. Short consonants and everything else pass through unchanged. */
export function renderGeminates(ipa: string, notation: GeminateNotation): string {
  return readLong(tokenize(ipa)).map((t) => write(t, notation)).join('');
}
