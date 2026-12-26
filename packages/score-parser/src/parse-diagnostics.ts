/**
 * What a parse has to say about the file: the warnings, which leave a usable score, and the errors.
 * `types.ts` hands these on, so a reader imports them from there.
 */

interface ParseWarningBase {
  message: string;
  location?: ParseLocation;
}

/** Bars of the song, first and last of each run. */
type BarRuns = ReadonlyArray<readonly [number, number]>;

/** The codes that carry more than their message, each with what it carries. */
interface ParseWarningExtras {
  /** The bars whose printed words were not read. */
  'words-partly-read': { bars: BarRuns };
  /** The scan's pages, not its bars. */
  'pages-not-read': { bars: BarRuns };
  /** The sung notes a printed extender sustains. */
  'extender-notes': { eventIds: readonly string[] };
  /** Where syllables and sung notes do not come out even. */
  'underlay-count': { bars: BarRuns; eventIds: readonly string[] };
  /** One verse, and its [syllables, sung notes]. */
  'slur-evidence-unchecked': { verse: number; counts: readonly [number, number] };
}

export type ParseWarning = {
  [C in ParseWarningCode]: ParseWarningBase & { code: C } & (C extends keyof ParseWarningExtras ? ParseWarningExtras[C] : unknown);
}[ParseWarningCode];

export interface ParseError {
  code: ParseErrorCode;
  message: string;
  location?: ParseLocation;

  /**
   * True if parsing did not complete and the resulting score is partial
   * or unusable. False for recoverable errors where the parser dropped
   * a single element but continued.
   */
  fatal: boolean;
}

interface ParseLocation {
  measureIndex?: number;
  eventId?: string;
  partId?: string;
}

type ParseWarningCode =
  | 'unrecognised-element'
  | 'multiple-vocal-parts'
  | 'no-lyrics-found' | 'pages-not-read' // the second, N.204: pages of a scan the reader could not read at all; `bars` holds the page numbers
  | 'verse-count-mismatch'
  | 'lineorder-missing'
  | 'tuplet-without-normal-type'
  | 'measure-duration-mismatch'
  | 'unsupported-articulation'
  | 'slur-ends-unpaired' // N.188: a slur end abandoned, dropped, or never closed
  | 'mnx-experimental-feature'
  | 'musicxml-pre-3-1-feature'
  /**
   * MusicXML only, N.97b: the file supplies `<note id>` attributes the parser
   * cannot honour (two notes share one, or one is shaped like a generated id),
   * so the whole vocal line falls back to generated ids.
   */
  | 'duplicate-note-ids'
  /**
   * N.135 stage 2b, set by the application's ingestion and not by the parser:
   * a scanned song whose printed words were read on some systems and not
   * others. `bars` names the bars of the others.
   */
  | 'words-partly-read' | 'other-lines-left-out' // the second, row 227, set by ingestion too: words in another script were not read
  | 'extender-notes' // a printed extender; `eventIds` names the sustained notes (the parser reads `<extend>`; ingestion reads a scan's)
  | 'underlay-count' | 'slur-evidence-unchecked'; // cloud-lane-88, set by ingestion: syllables and sung notes do not come out even (`bars`, `eventIds`); or a verse's slur gate failed, one record per verse

type ParseErrorCode =
  | 'invalid-mnx-json'
  | 'invalid-musicxml'
  | 'no-vocal-part-identified'
  | 'no-measures'
  | 'incompatible-format-version';
