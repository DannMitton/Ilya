#!/usr/bin/env node
/**
 * The Alpha gate: the parts of the Alpha Law (docs/memory/CONTRACT.md) that a
 * machine can check. How to use it, and what it cannot stop: docs/alpha-gate.md.
 *
 * A push that changes the app on Shane or main is refused unless this machine
 * holds a verification record for that exact code. Test results in the record
 * come from runs this script made itself, never from a typed claim.
 *
 * The code is identified by its FINGERPRINT: a hash of the commit's top-level
 * tree without docs/. The same files give the same fingerprint in a scratch
 * copy and in the main folder, whatever the commit is called.
 *
 * No dependencies, so the installed copy runs from inside .git.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { createConnection } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
/** The one store a push reads. ALPHA_GATE_STORE moves only the records made by hand, for a trial. */
const PUSH_STORE = join(homedir(), '.ilya-alpha-gate');
const STORE = process.argv[2] === 'pre-push' ? PUSH_STORE : process.env.ALPHA_GATE_STORE || PUSH_STORE;
const PROTECTED = ['refs/heads/Shane', 'refs/heads/main'];
const HOOK_MARK = '# ilya-alpha-gate';
const NO_COMMIT = /^0+$/;

/** The unit gates, by the names ilya-ship.sh uses. It also compares counts with their baselines; this checks exit codes. */
const UNIT_GATES = [
	['phonology', ['test:phonology']],
	['dictionary', ['test:dictionary']],
	['web-check', ['--filter', '@ilya/web', 'check']],
	['web-test', ['--filter', '@ilya/web', 'test']],
	['score-parser', ['--filter', '@ilya/score-parser', 'test']],
	['blurb', ['test:blurb']],
	['integration', ['test:integration']],
	['ratchets', ['ratchets']],
];
const BROWSER_SUITES = { browser: 'chromium', phone: 'phone' };
/** Where playwright.config.ts starts the app. */
const APP_PORT = 5173;

/**
 * The files a data check may cover: text the app only reads, kept under a fixed
 * name. A rebuilt dictionary is not here. It renames its files and replaces
 * every entry, so it needs the full run.
 */
const DATA_FILES = ['data/singer-supplement.json', 'data/blurb-composer.json'];
/** Unit tests never reach a browser, so they may change with the data they check. They all run again. */
const UNIT_TEST = /^(apps\/web\/src|packages\/[^/]+\/(src|tests)|tests)\/.+\.test\.ts$/;
/** The browser tests that load this data, transcribe, and open the card. */
const DATA_BROWSER_TESTS = ['core-loop', 'word-tap-opens-analysis', 'geminate-chips', 'offline-dictionary'].map((name) => `e2e/${name}.test.ts`);

class Refusal extends Error {}
const refuse = (message) => {
	throw new Refusal(message);
};

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 26 }).trim();
const now = () => new Date().toISOString();

// ── The code being checked ──────────────────────────────────────────────

export function fingerprint(commit) {
	const entries = git('ls-tree', `${commit}^{commit}`)
		.split('\n')
		.filter((line) => line.split('\t')[1] !== 'docs');
	return createHash('sha256').update(entries.join('\n')).digest('hex').slice(0, 16);
}

/** The fingerprint of the files on disk. Refuses when they differ from the commit, because a run would test something else. */
function cleanFingerprint() {
	const changed = git('status', '--porcelain', '--', ':/', ':(top,exclude)docs');
	if (changed) refuse(`Files outside docs/ differ from the commit, so a run would not test it:\n${changed}`);
	return fingerprint('HEAD');
}

// ── The record ──────────────────────────────────────────────────────────

const recordPath = (print) => join(STORE, print, 'record.json');

function readRecord(print) {
	const path = recordPath(print);
	return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { fingerprint: print, suites: {}, looks: [], exceptions: [] };
}

function writeRecord(record) {
	mkdirSync(join(STORE, record.fingerprint), { recursive: true });
	const path = recordPath(record.fingerprint);
	writeFileSync(`${path}.new`, `${JSON.stringify(record, null, '\t')}\n`);
	renameSync(`${path}.new`, path);
}

/** Everything the record still lacks, in words a person can act on. Empty means the push may go. */
export function missing(record) {
	const gaps = [];
	const excepted = new Set(record.exceptions.map((e) => e.test));
	const units = record.suites.units;
	if (!units) gaps.push('The eight unit gates have not been run. Run: node scripts/alpha-gate/alpha-gate.mjs run units');
	else for (const gate of units.gates.filter((g) => !g.ok)) gaps.push(`Unit gate "${gate.name}" failed.`);
	const { data } = record.suites;
	if (data) {
		if (!data.compact) gaps.push('The compact dictionary does not match its sources (pnpm dict:compact:check).');
		for (const test of data.failing.filter((t) => !excepted.has(t))) gaps.push(`data: still failing: ${test}`);
		const base = readRecord(data.base);
		if (base.suites.data || missing(base).length) gaps.push(`The data check rests on code ${data.base}, which has no full record.`);
	}
	for (const name of Object.keys(BROWSER_SUITES)) {
		const suite = record.suites[name];
		if (!suite && data) continue;
		if (!suite) gaps.push(`The ${name} suite has not been run. Run: node scripts/alpha-gate/alpha-gate.mjs run ${name}`);
		else for (const test of suite.failing.filter((t) => !excepted.has(t))) gaps.push(`${name}: still failing: ${test}`);
	}
	if (!record.looks.length) gaps.push('Nobody has recorded looking at the app. Run: node scripts/alpha-gate/alpha-gate.mjs look (see docs/alpha-gate.md)');
	return gaps;
}

// ── Runs ────────────────────────────────────────────────────────────────

function runUnits() {
	return UNIT_GATES.map(([name, args]) => {
		console.log(`\n── ${name}: pnpm ${args.join(' ')}`);
		const ok = spawnSync('pnpm', args, { stdio: 'inherit' }).status === 0;
		return { name, ok };
	});
}

/** Every test in a Playwright JSON report, as { id, ok, skipped }. The id holds no line number, so it survives an edit above the test. */
export function readPlaywright(report) {
	const tests = [];
	const visit = (suite, file, titles) => {
		for (const spec of suite.specs ?? []) {
			const skipped = (spec.tests ?? []).length > 0 && spec.tests.every((t) => t.status === 'skipped');
			tests.push({ id: [file, ...titles, spec.title].join(' › '), ok: spec.ok, skipped });
		}
		for (const child of suite.suites ?? []) visit(child, file, [...titles, child.title]);
	};
	for (const suite of report.suites ?? []) visit(suite, suite.file ?? suite.title, []);
	return tests;
}

/** Whether anything answers on the app's port, on either form of localhost. */
export async function portInUse(port) {
	const answers = (host) =>
		new Promise((done) => {
			const socket = createConnection({ port, host, timeout: 2000 });
			socket.once('connect', () => done(true)).once('timeout', () => done(true)).once('error', () => done(false));
			socket.once('connect', () => socket.destroy()).once('timeout', () => socket.destroy());
		});
	return (await Promise.all(['127.0.0.1', '::1'].map(answers))).includes(true);
}

/** One test serves apps/web/build, which git ignores, so an old build there would be tested as if it were this code. */
function buildApp() {
	console.log('\n── build: pnpm --filter @ilya/web build');
	if (spawnSync('pnpm', ['--filter', '@ilya/web', 'build'], { stdio: 'inherit' }).status !== 0) refuse('The production build failed, so nothing is recorded.');
}

async function needFreePort() {
	if (await portInUse(APP_PORT)) refuse(`Something already answers on localhost:${APP_PORT}, and the tests would check that instead of this code. Stop it, then run again.`);
}

async function runBrowser(name, onlyFiles) {
	// Asked again here, because the build and the unit gates before this take minutes.
	await needFreePort();
	const output = join(tmpdir(), `alpha-gate-${process.pid}.json`);
	const args = ['--filter', '@ilya/web', 'exec', 'playwright', 'test', `--project=${BROWSER_SUITES[name]}`, '--reporter=list,json', '--retries=0', ...onlyFiles];
	console.log(`\n── ${name}: pnpm ${args.join(' ')}`);
	// CI=1 makes Playwright start its own server. It would also retry quietly, so the retries are off: a repeat has to be asked for, and it shows.
	const { status } = spawnSync('pnpm', args, { stdio: 'inherit', env: { ...process.env, CI: '1', PLAYWRIGHT_JSON_OUTPUT_NAME: output } });
	if (!existsSync(output)) refuse(`Playwright left no report (exit ${status}), so nothing is recorded.`);
	const report = JSON.parse(readFileSync(output, 'utf8'));
	const tests = readPlaywright(report);
	const failing = tests.filter((t) => !t.ok).map((t) => t.id);
	// A non-zero exit with no failing test is a run that broke: a server that never started, or an interruption.
	if (!tests.length || report.errors?.length || (status !== 0 && !failing.length)) refuse(`The ${name} run broke (exit ${status}, ${tests.length} tests), so nothing is recorded.`);
	return { tests, failing, skipped: tests.filter((t) => t.skipped).map((t) => t.id) };
}

/** The changes between two commits, outside docs/, as { path, status, regular }. */
function changesBetween(base, head) {
	const raw = git('diff', '--raw', '--no-renames', '--abbrev=40', base, head, '--', ':/', ':(top,exclude)docs');
	return raw.split('\n').filter(Boolean).map((line) => {
		const [meta, path] = line.split('\t');
		const [before, after, , , status] = meta.slice(1).split(' ');
		return { path, status, regular: before === '100644' && after === '100644' };
	});
}

/** Whether any text in a JSON value holds "<". The card shows notes as HTML, so markup in data could act as code. */
export function holdsMarkup(value) {
	if (typeof value === 'string') return value.includes('<');
	return value !== null && typeof value === 'object' && Object.entries(value).some(([key, inner]) => key.includes('<') || holdsMarkup(inner));
}

/** Why these changes are more than data. Empty means the data check may cover them. */
export function notData(changes, readFile) {
	const reasons = [];
	for (const { path, status, regular } of changes) {
		if (UNIT_TEST.test(path)) continue;
		if (!DATA_FILES.includes(path)) reasons.push(`${path} is not on the data list.`);
		else if (status !== 'M' || !regular) reasons.push(`${path} was added, removed, or changed in kind, not edited.`);
		else {
			try {
				if (holdsMarkup(JSON.parse(readFile(path)))) reasons.push(`${path} holds "<", which the page could run as markup.`);
			} catch {
				reasons.push(`${path} is not valid JSON.`);
			}
		}
	}
	if (!changes.some(({ path }) => DATA_FILES.includes(path))) reasons.push('No data file changed.');
	return reasons;
}

/** The newest earlier commit with a full record of its own. A data check never rests on another data check, so small steps cannot add up unseen. */
function fullBase(print) {
	for (const commit of git('rev-list', '--max-count=100', 'HEAD').split('\n')) {
		const candidate = fingerprint(commit);
		if (candidate === print) continue;
		const record = readRecord(candidate);
		if (!record.suites.data && !missing(record).length) return { commit, print: candidate };
	}
	return refuse('No earlier commit in this branch has a full record on this machine, so the full run is needed: units, browser, phone, and look.');
}

async function runData(print) {
	const base = fullBase(print);
	const changes = changesBetween(base.commit, 'HEAD');
	const reasons = notData(changes, (path) => git('show', `HEAD:${path}`));
	if (reasons.length) refuse(`This is more than a data change since ${base.commit.slice(0, 8)}, so it needs the full run:\n${reasons.map((r) => `  - ${r}`).join('\n')}`);
	const gates = runUnits();
	const compact = spawnSync('pnpm', ['dict:compact:check'], { stdio: 'inherit' }).status === 0;
	const { tests, failing, skipped } = await runBrowser('browser', DATA_BROWSER_TESTS);
	return { units: { gates }, data: { base: base.print, baseCommit: base.commit, files: changes.map((c) => c.path), compact, total: tests.length, failing, skipped } };
}

async function commandRun([name, ...files]) {
	if (!['units', 'data'].includes(name) && !(name in BROWSER_SUITES)) refuse('Use: run units | run browser [test files] | run phone [test files] | run data');
	const print = cleanFingerprint();
	if (name !== 'units') await needFreePort();
	let results;
	if (name === 'units') {
		results = { units: { gates: runUnits() } };
	} else if (name === 'data') {
		results = await runData(print);
	} else {
		const earlier = readRecord(print).suites[name];
		if (files.length && !earlier) refuse(`Run the whole ${name} suite first. Naming files only repeats tests that failed in it.`);
		if (name === 'browser') buildApp();
		const { tests, failing, skipped } = await runBrowser(name, files);
		if (files.length) {
			const passed = new Set(tests.filter((t) => t.ok && !t.skipped).map((t) => t.id));
			const repeated = earlier.failing.filter((id) => passed.has(id));
			const stillFailing = [...new Set([...earlier.failing.filter((id) => !passed.has(id)), ...failing])];
			const passedOnRepeat = [...new Set([...earlier.passedOnRepeat, ...repeated])];
			results = { [name]: { ...earlier, failing: stillFailing, passedOnRepeat } };
		} else {
			results = { [name]: { total: tests.length, failing, skipped, passedOnRepeat: [] } };
		}
	}
	if (cleanFingerprint() !== print) refuse('The code changed during the run, so nothing is recorded.');
	const record = readRecord(print);
	const stamp = { at: now(), commit: git('rev-parse', 'HEAD') };
	for (const [suite, result] of Object.entries(results)) record.suites[suite] = { ...result, ...stamp };
	// The full suites replace a data check.
	if (Object.keys(BROWSER_SUITES).every((suite) => record.suites[suite])) delete record.suites.data;
	writeRecord(record);
	commandStatus();
	const passed = Object.values(results).every((r) => (r.gates ?? []).every((g) => g.ok) && !r.failing?.length && r.compact !== false);
	return passed ? 0 : 1;
}

// ── Looking, and exceptions ─────────────────────────────────────────────

function options(args) {
	const found = {};
	for (let i = 0; i < args.length; i += 2) {
		if (!args[i].startsWith('--') || args[i + 1] === undefined) refuse(`Expected --name value, and got: ${args[i]}`);
		found[args[i].slice(2)] = args[i + 1];
	}
	return found;
}

function commandLook(args) {
	const { opened, saw, picture } = options(args);
	if (!opened || !saw || !picture) refuse('Use: look --opened "<what>" --saw "<what it showed>" --picture <screenshot file>');
	if (!existsSync(picture) || !/^\.(png|jpe?g|webp)$/i.test(extname(picture))) refuse(`Not a screenshot file: ${picture}`);
	const print = cleanFingerprint();
	const committed = Number(git('log', '-1', '--format=%ct', 'HEAD', '--', ':/', ':(top,exclude)docs')) * 1000;
	if (statSync(picture).mtimeMs < committed) refuse('That screenshot is older than the code it is meant to show.');
	const record = readRecord(print);
	const copy = join(STORE, print, `look-${record.looks.length + 1}${extname(picture).toLowerCase()}`);
	mkdirSync(join(STORE, print), { recursive: true });
	copyFileSync(picture, copy);
	record.looks.push({ opened, saw, picture: copy, at: now() });
	writeRecord(record);
	commandStatus();
}

function commandExcept(args) {
	const { test, words } = options(args);
	if (!test || !words) refuse('Use: except --test "<the failing test, as printed>" --words "<what Dann said, and when>"');
	const record = readRecord(cleanFingerprint());
	const failing = Object.values(record.suites).flatMap((suite) => suite.failing ?? []);
	if (!failing.includes(test)) refuse(`No failing test on record is called: ${test}`);
	record.exceptions.push({ test, words, at: now() });
	writeRecord(record);
	commandStatus();
}

function describe(record) {
	const lines = [];
	const { units } = record.suites;
	if (units) lines.push(`Unit gates: ${units.gates.filter((g) => g.ok).length} of ${units.gates.length} passed, ${units.at}`);
	for (const name of Object.keys(BROWSER_SUITES)) {
		const suite = record.suites[name];
		if (!suite) continue;
		lines.push(`${name}: ${suite.total} tests, ${suite.failing.length} failing, ${suite.passedOnRepeat.length} passed only when repeated, ${suite.at}`);
		for (const test of suite.skipped) lines.push(`  skipped: ${test}`);
	}
	const { data } = record.suites;
	if (data) {
		const base = readRecord(data.base);
		lines.push(`Data check: ${data.files.join(', ')} changed since ${data.baseCommit.slice(0, 8)}. ${data.total} browser tests repeated, ${data.failing.length} failing, ${data.at}`);
		lines.push(`The rest was tested on ${data.baseCommit.slice(0, 8)}, not again:\n${describe(base)}`);
	}
	for (const look of record.looks) lines.push(`Looked at: ${look.opened}. Saw: ${look.saw}`);
	for (const e of record.exceptions) lines.push(`EXCEPTION, said to be in Dann's words: "${e.words}" for ${e.test}`);
	return lines.map((line) => `  ${line}`).join('\n');
}

function commandStatus() {
	const print = fingerprint('HEAD');
	const record = readRecord(print);
	const gaps = missing(record);
	console.log(`\nAlpha gate, code ${print}\n${describe(record)}`);
	if (resolve(STORE) !== resolve(PUSH_STORE)) {
		console.log(`This record is in ${STORE}. A push reads only ${PUSH_STORE}, so it does not count there. Unset ALPHA_GATE_STORE and run again.`);
		return 1;
	}
	console.log(gaps.length ? `Not verified yet:\n${gaps.map((g) => `  - ${g}`).join('\n')}` : 'Verified. This code may be pushed.');
	return gaps.length ? 1 : 0;
}

// ── The release check ───────────────────────────────────────────────────

/** Open items in open-rulings.md. Only its Done, Changed, and Parked sections, and its standing rulings, are settled. */
export function openRulings(markdown) {
	const settled = /^(Standing rulings|\d+\. (Done|Changed by Dann|Parked by Dann))/;
	const items = [];
	let sections = 0;
	let open = false;
	for (const line of markdown.split('\n')) {
		const heading = line.match(/^## (.+)/);
		if (heading) {
			sections += 1;
			open = !settled.test(heading[1]);
			continue;
		}
		if (!open) continue;
		const cells = line.startsWith('|') ? line.split('|').slice(1, -1).map((c) => c.trim()) : null;
		if (cells && !/^:?-+:?$/.test(cells[0]) && !['#', 'Work'].includes(cells[0])) items.push(/^\d+$/.test(cells[0]) ? `Ruling ${cells[0]}: ${cells[1]}` : `Built, not shipped: ${cells[0]}`);
		else if (!cells && line.startsWith('- ')) items.push(line.slice(2));
	}
	if (!sections) refuse('The rulings file has no sections, so it cannot be read.');
	return items;
}

/** Audit rows that are not finished. A row "left on purpose" stays open until Dann's agreement is on file, because a report wrote that verdict. */
export function openFindings(tsv) {
	const [header, ...rows] = tsv.trimEnd().split('\n').map((line) => line.split('\t'));
	const id = header.indexOf('ledger_id');
	const title = header.indexOf('title');
	const verdict = header.findLastIndex((name) => /^r\d+_verdict$/.test(name));
	if (id < 0 || title < 0 || verdict < 0) refuse('The audit ledger lacks a ledger_id, title, or verdict column.');
	return rows.filter((row) => !['FIXED', 'NO LONGER RELEVANT'].includes(row[verdict])).map((row) => ({ id: row[id], text: `${row[id]} (${row[verdict]}): ${row[title]}` }));
}

/** The audit rows Dann agreed to leave: one per line, "ledger_id <tab> date <tab> his words". A line with no words does not count. */
export function agreedIds(tsv) {
	return new Set(tsv.split('\n').map((line) => line.split('\t')).filter((c) => c.length >= 3 && /^\d{4}-\d\d-\d\d/.test(c[1]) && c[2].trim()).map((c) => c[0]));
}

function commandRelease(args) {
	const { rulings, ledger, agreed } = options(args);
	if (!rulings || !ledger) refuse('Use: release --rulings <open-rulings.md> --ledger <audit ledger .tsv> [--agreed <file>]');
	const leave = agreed ? agreedIds(readFileSync(agreed, 'utf8')) : new Set();
	const items = openRulings(readFileSync(rulings, 'utf8'));
	const findings = openFindings(readFileSync(ledger, 'utf8')).filter((f) => !leave.has(f.id));
	for (const item of [...items, ...findings.map((f) => f.text)]) console.log(`  - ${item}`);
	const total = items.length + findings.length;
	const print = fingerprint('HEAD');
	const record = readRecord(print);
	record.release = { open: total, at: now() };
	writeRecord(record);
	console.log(total ? `\nNOT READY TO RELEASE: ${items.length} rulings and requests, and ${findings.length} audit findings, are unfinished.` : '\nNothing unfinished is on file.');
	return total ? 1 : 0;
}

// ── The push ────────────────────────────────────────────────────────────

/** Why this ref may not be pushed, or null when it may. */
export function judge({ remoteRef, localSha, remoteSha }) {
	const isTag = remoteRef.startsWith('refs/tags/');
	if (!isTag && !PROTECTED.includes(remoteRef)) return null;
	if (NO_COMMIT.test(localSha)) return isTag ? null : `This would delete ${remoteRef}.`;
	const print = fingerprint(localSha);
	const record = readRecord(print);
	if (isTag) return record.release?.open === 0 ? null : `${remoteRef} marks a release, and the release check has not passed for this code. Run: node scripts/alpha-gate/alpha-gate.mjs release (see docs/alpha-gate.md)`;
	let onlyDocs = false;
	try {
		onlyDocs = !NO_COMMIT.test(remoteSha) && fingerprint(remoteSha) === print;
	} catch {
		// The branch on GitHub holds a commit this machine lacks, so it cannot be compared.
	}
	if (onlyDocs) return null;
	const gaps = missing(record);
	if (gaps.length) return `${remoteRef}, code ${print}, is not verified:\n${gaps.map((g) => `  - ${g}`).join('\n')}`;
	console.error(`Alpha gate: ${remoteRef}, code ${print}, is verified.\n${describe(record)}`);
	return null;
}

function commandPrePush() {
	const reasons = readFileSync(0, 'utf8')
		.split('\n')
		.filter(Boolean)
		.map((line) => line.split(' '))
		.map(([, localSha, remoteRef, remoteSha]) => judge({ localSha, remoteRef, remoteSha }))
		.filter(Boolean);
	if (reasons.length) refuse(`PUSH REFUSED BY THE ALPHA GATE. Nothing reached GitHub, and your commit is safe.\n${reasons.join('\n')}`);
}

// ── Installing ──────────────────────────────────────────────────────────

function commandInstall() {
	const hook = resolve(git('rev-parse', '--git-path', 'hooks'), 'pre-push');
	if (existsSync(hook) && !readFileSync(hook, 'utf8').includes(HOOK_MARK)) refuse(`Another pre-push hook is already there: ${hook}. Nothing was changed.`);
	const home = resolve(git('rev-parse', '--git-common-dir'), 'alpha-gate');
	mkdirSync(home, { recursive: true });
	mkdirSync(resolve(hook, '..'), { recursive: true });
	const copy = join(home, 'alpha-gate.mjs');
	if (SELF !== copy) copyFileSync(SELF, copy);
	// GitHub Desktop starts hooks without the shell's PATH, so the node in use now is written in, with a search as the fallback.
	writeFileSync(
		hook,
		`#!/bin/sh
${HOOK_MARK}
NODE="${process.execPath}"
[ -x "$NODE" ] || NODE=$(command -v node)
if [ -z "$NODE" ]; then
  echo "PUSH REFUSED BY THE ALPHA GATE: node was not found. Run the install again: docs/alpha-gate.md" >&2
  exit 1
fi
exec "$NODE" "${copy}" pre-push
`,
	);
	chmodSync(hook, 0o755);
	console.log(`The Alpha gate now guards pushes to Shane, main, and release tags from this folder.\nHook: ${hook}`);
}

const COMMANDS = { run: commandRun, look: commandLook, except: commandExcept, status: commandStatus, release: commandRelease, 'pre-push': commandPrePush, install: commandInstall };

if (process.argv[1] && resolve(process.argv[1]) === SELF) {
	const [name, ...args] = process.argv.slice(2);
	try {
		if (!COMMANDS[name]) refuse(`Use one of: ${Object.keys(COMMANDS).join(', ')}. See docs/alpha-gate.md`);
		process.exitCode = (await COMMANDS[name](args)) ?? 0;
	} catch (error) {
		console.error(error instanceof Refusal ? error.message : `The Alpha gate broke, so it refuses: ${error.stack}`);
		process.exitCode = 1;
	}
}
