/**
 * stamp-sw.mjs: two things a build must write into its service worker, after `vite
 * build`: the build's own version, and the names of the HEIC decoder's two files,
 * which the worker keeps for an offline singer (row 113).
 *
 * THE VERSION (N.72). `static/sw.js` is copied verbatim by the static adapter, so nothing in
 * the normal build pipeline can vary it. This runs after `vite build` and
 * replaces `__BUILD_VERSION__` with SvelteKit's own per-build version, which it
 * already writes to `_app/version.json`. It also writes `offline-files.json`,
 * the list of files the worker keeps for use offline.
 *
 * IT FAILS LOUDLY ON PURPOSE. If this silently did nothing, every deploy would
 * ship the placeholder, the bytes would be identical again, and N.72 would be
 * back while the build looked perfectly healthy. A broken build is a far
 * cheaper failure than a beta nobody can update.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const BUILD = new URL('../build/', import.meta.url);
const swPath = new URL('sw.js', BUILD);
const versionPath = new URL('_app/version.json', BUILD);

const fail = (why) => {
	console.error(`stamp-sw: ${why}`);
	process.exit(1);
};

let version;
try {
	version = JSON.parse(readFileSync(versionPath, 'utf8')).version;
} catch (err) {
	fail(`could not read ${versionPath.pathname}: ${err.message}`);
}
if (typeof version !== 'string' || version === '') fail('version.json carried no version');

let sw;
try {
	sw = readFileSync(swPath, 'utf8');
} catch (err) {
	fail(`could not read ${swPath.pathname}: ${err.message}`);
}
if (!sw.includes('__BUILD_VERSION__')) {
	fail('sw.js carries no __BUILD_VERSION__ placeholder, so nothing was stamped');
}

// The list of files the worker keeps for use offline (static/sw.js says what each
// group is). It is every file of the build except the ones named here, so a part
// added to Ilya is kept without anyone remembering to add it.
const NOT_KEPT = [
	/^\/(index|notation-font-lab)\.html$/, // `/` is the page; the lab is a workbench
	/^\/fr\/index\.html$/, // opens `/`; offline, the kept `/` answers for it
	/^\/share\//, // the pictures a shared link shows: other sites fetch them, the app never does
	/^\/sw\.js$/,
	/^\/offline-files\.json$/,
	/^\/_app\/version\.json$/, // answered from the network, or not at all
	/^\/data\//, // the dictionary: the app keeps it in IndexedDB (loader.ts)
	/^\/omr\/models\/[0-9a-f]{64}\//, // homr's models: homr-web keeps them
	/\/\.[^/]*$/
];
const SCAN = [
	/^\/omr\/ort\//,
	/^\/omr\/models\/metre\//,
	/^\/omr\/models\/underlay\/ita\./ // the tempo words' reader: only a score has those
];
/** Read first for every photographed poem (`poem-picture.ts`), not for scores alone, so it is kept from the first visit. */
const POEM_MODEL = /^\/omr\/models\/underlay\/rus_prereform/;
/** Kept even where data is dear: what a page of words, IPA, and music is drawn with, or Ilya shows blanks offline. */
const LIGHT = [
	/^\/fonts\/google-families\.css$/,
	/^\/fonts\/ipa-vowel-sans\/.*\.woff2$/,
	/^\/fonts\/finale-maestro\/FinaleMaestro\.otf$/, // DEFAULT_NOTATION_FONT_ID
	/^\/fonts\/finale-maestro\/FinaleMaestro\.json$/,
	/^\/fonts\/bravura\/Bravura\.woff2$/, // loaded beside every other music font, and the note in the tempo
	/^\/fonts\/bravura\/bravura_metadata\.json$/
];
/** And the two text families' upright Latin, IPA (latin-ext), and Cyrillic, as `google-families.css` names their files. */
const textFonts = (css) =>
	[...css.matchAll(/\/\* (latin|latin-ext|cyrillic) \*\/\s*@font-face \{([^}]*)\}/g)]
		.filter(([, , face]) => /Source (Sans 3|Serif 4)/.test(face) && /font-style: normal/.test(face))
		.map(([, , face]) => face.match(/url\((\/fonts\/[^)]+)\)/)[1]);
const SHELL = /^\/_app\/(?!immutable\/workers\/).*\.(js|css)$/;

const all = readdirSync(BUILD, { withFileTypes: true, recursive: true })
	.filter((entry) => entry.isFile())
	.map((entry) => {
		const bytes = readFileSync(join(entry.parentPath, entry.name));
		const url = '/' + relative(fileURLToPath(BUILD), join(entry.parentPath, entry.name)).split(sep).join('/');
		return { url, size: bytes.length, hash: createHash('sha256').update(bytes).digest('hex').slice(0, 12) };
	})
	.filter(({ url }) => !NOT_KEPT.some((rule) => rule.test(url)))
	.sort((a, b) => a.size - b.size); // the smallest first: a short connection keeps the most parts
const isShell = ({ url }) => SHELL.test(url);
const isScan = ({ url }) => SCAN.some((rule) => rule.test(url));
const shell = all.filter(isShell);
const scan = all.filter(isScan);
const files = all.filter((f) => !isShell(f) && !isScan(f));
for (const [name, group] of Object.entries({ shell, files, scan })) if (group.length === 0) fail(`the build holds no ${name} files`);
if (!files.some(({ url }) => POEM_MODEL.test(url))) fail('the build holds no pre-1918 model for a photographed poem');
for (const [name, rule] of [['ort', SCAN[0]], ['metre', SCAN[1]], ['tempo', SCAN[2]]]) {
	if (!scan.some(({ url }) => rule.test(url))) fail(`the build holds no ${name} file for the score reader`);
}

const text = new Set(textFonts(readFileSync(new URL('fonts/google-families.css', BUILD), 'utf8')));
if (text.size !== 6) fail(`google-families.css names ${text.size} text fonts to keep, not 6`);
const light = files.filter(({ url }) => text.has(url) || LIGHT.some((rule) => rule.test(url)));
if (light.length !== text.size + LIGHT.length) fail('the build is missing a font that Ilya keeps where data is dear');
const hashes = (group) => Object.fromEntries(group.map(({ url, hash }) => [url, hash]));
// `files` names the shell too, so a page of a newer build can bring an older worker's cache up to it.
writeFileSync(
	new URL('offline-files.json', BUILD),
	JSON.stringify({ version, shell: shell.map(({ url }) => url), light: light.map(({ url }) => url), files: hashes([...shell, ...files]), scan: hashes(scan) })
);
writeFileSync(swPath, sw.replaceAll('__BUILD_VERSION__', version));
const mb = (group) => `${group.length} files, ${(group.reduce((n, f) => n + f.size, 0) / 1e6).toFixed(1)} MB`;
console.log(`stamp-sw: kept offline: shell ${mb(shell)}; background ${mb(files)} (${mb(light)} where data is dear); after a first scan ${mb(scan)}`);
console.log(`stamp-sw: CACHE_VERSION is now ilya-${version}`);
