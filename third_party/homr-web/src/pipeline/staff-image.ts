// Changed by the Ilya project, 2026-10-05: homr main's staff regrouping (staff_parsing.py, 560ca5c) for model 465; 0.2.0-ilya.3 (2026-10-06) refuses a regrouping that cuts a detected system. 0.2.0-ilya.6 (2026-10-09): on a page that prints the voice above the piano, with no period the systems are kept as detected. 0.2.0-ilya.12 (2026-12-21): a staff region its neighbours leave with no height ignores those that overlap the staff.
/**
 * homr's staff_parsing.py up to the transformer: the regrouping of multi
 * staffs into voices, and prepare_staff_image, which cuts each staff out of
 * the page, dewarps it and centres it on the encoder canvas. The steps and
 * their rounding are in docs/design/phase-6-findings.md.
 */

import { planeToMat } from "../cv/mat-plane.js";
import { type MatScope, type OpenCv, withMatScope } from "../cv/opencv.js";
import {
  inverseTransformPoint,
  warpImage,
} from "../dewarp/piecewise-affine.js";
import { dewarpStaffImage } from "../dewarp/staff.js";
import type { Point } from "../geometry/boxes.js";
import { roundHalfEven } from "../image/numeric.js";
import {
  cropPlaneAndReturnNewTop,
  fillRectInPlace,
  type GrayImage,
  meanOfRegion,
  planeFromBytes,
} from "../image/plane.js";
import { blackSpotRemovalThreshold } from "../model/constants.js";
import { followsHomrMain } from "../model/homr-version.js";
import {
  createStaffCanvas,
  ENCODER_CANVAS,
  type StaffCanvas,
} from "../model/pipeline.js";
import {
  createMultiStaff,
  type MultiStaff,
  type Staff,
  transformStaffCoordinates,
} from "../model/staff.js";

/** StaffRegions: (min_y, max_y) of every staff of every multi staff. */
export type StaffRegions = readonly (readonly [number, number])[];

export function staffRegions(multiStaffs: readonly MultiStaff[]): StaffRegions {
  return multiStaffs.flatMap((ms) =>
    ms.staffs.map((s): readonly [number, number] => [s.minY, s.maxY])
  );
}

/** get_start_of_closest_staff_above: the lowest max_y of the staffs that start above y, or 0. */
export function startOfClosestStaffAbove(
  regions: StaffRegions,
  y: number
): number {
  const above = regions.filter(([minY]) => minY < y).map(([, maxY]) => maxY);
  return above.length === 0 ? 0 : Math.max(...above);
}

/** get_start_of_closest_staff_below: the highest min_y of the staffs that end below y, or 1e12. */
export function startOfClosestStaffBelow(
  regions: StaffRegions,
  y: number
): number {
  const below = regions.filter(([, maxY]) => maxY > y).map(([minY]) => minY);
  return below.length === 0 ? 1e12 : Math.min(...below);
}

const sameStaffCount = (multiStaffs: readonly MultiStaff[]): boolean =>
  multiStaffs.every((ms) => ms.staffs.length === multiStaffs[0]?.staffs.length);

const EDGE_TOLERANCE = 50;

/**
 * `_is_close_to_image_top_or_bottom`. It compares each staff's min_x and
 * max_x with the image height: a homr bug, ported as it is.
 */
const isCloseToImageTopOrBottom = (
  ms: MultiStaff,
  imageHeight: number
): boolean =>
  Math.min(...ms.staffs.map((s) => Math.min(s.minX, imageHeight - s.maxX))) <
  EDGE_TOLERANCE;

/**
 * `_ensure_same_number_of_staffs`: unchanged when every multi staff has as
 * many staffs as the first; else drops an odd first or last system near an
 * edge; else breaks every system into single staffs, sorted by min_y.
 */
export function ensureSameNumberOfStaffs(
  multiStaffs: readonly MultiStaff[],
  imageHeight: number
): readonly MultiStaff[] {
  if (followsHomrMain()) {
    return ensureSameNumberOfStaffsMain(multiStaffs);
  }
  if (sameStaffCount(multiStaffs)) {
    return multiStaffs;
  }
  const [first] = multiStaffs;
  const last = multiStaffs.at(-1);
  if (multiStaffs.length > 2 && first !== undefined && last !== undefined) {
    if (
      isCloseToImageTopOrBottom(first, imageHeight) &&
      sameStaffCount(multiStaffs.slice(1))
    ) {
      return multiStaffs.slice(1);
    }
    if (
      isCloseToImageTopOrBottom(last, imageHeight) &&
      sameStaffCount(multiStaffs.slice(0, -1))
    ) {
      return multiStaffs.slice(0, -1);
    }
  }
  return multiStaffs
    .flatMap((ms) => ms.staffs.map((staff) => createMultiStaff([staff])))
    .sort((a, b) => a.staffs[0].minY - b.staffs[0].minY);
}

/**
 * homr main's `_find_periodic_core` (staff_parsing.py, commit 560ca5c): the
 * smallest trim from the two ends of the page, and among equal trims the
 * smallest period, after which the grand-staff flags of the single staffs
 * repeat with that period at least twice. Up to one period may be trimmed
 * from each end. Undefined when no such pattern exists.
 */
// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: a line-for-line port of homr main's function, kept in its shape so the two can be compared
export function findPeriodicCore(
  flatStaffs: readonly Staff[]
): { frontTrim: number; backTrim: number; period: number } | undefined {
  const layout = flatStaffs.map((s) => s.isGrandstaff);
  const n = layout.length;
  let best:
    | { total: number; period: number; frontTrim: number; backTrim: number }
    | undefined;
  for (let period = 1; period <= Math.floor(n / 2); period += 1) {
    for (let frontTrim = 0; frontTrim <= period; frontTrim += 1) {
      for (let backTrim = 0; backTrim <= period; backTrim += 1) {
        const core = layout.slice(frontTrim, Math.max(frontTrim, n - backTrim));
        if (core.length < 2 * period || core.length % period !== 0) {
          continue;
        }
        let repeats = true;
        for (let i = period; i < core.length && repeats; i += 1) {
          repeats = core[i] === core[i % period];
        }
        if (!repeats) {
          continue;
        }
        const total = frontTrim + backTrim;
        if (
          best === undefined ||
          total < best.total ||
          (total === best.total && period < best.period)
        ) {
          best = { backTrim, frontTrim, period, total };
        }
      }
    }
  }
  return best === undefined
    ? undefined
    : {
        backTrim: best.backTrim,
        frontTrim: best.frontTrim,
        period: best.period,
      };
}

/**
 * Added by the Ilya project (0.2.0-ilya.6). True when a detected system
 * holds a single staff directly above a grand staff: the voice printed above
 * the piano.
 *
 * pianoAloneKept: in a song the voice's staff is printed above the piano's,
 * and where the voice rests an engraver may print a system of the piano
 * alone (0.2.0-ilya.4's `systemOffsets` gives the voice rests there). Where
 * the grand-staff flags of a page repeat with no period, homr main breaks
 * every system into single staffs, so each becomes a row of one and every
 * staff becomes the voice. On Khvoshchinsky's op. 4 no. 4 (Iogansen), page
 * 2, homr detects three systems of the piano alone (the introduction) and a
 * system of voice and piano; the flags T T T F T have no period, and the
 * introduction, the voice, and the last system's piano were all read as the
 * voice. On a page that prints the voice above the piano, the systems are
 * kept as detected instead, as 0.2.0-ilya.3 keeps them where a regrouping
 * would cut one: a printed system is never split.
 */
function voiceOverPiano(multiStaffs: readonly MultiStaff[]): boolean {
  return multiStaffs.some((ms) =>
    ms.staffs.some(
      (staff, i) => !staff.isGrandstaff && ms.staffs[i + 1]?.isGrandstaff === true
    )
  );
}

/**
 * homr main's `_ensure_same_number_of_staffs` (commit 560ca5c): unchanged
 * when every multi staff has the same number of staffs and that number is
 * above one; else the single staffs regrouped by findPeriodicCore; else every
 * system broken into single staffs, sorted by min_y, as in 0.7.0.
 *
 * Changed by the Ilya project (0.2.0-ilya.3): a regrouping that cuts a
 * detected system is refused, and the systems are kept as detected (see
 * regroupingCutsASystem). homr main has no such test. 0.2.0-ilya.6: on a
 * page that prints the voice above the piano, with no period the systems
 * are kept as detected (see voiceOverPiano).
 */
function ensureSameNumberOfStaffsMain(
  multiStaffs: readonly MultiStaff[]
): readonly MultiStaff[] {
  const lengths = new Set(multiStaffs.map((ms) => ms.staffs.length));
  const [onlyLength] = lengths;
  if (lengths.size === 1 && onlyLength !== undefined && onlyLength > 1) {
    return multiStaffs;
  }
  const flatStaffs = multiStaffs.flatMap((ms) => ms.staffs);
  const core = findPeriodicCore(flatStaffs);
  if (core !== undefined) {
    if (regroupingCutsASystem(multiStaffs, core)) {
      return multiStaffs;
    }
    const kept = flatStaffs.slice(
      core.frontTrim,
      flatStaffs.length - core.backTrim
    );
    const regrouped: MultiStaff[] = [];
    for (let i = 0; i < kept.length; i += core.period) {
      regrouped.push(createMultiStaff(kept.slice(i, i + core.period)));
    }
    return regrouped;
  }
  // Changed by the Ilya project (0.2.0-ilya.6): with no period, a page that
  // prints the voice above the piano keeps its systems as detected
  // (pianoAloneKept).
  if (voiceOverPiano(multiStaffs)) {
    return multiStaffs;
  }
  return multiStaffs
    .flatMap((ms) => ms.staffs.map((staff) => createMultiStaff([staff])))
    .sort((a, b) => a.staffs[0].minY - b.staffs[0].minY);
}

/**
 * Added by the Ilya project (0.2.0-ilya.3). True when a regrouping by
 * `core` would put into one new system some, but not all, of the staffs of
 * a system that homr detected, joined by a brace, a bracket or a bar line.
 *
 * homr groups the staffs into systems from what is printed, and then, when
 * the systems hold different numbers of staffs, finds the period with which
 * the grand-staff flags repeat down the page and cuts the staffs into rows of
 * that period. On a song page where one system adds a third staff for the
 * piano (Mussorgsky, *Sunless* 3, the fourth page: voice, piano, and a third
 * piano staff, then two systems of voice and piano), the flags are
 * F T F, F T, F T; the period found is 3, and the second row is the voice
 * and piano of one system with the voice of the next. The voice of the last
 * system then becomes the third part, and the piano of the last system is
 * dropped.
 *
 * A musician reads the staffs of a system together and keeps each part in
 * its place from the top of every system; a printed system is never split
 * between two rows. So a row may lie inside one detected system, or be made
 * of whole detected systems (homr main's own case, a page where no brace was
 * found and every staff stands alone), and nothing else.
 *
 * 0.2.0-ilya.15: nor may the staffs trimmed from the top or the bottom of the
 * page be part of a system whose other staffs are kept. A chorus of three over
 * the piano, then a tenor over the piano twice (*Sadko*, the Song of the Indian
 * Guest), repeats with a period of two once two chorus staffs are trimmed, and
 * the third was read as the voice.
 */
export function regroupingCutsASystem(
  multiStaffs: readonly MultiStaff[],
  core: { frontTrim: number; backTrim: number; period: number }
): boolean {
  const systemOf: number[] = [];
  const firstOf: number[] = [];
  const sizeOf: number[] = [];
  multiStaffs.forEach((ms, system) => {
    firstOf.push(systemOf.length);
    sizeOf.push(ms.staffs.length);
    for (let k = 0; k < ms.staffs.length; k += 1) {
      systemOf.push(system);
    }
  });
  const end = systemOf.length - core.backTrim;
  const cuts = (at: number): boolean =>
    at > 0 && at < systemOf.length && systemOf[at - 1] === systemOf[at];
  if (cuts(core.frontTrim) || cuts(end)) {
    return true;
  }
  for (let start = core.frontTrim; start < end; start += core.period) {
    const stop = Math.min(start + core.period, end);
    const touched = new Set(systemOf.slice(start, stop));
    if (touched.size < 2) {
      continue;
    }
    for (const system of touched) {
      const first = firstOf[system] ?? 0;
      const last = first + (sizeOf[system] ?? 0);
      if (first < start || last > stop) {
        return true;
      }
    }
  }
  return false;
}

export interface CanvasSize {
  readonly height: number;
  readonly width: number;
}

/** get_tr_omr_canvas_size for an image of `height` by `width`, without margins. */
export function trOmrCanvasSize(height: number, width: number): CanvasSize {
  const { height: maxHeight, width: maxWidth } = ENCODER_CANVAS;
  if (height / width > maxHeight / maxWidth) {
    return {
      height: maxHeight,
      width: Math.trunc((width / height) * maxHeight),
    };
  }
  return { height: Math.trunc((height / width) * maxWidth), width: maxWidth };
}

/** x1, y1, x2, y2. */
export type Region = readonly [number, number, number, number];

/**
 * `_calculate_region`: the staff with room around it, bounded by its neighbours, truncated to ints.
 *
 * Changed by the Ilya project (0.2.0-ilya.12): where the neighbours leave
 * the region no height (its bottom at or above its top), every neighbour
 * whose lines overlap the staff's own is ignored, and the region is bounded
 * by the others and the staff's own margin of four units. homr main keeps
 * the empty region, and `cv2.resize` then asserts `inv_scale_x > 0`, which
 * loses the whole page. A region with any height is returned as homr
 * computes it.
 */
export function staffRegion(staff: Staff, regions: StaffRegions): Region {
  const region = boundedRegion(staff, regions);
  if (region[3] > region[1]) {
    return region;
  }
  const clear = regions.filter(
    ([minY, maxY]) => maxY <= staff.minY || minY >= staff.maxY
  );
  const fallback = boundedRegion(staff, clear);
  return fallback[3] > fallback[1] ? fallback : boundedRegion(staff, []);
}

function boundedRegion(staff: Staff, regions: StaffRegions): Region {
  const unit = staff.averageUnitSize;
  return [
    Math.trunc(staff.minX - 2 * unit),
    Math.trunc(
      Math.max(
        staff.minY - 4 * unit,
        startOfClosestStaffAbove(regions, staff.minY)
      )
    ),
    Math.trunc(staff.maxX + 2 * unit),
    Math.trunc(
      Math.min(
        staff.maxY + 4 * unit,
        startOfClosestStaffBelow(regions, staff.maxY)
      )
    ),
  ];
}

function grayFromMat(mat: {
  cols: number;
  data: Uint8Array;
  rows: number;
}): GrayImage {
  return planeFromBytes("gray", mat.cols, mat.rows, Uint8Array.from(mat.data));
}

/** cv2.resize(image, (width, height)) with its default INTER_LINEAR. */
export function resizeGray(
  cv: OpenCv,
  image: GrayImage,
  width: number,
  height: number
): GrayImage {
  return withMatScope((scope: MatScope) => {
    const out = scope.keep(new cv.Mat());
    cv.resize(
      planeToMat(cv, scope, image),
      out,
      new cv.Size(width, height),
      0,
      0,
      cv.INTER_LINEAR
    );
    return grayFromMat(out);
  });
}

/** center_image_on_canvas, gray and without margins: resized, then pasted at x = 0, centred in y, on white. */
export function centerImageOnCanvas(
  cv: OpenCv,
  image: GrayImage,
  size: CanvasSize
): GrayImage {
  const resized = resizeGray(cv, image, size.width, size.height);
  const { height, width } = ENCODER_CANVAS;
  const canvas = new Uint8Array(width * height).fill(255);
  const yOffset = Math.floor((height - resized.height) / 2);
  for (let y = 0; y < resized.height; y += 1) {
    const row = y + yOffset;
    if (row >= 0 && row < height) {
      canvas.set(
        resized.data
          .subarray(y * resized.width, (y + 1) * resized.width)
          .subarray(0, width),
        row * width
      );
    }
  }
  return planeFromBytes("gray", width, height, canvas);
}

const DARK_THRESHOLD = 97;
const AVERAGE_GRAY_INTENSITY = 127;

/**
 * remove_black_contours_at_edges_of_image, on a copy: whitens the bounding
 * rect of every large dark blob that touches the edge and is at least half
 * dark. (homr names that test `is_mostly_dark` and skips when it holds, but
 * it reads the inverted image, so the rects it clears are the dark ones.)
 */
export function removeBlackContoursAtEdges(
  cv: OpenCv,
  gray: GrayImage,
  unitSize: number
): GrayImage {
  const { height, width } = gray;
  const { inverted, rects } = withMatScope((scope) => {
    const thresh = scope.keep(new cv.Mat());
    // homr thresholds with THRESH_BINARY and then takes 255 - thresh, which is THRESH_BINARY_INV.
    cv.threshold(
      planeToMat(cv, scope, gray),
      thresh,
      DARK_THRESHOLD,
      255,
      cv.THRESH_BINARY_INV
    );
    const dark = grayFromMat(thresh);
    const contours = scope.keep(new cv.MatVector());
    cv.findContours(
      thresh,
      contours,
      scope.keep(new cv.Mat()),
      cv.RETR_TREE,
      cv.CHAIN_APPROX_SIMPLE
    );
    const found: CvRectangle[] = [];
    for (let i = 0; i < contours.size(); i += 1) {
      found.push(cv.boundingRect(scope.keep(contours.get(i))));
    }
    return { inverted: dark, rects: found };
  });
  const threshold = blackSpotRemovalThreshold(unitSize);
  const out = planeFromBytes("gray", width, height, Uint8Array.from(gray.data));
  for (const { height: h, width: w, x, y } of rects) {
    const large = w >= threshold && h >= threshold;
    const atEdge = x === 0 || y === 0 || x + w === width || y + h === height;
    if (
      large &&
      atEdge &&
      meanOfRegion(inverted, x, y, x + w, y + h) >= AVERAGE_GRAY_INTENSITY
    ) {
      fillRectInPlace(out, x, y, x + w, y + h, 255);
    }
  }
  return out;
}

interface CvRectangle {
  readonly height: number;
  readonly width: number;
  readonly x: number;
  readonly y: number;
}

/** `_dewarp_staff(staff, None, top_left, scaling)`: moved to `topLeft`, then scaled. */
export function staffInCrop(
  staff: Staff,
  topLeft: Point,
  scaling: number
): Staff {
  return transformStaffCoordinates(
    staff,
    (p) => ({ x: (p.x - topLeft.x) * scaling, y: (p.y - topLeft.y) * scaling }),
    "canvas"
  );
}

const mapRegion = (
  [x1, y1, x2, y2]: Region,
  f: (v: number, i: number) => number
): Region => [f(x1, 0), f(y1, 1), f(x2, 2), f(y2, 3)];

/** prepare_staff_image's `region + [-10, -50, 10, 50]`. */
const withMargin = ([x1, y1, x2, y2]: Region): Region => [
  x1 - 10,
  y1 - 50,
  x2 + 10,
  y2 + 50,
];

/**
 * prepare_staff_image without the debug drawing. The staff it returns is
 * the one homr returns: in the coordinates of the first, scaled crop,
 * undewarped, not those of the canvas.
 */
export function prepareStaffImage(
  cv: OpenCv,
  staff: Staff,
  page: GrayImage,
  regions: StaffRegions
): StaffCanvas {
  return prepareStaffImageWithMapping(cv, staff, page, regions).canvas;
}

/** A point mapping, as homr main's point_mapping.py has it. */
export type PointMapping = (point: Point) => Point;

/**
 * prepare_staff_image as homr main has it (staff_parsing.py, commit 560ca5c):
 * the canvas, and the mapping from canvas pixels back to page pixels, which
 * undoes the centring, the canvas resize, the second crop, the dewarp, the
 * first crop and the page resize, in that order. Added by the Ilya project
 * for the note positions; the canvas is prepareStaffImage's.
 */
export function prepareStaffImageWithMapping(
  cv: OpenCv,
  staff: Staff,
  page: GrayImage,
  regions: StaffRegions
): { canvas: StaffCanvas; toPage: PointMapping } {
  const region = staffRegion(staff, regions);
  const size = trOmrCanvasSize(region[3] - region[1], region[2] - region[0]);
  const scaling = size.height / (region[3] - region[1]);
  const resized = resizeGray(
    cv,
    page,
    Math.trunc(page.width * scaling),
    Math.trunc(page.height * scaling)
  );
  const scaled = mapRegion(region, (v) => roundHalfEven(v * scaling));
  const step1 = cropPlaneAndReturnNewTop(resized, ...withMargin(scaled));
  const topLeft = { x: step1.left / scaling, y: step1.top / scaling };
  const moved = staffInCrop(staff, topLeft, scaling);
  const transform = dewarpStaffImage(cv, step1.plane, moved);
  const warped =
    transform === null ? step1.plane : warpImage(cv, transform, step1.plane);
  const step2 = cropPlaneAndReturnNewTop(
    warped,
    ...mapRegion(scaled, (v, i) => v - (i % 2 === 0 ? step1.left : step1.top))
  );
  const cleaned = removeBlackContoursAtEdges(
    cv,
    step2.plane,
    moved.averageUnitSize
  );
  const yOffset = Math.floor((ENCODER_CANVAS.height - size.height) / 2);
  const toPage: PointMapping = (point) => {
    const inContent = { x: point.x, y: point.y - yOffset };
    const unresized = {
      x: inContent.x / (size.width / cleaned.width),
      y: inContent.y / (size.height / cleaned.height),
    };
    const inWarped = {
      x: unresized.x + step2.left,
      y: unresized.y + step2.top,
    };
    const unwarped =
      transform === null
        ? inWarped
        : inverseTransformPoint(transform, inWarped);
    const inResized = { x: unwarped.x + step1.left, y: unwarped.y + step1.top };
    return {
      x: inResized.x / (resized.width / page.width),
      y: inResized.y / (resized.height / page.height),
    };
  };
  return {
    canvas: createStaffCanvas(centerImageOnCanvas(cv, cleaned, size), moved),
    toPage,
  };
}

/**
 * parse_staffs up to the transformer: the canvases in homr's parse order,
 * every staff of voice 0 top to bottom, then voice 1.
 */
export function staffCanvases(
  cv: OpenCv,
  multiStaffs: readonly MultiStaff[],
  page: GrayImage
): StaffCanvas[] {
  const systems = ensureSameNumberOfStaffs(multiStaffs, page.height);
  const regions = staffRegions(systems);
  const voices = systems[0]?.staffs.length ?? 0;
  const canvases: StaffCanvas[] = [];
  for (let voice = 0; voice < voices; voice += 1) {
    for (const system of systems) {
      const staff = system.staffs[voice];
      if (staff !== undefined) {
        canvases.push(prepareStaffImage(cv, staff, page, regions));
      }
    }
  }
  return canvases;
}
