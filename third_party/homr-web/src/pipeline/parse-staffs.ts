// Changed by the Ilya project, 2026-10-05: drops lower2 as well as lower on a single staff, as homr main does (staff_parsing_tromr.py, 560ca5c), the same result for model 396; maps note positions back to the input image with model 465. 0.2.0-ilya.3 (2026-10-06): the number of voices is the largest system's. 0.2.0-ilya.4 (2026-10-06): a system that does not print the top staff gives that voice rests, and its grand staff stays with the piano. 0.2.0-ilya.5 (2026-10-08): a piano whose brace was not found is joined into its grand staff. 0.2.0-ilya.14 (2026-12-24): a piano detected apart from the voices above it is joined to their system, and a system with fewer voices keeps its piano with the piano. 0.2.0-ilya.15 (2026-12-25): the pieces of a system that homr detected apart are joined where the page prints the line at their left edge.
/**
 * staff_parsing.py's parse_staffs and parse_staff_image, with
 * staff_parsing_tromr.py's predict_best between them: canvas, encoder,
 * decoder, and the lower-position filter for a single staff.
 */

import { median } from "../image/numeric.js";
import { followsHomrMain } from "../model/homr-version.js";
import { barLengthsMain } from "../musicxml/generate-main.js";
import { type Ratio, compareRatio, ratio } from "../transformer/duration.js";
import { EMPTY, isLowerPosition } from "../transformer/vocabulary.js";
import type { OpenCv } from "../cv/opencv.js";
import type { GrayImage } from "../image/plane.js";
import { DetectionError, type StaffCanvas } from "../model/pipeline.js";
import {
  createMultiStaff,
  type MultiStaff,
  mergeMultiStaffs,
  mergeStaffs,
  type Staff,
} from "../model/staff.js";
import type { ModelSession } from "../models/session.js";
import {
  type DecodeOptions,
  runDecoder,
  type TokenSequence,
} from "../transformer/decoder.js";
import { encodeCanvas } from "../transformer/encoder.js";
import { removeDuplicatedSymbols } from "../transformer/remove-duplicated-symbols.js";
import {
  createEncodedSymbol,
  type DecodedSymbol,
  type EncodedSymbol,
  NEWLINE,
} from "../transformer/symbol.js";
import {
  ensureSameNumberOfStaffs,
  type PointMapping,
  prepareStaffImageWithMapping,
  staffRegions,
} from "./staff-image.js";

/**
 * homr main's parse_staff_image (staff_parsing.py, commit 560ca5c): every
 * symbol with coordinates, chords excepted, gets them mapped back to the
 * input image.
 */
function withImageCoordinates(
  symbols: readonly DecodedSymbol[],
  toPage: PointMapping,
  pageToInput: PointMapping
): DecodedSymbol[] {
  return symbols.map((symbol) => {
    const center = symbol.coordinates;
    if (
      center === null ||
      symbol.rhythm.startsWith("chord") ||
      Number.isNaN(center.x) ||
      Number.isNaN(center.y)
    ) {
      return symbol;
    }
    return { ...symbol, imageCoordinates: pageToInput(toPage(center)) };
  });
}

export interface TransformerSessions {
  readonly decoder: ModelSession;
  readonly encoder: ModelSession;
}

/** predict_best: a single staff keeps no symbol placed on a lower staff. */
export function filterPositions(
  symbols: TokenSequence,
  isGrandstaff: boolean
): DecodedSymbol[] {
  return isGrandstaff
    ? [...symbols]
    : symbols.filter((symbol) => !isLowerPosition(symbol.position));
}

/** parse_staff_tromr on a prepared canvas: what tokens-<n>.json holds. */
export async function parseStaffCanvas(
  sessions: TransformerSessions,
  canvas: StaffCanvas,
  options: DecodeOptions = {}
): Promise<DecodedSymbol[]> {
  const context = await encodeCanvas(
    sessions.encoder,
    sessions.decoder,
    canvas.image
  );
  try {
    const symbols = await runDecoder(sessions.decoder, context, options);
    return filterPositions(symbols, canvas.staff.isGrandstaff);
  } finally {
    context.dispose();
  }
}

/**
 * The per-voice tail of parse_staffs: an empty staff is skipped, every other
 * staff gains a newline, and the voice is cleaned once.
 */
export function joinVoice(
  staffs: readonly (readonly EncodedSymbol[])[]
): EncodedSymbol[] {
  const voice: EncodedSymbol[] = [];
  for (const staff of staffs) {
    if (staff.length > 0) {
      voice.push(...staff, createEncodedSymbol(NEWLINE));
    }
  }
  return removeDuplicatedSymbols(voice);
}

export interface ParseStaffsOptions extends DecodeOptions {
  /** After each staff's canvas ("dewarp") and after its tokens ("staff"), with the staffs done and the page's count. */
  readonly onStaff?: (
    stage: "dewarp" | "staff",
    done: number,
    total: number
  ) => void;
  /** With model 465: maps page pixels back to the input image, to fill imageCoordinates (Ilya project, after homr main). */
  readonly pageToInput?: PointMapping;
}

/**
 * Added by the Ilya project (0.2.0-ilya.4). For each system, how many voices
 * down its first staff goes.
 *
 * In a song the voice's staff is printed above the piano's, and where the
 * voice rests for some bars an engraver may leave its staff out: the system
 * is the piano's grand staff alone (Kabalevsky op. 52, nos. 4 and 7). homr
 * gives each system's staffs to the voices from the top, so the piano's
 * grand staff of such a system became the voice. A musician reads that
 * system as the voice resting and the piano playing, each in its own part.
 *
 * So, with model 465: take the first of the largest systems as the page's
 * layout. When it has single staffs above its first grand staff, and a
 * system begins with a grand staff, that system's staffs move down by the
 * number of those single staffs, as long as they still fit. Every other
 * system, and every page whose systems all begin alike, keeps homr's order
 * (offset 0).
 */
export function systemOffsets(
  systems: readonly MultiStaff[],
  voiceCount: number
): number[] {
  const offsets = systems.map(() => 0);
  if (!followsHomrMain()) {
    return offsets;
  }
  const layout = systems.find((system) => system.staffs.length === voiceCount);
  const above =
    layout === undefined
      ? -1
      : layout.staffs.findIndex((staff) => staff.isGrandstaff);
  if (above <= 0) {
    return offsets;
  }
  return systems.map((system) => {
    const [first] = system.staffs;
    return first?.isGrandstaff && system.staffs.length + above <= voiceCount
      ? above
      : 0;
  });
}

/**
 * Added by the Ilya project (0.2.0-ilya.5). The piano of a system whose brace
 * homr did not find, joined into the grand staff it is.
 *
 * In a song the piano is printed on two staffs joined by a brace, below the
 * voice. homr makes the two one grand staff only where it scores the brace;
 * where it does not, the piano arrives as two single staffs at the bottom of
 * a system of single staffs (Grechaninov op. 20 no. 4, the last systems of
 * pages 2 and 5: voice, piano, piano; Varlamov, «Скажи, зачем?», the first
 * system of page 3). The page then holds systems of different shapes, homr's
 * regrouping by the grand-staff flags cannot match them, and a piano staff
 * becomes the voice.
 *
 * A musician reads the bottom two staffs of such a system as its piano,
 * because the page's other systems show the piano there. So, with model 465:
 * on a page where a single staff stands directly above a grand staff (a
 * voice over its piano), a system of two or more single staffs and no grand
 * staff has its bottom two merged into one grand staff, as homr merges a
 * pair it finds a brace for. A system with a grand staff directly below it
 * is left alone: its single staffs are voices over that piano (a duet).
 */
export function joinUnbracedPianos(
  multiStaffs: readonly MultiStaff[]
): readonly MultiStaff[] {
  if (!followsHomrMain()) {
    return multiStaffs;
  }
  const flat = multiStaffs
    .flatMap((system) => system.staffs)
    .sort((a, b) => a.minY - b.minY);
  const songLayout = flat.some(
    (staff, i) => !staff.isGrandstaff && flat[i + 1]?.isGrandstaff === true
  );
  if (!songLayout) {
    return multiStaffs;
  }
  return multiStaffs.map((system) => {
    const { staffs } = system;
    if (staffs.length < 2 || staffs.some((staff) => staff.isGrandstaff)) {
      return system;
    }
    const last = staffs.at(-1);
    const next = flat.find((staff) => last !== undefined && staff.minY > last.maxY);
    const upper = staffs.at(-2);
    if (next?.isGrandstaff === true || upper === undefined || last === undefined) {
      return system;
    }
    let piano: Staff;
    try {
      piano = mergeStaffs(upper, last);
    } catch (error) {
      if (error instanceof DetectionError) {
        return system;
      }
      throw error;
    }
    return createMultiStaff([...staffs.slice(0, -2), piano], system.connections);
  });
}

/** The top left and bottom left of a staff, and the space between two of its lines. */
function leftEdge(staff: Staff): { bottom: number; top: number; unit: number; x: number } {
  const first = staff.grid.reduce((a, b) => (b.x < a.x ? b : a));
  return {
    bottom: first.y.at(-1) ?? first.y[4],
    top: first.y[0],
    unit: (first.y[4] - first.y[0]) / 4,
    x: first.x,
  };
}

/** How much of the way down a line must be printed for it to join two staffs. */
const PRINTED_LINE = 0.9;
/** The part of the paper's grey below which a pixel is ink. */
const INK = 0.55;

/**
 * Whether a line is printed at the left edge from the staff `upper` down to
 * the staff `lower`, straight, but as slanted as a scanned page may stand.
 */
export function printedLineJoins(
  page: GrayImage,
  upper: Staff,
  lower: Staff
): boolean {
  const from = leftEdge(upper);
  const to = leftEdge(lower);
  const unit = Math.min(from.unit, to.unit);
  const top = Math.trunc(from.bottom + unit / 2);
  const rows = Math.trunc(to.top - unit / 2) - top;
  const left = Math.max(1, Math.trunc(Math.min(from.x, to.x) - 3 * unit));
  const right = Math.min(page.width - 2, Math.trunc(Math.min(from.x, to.x) + 2 * unit));
  if (rows < 2 * unit || top < 0 || top + rows > page.height || right <= left) {
    return false;
  }
  const greys: number[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let x = left; x <= right; x += 1) {
      greys.push(page.data[(top + row) * page.width + x] ?? 0);
    }
  }
  const ink = median(greys) * INK;
  const isInk = (x: number, y: number): boolean =>
    (page.data[y * page.width + x] ?? 0) < ink;
  const lean = Math.trunc(1.5 * unit);
  for (let start = left; start <= right; start += 1) {
    for (let slant = -lean; slant <= lean; slant += 1) {
      if (start + slant < left || start + slant > right) {
        continue;
      }
      let missing = 0;
      const allowed = (1 - PRINTED_LINE) * rows;
      for (let row = 0; row < rows && missing <= allowed; row += 1) {
        const x = Math.round(start + (slant * row) / rows);
        const y = top + row;
        if (!(isInk(x, y) || isInk(x - 1, y) || isInk(x + 1, y))) {
          missing += 1;
        }
      }
      if (missing <= allowed) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Added by the Ilya project (0.2.0-ilya.15). The pieces of one system that
 * homr detected apart, joined where the page prints the line that joins them.
 *
 * Every system of more than one staff opens with a line from its top staff
 * down to its lowest. homr looks for it among the bar lines and the braces it
 * finds, and where it misses a piece of it, the system arrives as two or three
 * (Rimsky-Korsakov, *Sadko*, the Song of the Varangian Guest, the last two
 * pages: a chorus of four, a solo viola, and the piano, each a system). A
 * viola staff was then a row of its own, and its notes were the voice's.
 *
 * So, with model 465: two systems detected one below the other are one where
 * that line runs, on the page itself, from the lowest staff of the first to
 * the top staff of the second.
 */
export function joinSystemsByPrintedLine(
  multiStaffs: readonly MultiStaff[],
  page: GrayImage
): readonly MultiStaff[] {
  if (!followsHomrMain()) {
    return multiStaffs;
  }
  const joined: MultiStaff[] = [];
  for (const system of multiStaffs) {
    const above = joined.at(-1);
    const lowest = above?.staffs.at(-1);
    if (
      above !== undefined &&
      lowest !== undefined &&
      printedLineJoins(page, lowest, system.staffs[0])
    ) {
      joined[joined.length - 1] = mergeMultiStaffs(above, system);
    } else {
      joined.push(system);
    }
  }
  return joined;
}

/** Whether a system prints a voice directly above its piano. */
const isOverPiano = (system: MultiStaff): boolean =>
  system.staffs.some(
    (staff, i) =>
      !staff.isGrandstaff && system.staffs[i + 1]?.isGrandstaff === true
  );

/** How far down the page a staff homr missed would reach, between the voices above and the piano; 0 where none fits. */
function missedStaff(above: MultiStaff, piano: Staff): number {
  const steps = above.staffs
    .slice(1)
    .map((staff, i) => staff.minY - (above.staffs[i]?.minY ?? staff.minY));
  const lowest = above.staffs.at(-1);
  if (steps.length === 0 || lowest === undefined) {
    return 0;
  }
  const step = Math.max(...steps);
  const space = step - (lowest.maxY - lowest.minY);
  return piano.minY - lowest.maxY >= step + space ? step : 0;
}

/**
 * Added by the Ilya project (0.2.0-ilya.14). The piano that homr detected as a
 * system of its own, joined to the voices printed above it.
 *
 * An opera's vocal score may open a page with a chorus over the piano, and go
 * on with one voice over the piano (Rimsky-Korsakov, *Sadko*, the Song of the
 * Indian Guest: four chorus staffs and the piano, then two systems of the
 * tenor and the piano). The bracket holds the chorus and the brace holds the
 * piano, and where homr does not find the line that joins them, the page's
 * first system arrives as two: four single staffs, and a grand staff alone.
 * The piano's grand staff was then a row of its own, and its notes were read
 * as the voice's next seven bars.
 *
 * A musician reads that grand staff as the piano of the staffs above it. So,
 * with model 465: on a page that prints a voice above a piano in some system,
 * a system of one grand staff alone is joined to a system of single staffs
 * directly above it, where it stands no farther from those than from the next
 * system. Farther than that, it is a system of the piano alone, and the voice
 * rests (`voiceSlots`).
 *
 * homr may also miss the chorus's lowest staff, which leaves a hole above the
 * piano. Where the staffs above stand at a regular distance, and one more of
 * them fits in the hole, the piano is measured from there.
 */
export function joinPianosBelowVoices(
  multiStaffs: readonly MultiStaff[]
): readonly MultiStaff[] {
  if (!followsHomrMain() || !multiStaffs.some(isOverPiano)) {
    return multiStaffs;
  }
  const joined: MultiStaff[] = [];
  for (const [index, system] of multiStaffs.entries()) {
    const above = joined.at(-1);
    const [piano] = system.staffs;
    const lowest = above?.staffs.at(-1);
    if (
      above === undefined ||
      lowest === undefined ||
      piano === undefined ||
      system.staffs.length !== 1 ||
      !piano.isGrandstaff ||
      above.staffs.some((staff) => staff.isGrandstaff)
    ) {
      joined.push(system);
      continue;
    }
    const next = multiStaffs[index + 1]?.staffs[0];
    const gapAbove = piano.minY - lowest.maxY - missedStaff(above, piano);
    const gapBelow =
      next === undefined ? Number.POSITIVE_INFINITY : next.minY - piano.maxY;
    if (gapAbove < 0 || gapAbove > gapBelow) {
      joined.push(system);
      continue;
    }
    joined[joined.length - 1] = createMultiStaff(
      [...above.staffs, piano],
      [...above.connections, ...system.connections]
    );
  }
  return joined;
}

/**
 * Added by the Ilya project (0.2.0-ilya.14). For each system, the voice each
 * of its staffs is.
 *
 * On a page where a voice is printed above a piano, and no system has more
 * than its piano below its voices, the piano is a part of its own, below the
 * largest number of voices any system prints. So a tenor's piano is not the
 * second voice of a chorus, and a piano alone is never the voice, however many
 * staffs the page's other systems have. On any other page the staffs go to
 * the voices from the top, moved down by `systemOffsets` where the system
 * leaves out the voice.
 */
export function voiceSlots(systems: readonly MultiStaff[]): number[][] {
  const pianoAt = (system: MultiStaff): number =>
    system.staffs.findIndex((staff) => staff.isGrandstaff);
  const pianoLast = (system: MultiStaff): boolean =>
    pianoAt(system) === -1 || pianoAt(system) === system.staffs.length - 1;
  if (
    followsHomrMain() &&
    systems.some(isOverPiano) &&
    systems.every(pianoLast)
  ) {
    const piano = Math.max(
      ...systems.map(
        (system) => system.staffs.filter((staff) => !staff.isGrandstaff).length
      )
    );
    return systems.map((system) =>
      system.staffs.map((staff, i) => (staff.isGrandstaff ? piano : i))
    );
  }
  const offsets = systemOffsets(
    systems,
    Math.max(0, ...systems.map((system) => system.staffs.length))
  );
  return systems.map((system, index) =>
    system.staffs.map((_, i) => i + (offsets[index] ?? 0))
  );
}

const WHOLE_BAR_RESTS: readonly (readonly [Ratio, string])[] = [
  [ratio(1), "rest_1"],
  [ratio(3, 4), "rest_2."],
  [ratio(1, 2), "rest_2"],
  [ratio(3, 8), "rest_4."],
  [ratio(1, 4), "rest_4"],
  [ratio(3, 16), "rest_8."],
  [ratio(1, 8), "rest_8"],
  [ratio(1, 16), "rest_16"],
  [ratio(1, 32), "rest_32"],
];

const restSymbol = (rhythm: string): EncodedSymbol =>
  createEncodedSymbol(rhythm, {
    articulation: EMPTY,
    lift: EMPTY,
    pitch: EMPTY,
    position: "upper",
    slur: EMPTY,
  });

/**
 * Added by the Ilya project (0.2.0-ilya.4). The staff of a voice that a
 * system does not print: in each bar of the staff that is printed (the
 * piano's), rests as long as that bar, written with the fewest rests (one,
 * whenever the bar is a whole, half, quarter or eighth, dotted or not), and
 * the same bar lines.
 */
export function restsForBars(printed: readonly EncodedSymbol[]): EncodedSymbol[] {
  const lengths = barLengthsMain(printed);
  const barlines = printed.filter(
    (symbol) =>
      symbol.rhythm.includes("barline") || symbol.rhythm.includes("repeat")
  );
  const staff: EncodedSymbol[] = [];
  for (const [index, length] of lengths.entries()) {
    let left = length;
    for (const [value, rhythm] of WHOLE_BAR_RESTS) {
      while (compareRatio(left, value) >= 0) {
        staff.push(restSymbol(rhythm));
        left = ratio(left.num * value.den - value.num * left.den, left.den * value.den);
      }
    }
    const barline = barlines[index];
    if (barline !== undefined) {
      staff.push(createEncodedSymbol(barline.rhythm));
    }
  }
  return staff;
}

/** parse_staffs: one symbol list per voice, staffs parsed one at a time in homr's order. */
export async function parseStaffs(
  cv: OpenCv,
  sessions: TransformerSessions,
  multiStaffs: readonly MultiStaff[],
  page: GrayImage,
  options: ParseStaffsOptions = {}
): Promise<EncodedSymbol[][]> {
  // Changed by the Ilya project (0.2.0-ilya.5): a piano whose brace was not
  // found is joined into its grand staff first (joinUnbracedPianos).
  // 0.2.0-ilya.14: a piano detected apart from its voices is joined to them
  // before that (joinPianosBelowVoices).
  // 0.2.0-ilya.15: and before both, the pieces of a system that a printed line
  // joins are joined (joinSystemsByPrintedLine).
  const systems = ensureSameNumberOfStaffs(
    joinUnbracedPianos(
      joinPianosBelowVoices(joinSystemsByPrintedLine(multiStaffs, page))
    ),
    page.height
  );
  const regions = staffRegions(systems);
  // Changed by the Ilya project (0.2.0-ilya.3): the largest system sets the
  // number of voices, because a page whose systems are kept as detected
  // (regroupingCutsASystem in staff-image.ts) may hold systems of different
  // sizes. With systems of one size this is homr's own count.
  // Changed by the Ilya project (0.2.0-ilya.4): a system that leaves out the
  // voice's staff moves down (systemOffsets), and the voice gets rests there.
  // 0.2.0-ilya.14: a system of fewer voices keeps its piano with the piano,
  // and the voices it leaves out get rests (voiceSlots).
  const slots = voiceSlots(systems);
  const voiceCount = 1 + Math.max(-1, ...slots.flat());
  const total = systems.reduce(
    (sum, system) => sum + Math.min(system.staffs.length, voiceCount),
    0
  );
  let done = 0;
  const parsed: (DecodedSymbol[] | undefined)[][] = [];
  for (let voice = 0; voice < voiceCount; voice += 1) {
    const staffs: (DecodedSymbol[] | undefined)[] = [];
    for (const [index, system] of systems.entries()) {
      const staff = system.staffs[slots[index]?.indexOf(voice) ?? -1];
      if (staff === undefined) {
        staffs.push(undefined);
        continue;
      }
      const { canvas, toPage } = prepareStaffImageWithMapping(
        cv,
        staff,
        page,
        regions
      );
      options.onStaff?.("dewarp", done + 1, total);
      // biome-ignore lint/performance/noAwaitInLoops: one staff at a time, as homr does; the sessions share one WebAssembly arena
      const symbols = await parseStaffCanvas(sessions, canvas, options);
      staffs.push(
        options.pageToInput === undefined
          ? symbols
          : withImageCoordinates(symbols, toPage, options.pageToInput)
      );
      done += 1;
      options.onStaff?.("staff", done, total);
    }
    parsed.push(staffs);
  }
  return parsed.map((staffs, voice) =>
    joinVoice(
      staffs.flatMap((staff, index) => {
        if (staff !== undefined) {
          return [staff];
        }
        // The first staff printed below the missing one says how long the bars are.
        const below = slots[index]?.find((slot) => slot > voice);
        const printed =
          below === undefined ? undefined : parsed[below]?.[index];
        return printed !== undefined
          ? [restsForBars(printed)]
          : [];
      })
    )
  );
}
