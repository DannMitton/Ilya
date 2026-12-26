/**
 * Renders every playback sound in `SOUND_IDS` (`apps/web/src/lib/playback/sounds.ts`), without a speaker, and measures each: the pitch
 * heard, and the loudness (EBU R128, by ffmpeg) of the same line low and high in the voice's range. `LEVEL` in `sounds.ts` was
 * set from these numbers.
 *
 *     pnpm --filter @ilya/web dev        (in another shell)
 *     node tools/playback-sounds/measure.cjs <folder for the WAV files>
 *
 * Needs `playwright` and `ffmpeg` on the machine.
 */
const { chromium } = require('playwright');
const { writeFileSync, mkdirSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const { join } = require('node:path');

const out = process.argv[2];
if (!out) throw new Error('Name a folder for the WAV files.');
mkdirSync(out, { recursive: true });

function wav(samples, rate) {
	const b = Buffer.alloc(44 + samples.length * 2);
	b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
	b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28);
	b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
	samples.forEach((s, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2));
	return b;
}
/** The period with the best autocorrelation near the pitch asked for, as cents from it. */
function centsOff(x, rate, hz) {
	const at = (lag) => { let s = 0; for (let i = 0; i < 12000; i++) s += x[i] * x[i + lag]; return s; };
	const mid = rate / hz;
	let best = 0, top = -Infinity;
	for (let lag = Math.floor(mid * 0.9); lag <= Math.ceil(mid * 1.1); lag++) { const v = at(lag); if (v > top) { top = v; best = lag; } }
	const [a, b, c] = [at(best - 1), top, at(best + 1)];
	return 1200 * Math.log2(rate / (best + (a - c) / (2 * (a - 2 * b + c))) / hz);
}

(async () => {
	const browser = await chromium.launch();
	const page = await browser.newPage();
	await page.goto('http://localhost:5173/');
	const ids = await page.evaluate(async () => (await import('/src/lib/playback/sounds.ts')).SOUND_IDS);
	for (const id of ids) {
		const row = [id.padEnd(12)];
		for (const [name, root] of [['low', 45], ['middle', 57], ['high', 72]]) {
			const samples = await page.evaluate(async ([id, root]) => {
				const { strike } = await import('/src/lib/playback/sounds.ts');
				const ctx = new OfflineAudioContext(1, 44100 * 6, 44100);
				[0, 2, 4, 5, 7].forEach((step, i) => strike(ctx, ctx.destination, id, { midi: root + step, at: i, seconds: i === 4 ? 1.5 : 1, gain: 1 }));
				return Array.from((await ctx.startRendering()).getChannelData(0));
			}, [id, root]);
			const file = join(out, `${id}-${name}.wav`);
			writeFileSync(file, wav(samples, 44100));
			const log = spawnSync('ffmpeg', ['-nostats', '-i', file, '-af', 'ebur128', '-f', 'null', '-']).stderr.toString();
			const lufs = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1];
			const peak = samples.reduce((m, s) => Math.max(m, Math.abs(s)), 0);
			row.push(`${name}: ${lufs} LUFS, peak ${peak.toFixed(2)}, ${centsOff(samples.slice(13000), 44100, 440 * 2 ** ((root - 69) / 12)).toFixed(0)} cents`);
		}
		console.log(row.join(' | '));
	}
	await browser.close();
})();
