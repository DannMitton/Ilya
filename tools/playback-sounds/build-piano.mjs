/**
 * Makes the recorded notes of playback's piano (`apps/web/static/sounds/piano/<midi>.mp3`) from the Versilian Community Sample
 * Library: a Steinway B grand, pedal down, near microphones, the third loudness of its layers. Dann chose it by ear, 2026-12-26.
 *
 *     node tools/playback-sounds/build-piano.mjs
 *
 * Needs `ffmpeg` and `curl`. Every fourth semitone from D2 to D6 covers the voice; the player tunes each to its neighbours. What is
 * done to a recording: both channels mixed to one, the silence before the hammer cut, ten seconds kept and faded, the loudness of
 * its first second made the same as the others', and MP3, which every browser opens.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const COMMIT = '7f9e4b50cf48d03092cbcb8091c77bc67cd81409';
const FOLDER = 'Chordophones/Zithers/Grand Piano, Steinway B/Sus';
const OUT = fileURLToPath(new URL('../../apps/web/static/sounds/piano/', import.meta.url));
const RATE = 44100;
const SECONDS = 10;
const FADE = 1.5;
/** The loudest sample of the whole set. */
const PEAK = 0.9;
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const big = { maxBuffer: 1 << 28 };
const made = [];
for (let midi = 38; midi <= 86; midi += 4) {
	const note = `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
	const path = `${FOLDER}/JHPiano_Sus_Close_${note}_vl3_rr1.wav`;
	const wav = execFileSync('curl', ['-sSf', `https://raw.githubusercontent.com/sgossner/VCSL/${COMMIT}/${path.split('/').map(encodeURIComponent).join('/')}`], big);
	const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', '-', '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { ...big, input: wav });
	const all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
	const top = all.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
	const onset = Math.max(0, all.findIndex((v) => Math.abs(v) > 0.03 * top) - 60);
	const x = all.slice(onset, onset + SECONDS * RATE);
	const fade = Math.min(x.length, FADE * RATE);
	for (let i = 0; i < fade; i++) x[x.length - 1 - i] *= i / fade;
	const first = x.subarray(0, RATE);
	const rms = Math.sqrt(first.reduce((s, v) => s + v * v, 0) / first.length);
	made.push({ midi, note, x: x.map((v) => v / rms) });
}
const loudest = made.reduce((m, { x }) => x.reduce((a, v) => Math.max(a, Math.abs(v)), m), 0);
mkdirSync(OUT, { recursive: true });
for (const { midi, note, x } of made) {
	const pcm = Buffer.from(x.map((v) => (v / loudest) * PEAK).buffer);
	const mp3 = execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '3', '-map_metadata', '-1', '-f', 'mp3', '-'], { ...big, input: pcm });
	writeFileSync(`${OUT}${midi}.mp3`, mp3);
	console.log(midi, note, mp3.length);
}
