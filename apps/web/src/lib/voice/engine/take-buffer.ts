/** The audio a run has kept so far, in the blocks the microphone posted (N.204, entry 33; it was three members of `live.ts`). */
export class TakeBuffer {
	private chunks: Float32Array[] = [];
	/** Samples held. */
	samples = 0;

	push(data: Float32Array): void {
		this.chunks.push(data);
		this.samples += data.length;
	}

	clear(): void {
		this.chunks = [];
		this.samples = 0;
	}

	/** Drop whole chunks from the front until at most `cap` samples remain. */
	trimToTail(cap: number): void {
		while (this.chunks.length > 1 && this.samples - this.chunks[0].length >= cap) {
			this.samples -= this.chunks[0].length;
			this.chunks.shift();
		}
	}

	/** Assemble the trailing `n` samples into a Float64Array. */
	tail(n: number): Float64Array {
		const out = new Float64Array(n);
		let need = n;
		for (let ci = this.chunks.length - 1; ci >= 0 && need > 0; ci--) {
			const c = this.chunks[ci];
			const take = Math.min(need, c.length);
			for (let i = 0; i < take; i++) out[need - take + i] = c[c.length - take + i];
			need -= take;
		}
		return out;
	}
}
