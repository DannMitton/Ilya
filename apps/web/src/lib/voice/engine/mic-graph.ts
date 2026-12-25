/**
 * The microphone and its audio graph: permission, the context, the tap that posts blocks of samples, and the release (N.204,
 * entry 33; it was half of `live.ts`). It knows nothing about a take, a gate, or a vowel: `live.ts` decides when to acquire and
 * when to let go, and receives every block through `onBlock`.
 */

import type { CaptureError } from './errors';
import { dbg } from './live-debug';

/** Preferred capture rate; the engine's FFT constants assume 44.1/48 kHz. */
const TARGET_SR = 48000;

const WORKLET_NAME = 'voice-capture-tap';
/**
 * The worklet source, inlined so no static asset needs placing. It batches
 * the render quantum (128 samples) into 2048-sample posts, about 23
 * messages per second instead of 375. The partial tail buffer at stop is
 * discarded (under 43 ms), which the 500 ms end trim swallows anyway.
 */
const WORKLET_SRC = `
class VoiceCaptureTap extends AudioWorkletProcessor {
	constructor() {
		super();
		this.buf = new Float32Array(2048);
		this.n = 0;
	}
	process(inputs) {
		const ch = inputs[0] && inputs[0][0];
		if (ch) {
			let i = 0;
			while (i < ch.length) {
				const take = Math.min(ch.length - i, 2048 - this.n);
				this.buf.set(ch.subarray(i, i + take), this.n);
				this.n += take;
				i += take;
				if (this.n === 2048) {
					this.port.postMessage(this.buf.slice(0));
					this.n = 0;
				}
			}
		}
		return true;
	}
}
registerProcessor('${WORKLET_NAME}', VoiceCaptureTap);
`;

/** Map a getUserMedia rejection onto the locked CaptureError vocabulary. */
function mapMicError(e: unknown): CaptureError {
	const name = e instanceof DOMException || e instanceof Error ? e.name : '';
	if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError')
		return { code: 'MIC_PERMISSION_DENIED', message: 'Microphone permission was denied.' };
	if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'DevicesNotFoundError')
		return { code: 'MIC_NOT_FOUND', message: 'No microphone was found.' };
	if (name === 'NotReadableError' || name === 'AbortError' || name === 'TrackStartError')
		return { code: 'NO_AUDIO_INPUT', message: 'The microphone could not be read.' };
	return { code: 'EXTRACTION_FAILED', message: 'Microphone setup failed.', cause: e };
}

/** `superseded`: the run that asked has ended, so its caller does nothing further. `force`: the graph could not be built, so it is let go even inside a visit. */
type AcquireResult = 'ready' | 'superseded' | { error: CaptureError; force: boolean };

export class MicGraph {
	/** `onBlock` receives every block of samples for as long as the graph stands, between runs too. */
	constructor(private readonly onBlock: (data: Float32Array) => void) {}

	/** This visit has called `getUserMedia` (session contract, `micRequested`). Its owner clears it. */
	asked = false;
	sampleRate = TARGET_SR;
	/** The graph is whole: its source is connected to its tap. Set only once the graph is built; a cancel during `resume()` or `buildTap()` leaves it false. */
	private ready = false;
	private stream: MediaStream | null = null;
	private ctx: AudioContext | null = null;
	private srcNode: MediaStreamAudioSourceNode | null = null;
	private tapNode: AudioNode | null = null;
	private sinkNode: GainNode | null = null;

	/** Resume a context that the system suspended between takes. */
	wake(): void {
		if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined);
	}

	/**
	 * Acquire the microphone and stand up the graph, or reuse the one that stands. `current` says whether the run that asked is
	 * still the one in flight; it is read after every wait.
	 */
	async acquire(current: () => boolean): Promise<AcquireResult> {
		if (this.stream && this.ctx) {
			// A visit keeps the graph between runs. Reuse it while it is whole, its track is live, and its context is open; otherwise (a call, a headset
			// pulled, an interruption, a run cancelled before the graph was built) let it go and acquire again.
			if (this.ready && this.stream.getAudioTracks()[0]?.readyState === 'live' && this.ctx.state !== 'closed') {
				try {
					if (this.ctx.state === 'suspended') await this.ctx.resume();
				} catch {
					// Best-effort, as below.
				}
				return current() ? 'ready' : 'superseded';
			}
			this.release();
		}
		let stream: MediaStream;
		try {
			const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
			if (!md?.getUserMedia) {
				return { error: { code: 'MIC_NOT_FOUND', message: 'Microphone capture is not available in this browser context.' }, force: false };
			}
			this.asked = true;
			stream = await md.getUserMedia({
				audio: {
					echoCancellation: false,
					noiseSuppression: false,
					autoGainControl: false,
					channelCount: 1
				}
			});
		} catch (e) {
			return { error: mapMicError(e), force: false };
		}
		if (!current()) {
			for (const t of stream.getTracks()) t.stop();
			return 'superseded';
		}
		this.stream = stream;
		const track = stream.getAudioTracks()[0];
		dbg('mic acquired:', track?.label ?? '(unlabelled)');
		dbg('track settings:', JSON.stringify(track?.getSettings() ?? {}));

		let ctx: AudioContext;
		try {
			ctx = new AudioContext({ sampleRate: TARGET_SR });
		} catch {
			ctx = new AudioContext();
		}
		this.ctx = ctx;
		this.sampleRate = ctx.sampleRate;
		dbg('audio context: sampleRate', ctx.sampleRate, 'state', ctx.state);
		try {
			if (ctx.state === 'suspended') await ctx.resume();
		} catch {
			// Best-effort; the two-tap arming means a user gesture preceded this.
		}
		if (!current()) return 'superseded';

		try {
			this.srcNode = ctx.createMediaStreamSource(stream);
			this.sinkNode = ctx.createGain();
			this.sinkNode.gain.value = 0; // capture-only: the mic must never be audible
			this.sinkNode.connect(ctx.destination);
			const tap = await this.buildTap(ctx);
			if (!current()) return 'superseded';
			this.tapNode = tap;
			this.srcNode.connect(tap);
			tap.connect(this.sinkNode);
			this.ready = true;
		} catch (e) {
			return { error: { code: 'EXTRACTION_FAILED', message: 'Audio capture setup failed.', cause: e }, force: true };
		}
		return 'ready';
	}

	/** AudioWorklet tap, with a ScriptProcessorNode fallback. The worklet loads from a `blob:` address, which the site's `script-src` must allow (`vercel.json`). */
	private async buildTap(ctx: AudioContext): Promise<AudioNode> {
		if (typeof AudioWorkletNode === 'function' && ctx.audioWorklet) {
			try {
				const url = URL.createObjectURL(new Blob([WORKLET_SRC], { type: 'application/javascript' }));
				try {
					await ctx.audioWorklet.addModule(url);
				} finally {
					URL.revokeObjectURL(url);
				}
				const node = new AudioWorkletNode(ctx, WORKLET_NAME, {
					numberOfInputs: 1,
					numberOfOutputs: 1,
					outputChannelCount: [1]
				});
				node.port.onmessage = (ev: MessageEvent) => this.onBlock(ev.data as Float32Array);
				dbg('tap: AudioWorklet');
				return node;
			} catch {
				// Fall through to the ScriptProcessor path.
			}
		}
		const node = ctx.createScriptProcessor(4096, 1, 1);
		node.onaudioprocess = (ev: AudioProcessingEvent) =>
			this.onBlock(new Float32Array(ev.inputBuffer.getChannelData(0)));
		dbg('tap: ScriptProcessor fallback');
		return node;
	}

	/** Release the graph, the tracks, and the context. */
	release(): void {
		this.ready = false;
		if (this.tapNode) {
			// typeof guard first: on the ScriptProcessor fallback path the
			// AudioWorkletNode global may not exist, and a bare instanceof
			// against undefined throws.
			if (typeof AudioWorkletNode === 'function' && this.tapNode instanceof AudioWorkletNode)
				this.tapNode.port.onmessage = null;
			if ('onaudioprocess' in this.tapNode)
				(this.tapNode as ScriptProcessorNode).onaudioprocess = null;
		}
		try {
			this.srcNode?.disconnect();
		} catch {
			// already disconnected
		}
		try {
			this.tapNode?.disconnect();
		} catch {
			// already disconnected
		}
		try {
			this.sinkNode?.disconnect();
		} catch {
			// already disconnected
		}
		if (this.stream) for (const t of this.stream.getTracks()) t.stop();
		if (this.ctx && this.ctx.state !== 'closed') void this.ctx.close().catch(() => undefined);
		this.stream = null;
		this.ctx = null;
		this.srcNode = null;
		this.tapNode = null;
		this.sinkNode = null;
	}
}
