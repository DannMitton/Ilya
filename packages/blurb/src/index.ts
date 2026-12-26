/**
 * @ilya/blurb – Public API
 *
 * IPI (Identity-Process-Implication) blurb composition system.
 * Composes context-aware educational blurbs for the inspector ribbon.
 *
 * Usage:
 *   import { setBlurbData, composeBlurb, deriveRule, buildDisplayLog } from '@ilya/blurb';
 *
 *   // After loading blurb-composer.json:
 *   setBlurbData(jsonData);
 *
 *   // Compose a blurb for a single entry:
 *   const result = composeBlurb(transcriptionLogEntry);
 *
 *   // Build the full display log for the inspector ribbon:
 *   const displayLog = buildDisplayLog(transcriptionLog);
 */

// Composer functions
export {
  setBlurbData,
  substituteVars,
  deriveRule,
  composeBlurb,
  lookupBlurb,
  buildDisplayLog,
} from './composer';


// Types
export type {
  BlurbData,
  DisplayLogEntry,
} from './types';

