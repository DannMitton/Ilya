/**
 * The take's own numbers, in one place: how long the sweep and the gate's window
 * last, and which failures mean the microphone itself is gone. The live driver
 * keeps to them, the stub imitates them, and the capture screen draws its bar from
 * them, so what the singer watches is what Ilya measures (N.204, entry 20).
 */
import type { CaptureErrorCode } from './errors';

/** The fixed sweep the capture screen's bar paces (engine spec §2). */
export const SWEEP_MS = 3000;

/** The live gate's analysis window: 8 pulses at the 20 Hz floor need 0.4 s; 1.0 s gives margin. */
export const GATE_WINDOW_MS = 1000;

/** The failures that say the microphone is gone: there is nothing live to keep, and no reading to describe. */
export const MIC_FAILURES: readonly CaptureErrorCode[] = ['MIC_PERMISSION_DENIED', 'MIC_NOT_FOUND', 'NO_AUDIO_INPUT'];
