/**
 * Breaks each rule on purpose, against a throwaway repository with a real
 * remote and a real `git push`. Run: node --test scripts/alpha-gate/alpha-gate.test.mjs
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { agreedIds, holdsMarkup, openFindings, openRulings, readPlaywright } from './alpha-gate.mjs';

const GATE = fileURLToPath(new URL('./alpha-gate.mjs', import.meta.url));
const SUPPLEMENT = 'data/singer-supplement.json';
const DATA_TEST = 'apps/web/src/lib/words.test.ts';
let work;
let env;

const sh = (command, ...args) => {
	const run = spawnSync(command, args, { cwd: work, env, encoding: 'utf8' });
	return { status: run.status, text: run.stdout + run.stderr };
};
const git = (...args) => {
	const run = sh('git', ...args);
	assert.equal(run.status, 0, run.text);
	return run.text.trim();
};
const gate = (...args) => sh(process.execPath, GATE, ...args);
const push = (...args) => sh('git', 'push', 'origin', ...args);
const commit = (file, text) => {
	mkdirSync(join(work, file, '..'), { recursive: true });
	writeFileSync(join(work, file), text);
	git('add', '-A');
	git('commit', '-qm', file);
};
const refused = (run, why) => {
	assert.notEqual(run.status, 0, `expected a refusal:\n${run.text}`);
	assert.match(run.text, why);
};
const allowed = (run) => assert.equal(run.status, 0, run.text);

/** A stand-in for pnpm: unit gates pass unless FAIL_UNIT names one; Playwright writes a report with FAIL_TESTS failing. */
const FAKE_PNPM = `#!${process.execPath}
const args = process.argv.slice(2);
require('fs').appendFileSync(process.env.HOME + '/pnpm.log', args.join(' ') + '\\n');
if (!args.includes('playwright')) process.exit(args.includes(process.env.FAIL_UNIT) ? 1 : 0);
if (process.env.BREAK_RUN || process.env.CI !== '1' || !args.includes('--retries=0')) process.exit(1);
const failing = (process.env.FAIL_TESTS ?? '').split(',');
const specs = ['one', 'two'].map((title) => ({ title, ok: !failing.includes(title), tests: [{ status: process.env.SKIP_TESTS === title ? 'skipped' : 'expected' }] }));
require('fs').writeFileSync(process.env.PLAYWRIGHT_JSON_OUTPUT_NAME, JSON.stringify({ suites: [{ file: 'a.test.ts', specs }], errors: [] }));
process.exit(specs.every((s) => s.ok) ? 0 : 1);
`;

const verify = () => {
	for (const suite of ['units', 'browser', 'phone']) gate('run', suite);
	const picture = join(env.HOME, 'look.png');
	writeFileSync(picture, 'png');
	return gate('look', '--opened', 'the song page', '--saw', 'the new line', '--picture', picture);
};

beforeEach(() => {
	const root = mkdtempSync(join(tmpdir(), 'alpha-gate-test-'));
	work = join(root, 'work');
	const bin = join(root, 'bin');
	mkdirSync(work);
	mkdirSync(bin);
	writeFileSync(join(bin, 'pnpm'), FAKE_PNPM, { mode: 0o755 });
	env = { PATH: `${bin}:${process.env.PATH}`, HOME: root, GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com' };
	spawnSync('git', ['init', '-q', '--bare', join(root, 'remote.git')]);
	git('init', '-q', '-b', 'Shane');
	git('remote', 'add', 'origin', join(root, 'remote.git'));
	commit(SUPPLEMENT, '{"вода": "water"}');
	commit('app/a.txt', 'shipped');
	git('push', '-q', 'origin', 'Shane');
	allowed(gate('install'));
	commit('app/a.txt', 'changed');
});

test('a push with no record is refused, on Shane and on main', () => {
	refused(push('Shane'), /PUSH REFUSED[\s\S]*have not been run/);
	refused(push('Shane:main'), /PUSH REFUSED/);
	assert.notEqual(git('rev-parse', 'HEAD'), git('ls-remote', 'origin', 'refs/heads/Shane').split('\t')[0]);
});

test('a full record lets the push through, and one more change is refused again', () => {
	allowed(verify());
	allowed(push('Shane'));
	commit('app/a.txt', 'changed after the check');
	refused(push('Shane'), /not verified/);
});

test('every part of the record is needed', () => {
	gate('run', 'units');
	gate('run', 'browser');
	refused(push('Shane'), /phone suite has not been run[\s\S]*Nobody has recorded looking/);
});

test('a failing unit gate and a failing browser test are refused', () => {
	env.FAIL_UNIT = 'ratchets';
	env.FAIL_TESTS = 'two';
	verify();
	refused(push('Shane'), /"ratchets" failed[\s\S]*still failing: a\.test\.ts › two/);
});

test('a failing test clears by passing on repeat, or by an exception that is shown', () => {
	env.FAIL_TESTS = 'two';
	verify();
	delete env.FAIL_TESTS;
	gate('run', 'browser', 'a.test.ts');
	refused(push('Shane'), /phone: still failing/);
	refused(gate('except', '--test', 'no such test', '--words', 'yes'), /No failing test/);
	allowed(gate('except', '--test', 'a.test.ts › two', '--words', 'Leave it, 2026-12-24'));
	const run = push('Shane');
	allowed(run);
	assert.match(run.text, /1 passed only when repeated[\s\S]*EXCEPTION[\s\S]*Leave it/);
});

test('a run is not recorded when it breaks, when files are uncommitted, or when only part was run', () => {
	refused(gate('run', 'browser', 'a.test.ts'), /whole browser suite first/);
	env.BREAK_RUN = '1';
	refused(gate('run', 'browser'), /nothing is recorded/);
	delete env.BREAK_RUN;
	writeFileSync(join(work, 'app/a.txt'), 'uncommitted');
	refused(gate('run', 'units'), /differ from the commit/);
});

test('a look needs a screenshot newer than the code', () => {
	const picture = join(env.HOME, 'old.png');
	refused(gate('look', '--opened', 'a', '--saw', 'b', '--picture', picture), /Not a screenshot/);
	writeFileSync(picture, 'png');
	utimesSync(picture, 1, 1);
	refused(gate('look', '--opened', 'a', '--saw', 'b', '--picture', picture), /older than the code/);
});

test('a documents-only push and a lane push are not held up', () => {
	allowed(push('Shane:cloud-lane-1'));
	verify();
	allowed(push('Shane'));
	commit('docs/note.md', 'a note');
	allowed(push('Shane'));
});

test('a merge made again elsewhere keeps its record, because the files are the same', () => {
	allowed(verify());
	git('commit', '-q', '--amend', '-m', 'the same files under another name');
	allowed(push('Shane'));
});

test('deleting Shane is refused', () => {
	refused(push(':Shane'), /would delete/);
});

const RULINGS = '## 1. Not done\n| # | Ruling |\n|---|---|\n| 1 | A4 paper |\n- Owed\n## 2. Built on a branch, not shipped\n| Work | Branch |\n|---|---|\n| Tap | x |\n## 3. Done, seen\n- fine\n## 5. Parked by Dann until later\n- fine\n';
const LEDGER = 'ledger_id\ttitle\tr3_status\tr4_verdict\nA\ta\topen\tOPEN\nB\tb\topen\tFIXED\nC\tc\topen\tLEFT ON PURPOSE\n';

test('a release tag is refused while anything is unfinished, and passes when nothing is', () => {
	const file = (name, text) => {
		writeFileSync(join(env.HOME, name), text);
		return join(env.HOME, name);
	};
	git('tag', '2027a');
	refused(push('2027a'), /release check has not passed/);
	const ledger = file('l.tsv', LEDGER);
	refused(gate('release', '--rulings', file('r.md', RULINGS), '--ledger', ledger), /A4 paper[\s\S]*NOT READY TO RELEASE: 3 rulings and requests, and 2 audit findings/);
	refused(push('2027a'), /release check has not passed/);
	allowed(gate('release', '--rulings', file('done.md', '## 3. Done, seen\n- fine\n'), '--ledger', ledger, '--agreed', file('agreed.tsv', 'A\t2026-12-24\tleave it\nC\t2026-12-24\tyes\n')));
	allowed(push('2027a'));
});

test('an agreement without a date or his words does not count', () => {
	assert.deepEqual([...agreedIds('A\t2026-12-24\t \nB\t\tyes\nC\t2026-12-24\tyes')], ['C']);
});

test('a file that cannot be read as rulings or a ledger is refused, never taken as empty', () => {
	assert.throws(() => openRulings(''), /no sections/);
	assert.throws(() => openFindings('x\ty\n'), /lacks/);
});

test('nested Playwright suites are all read', () => {
	const report = { suites: [{ file: 'f.ts', specs: [], suites: [{ title: 'group', specs: [{ title: 't', ok: false }] }] }] };
	assert.deepEqual(readPlaywright(report), [{ id: 'f.ts › group › t', ok: false, skipped: false }]);
});

test('install leaves another hook alone', () => {
	const hook = join(work, '.git/hooks/pre-push');
	writeFileSync(hook, '#!/bin/sh\n');
	refused(gate('install'), /Another pre-push hook/);
	assert.equal(readFileSync(hook, 'utf8'), '#!/bin/sh\n');
});

test('a run is refused while another server answers on the app port', async () => {
	for (const host of ['127.0.0.1', '::1']) {
		const server = createServer();
		const error = await new Promise((done) => server.once('error', done).listen(5173, host, () => done(null)));
		if (error?.code === 'EAFNOSUPPORT' || error?.code === 'EADDRNOTAVAIL') continue; // This computer has no IPv6.
		assert.equal(error, null);
		try {
			refused(gate('run', 'browser'), /Something already answers on localhost:5173/);
			refused(gate('run', 'phone'), /Something already answers/);
			refused(gate('run', 'data'), /Something already answers/);
			assert.equal(existsSync(join(env.HOME, 'pnpm.log')), false, 'the port is checked before anything is built or run');
			assert.equal(existsSync(join(env.HOME, '.ilya-alpha-gate')), false, 'a refused run leaves no record folder');
		} finally {
			await new Promise((closed) => server.close(closed));
		}
	}
	gate('run', 'browser');
	assert.match(gate('status').text, /browser: 2 tests, 0 failing/);
});

test('the browser suite builds this code first, and a failed build is refused', () => {
	env.FAIL_UNIT = 'build';
	refused(gate('run', 'browser'), /production build failed/);
	delete env.FAIL_UNIT;
	env.BREAK_RUN = '1';
	refused(gate('run', 'browser'), /left no report/);
	assert.equal(existsSync(join(env.HOME, '.ilya-alpha-gate')), false, 'a run that records nothing leaves no folder');
});

test('a skipped test is named, and skipping does not clear a failure', () => {
	env.FAIL_TESTS = 'two';
	gate('run', 'browser');
	delete env.FAIL_TESTS;
	env.SKIP_TESTS = 'two';
	assert.match(gate('run', 'browser', 'a.test.ts').text, /still failing: a\.test\.ts › two/);
	assert.match(gate('run', 'browser').text, /skipped: a\.test\.ts › two/);
});

test('a record outside the default store says so, and a push does not read it', () => {
	env.ALPHA_GATE_STORE = join(env.HOME, 'elsewhere');
	verify();
	refused(gate('status'), /This record is in .*elsewhere\. A push reads only .*\.ilya-alpha-gate/);
	refused(push('Shane'), /have not been run/);
});

/** A verified commit, then the given change on top of it. */
const dataChange = (files) => {
	allowed(verify());
	for (const [file, text] of Object.entries(files)) commit(file, text);
	return gate('run', 'data');
};
const lookAgain = () => {
	const picture = join(env.HOME, 'again.png');
	writeFileSync(picture, 'png');
	return gate('look', '--opened', 'the word', '--saw', 'the new meaning', '--picture', picture);
};

test('a data edit with its unit test passes on the short check, which still needs a look', () => {
	allowed(dataChange({ [SUPPLEMENT]: '{"вода": "the water"}', [DATA_TEST]: 'x' }));
	refused(push('Shane'), /Nobody has recorded looking/);
	allowed(lookAgain());
	const run = push('Shane');
	allowed(run);
	assert.match(run.text, /Data check: .*singer-supplement\.json[\s\S]*tested on [0-9a-f]{8}, not again/);
	const log = readFileSync(join(env.HOME, 'pnpm.log'), 'utf8');
	assert.match(log, /dict:compact:check/);
	assert.match(log, /e2e\/core-loop\.test\.ts/);
});

test('the short check fails when a gate, the dictionary, or a browser test fails', () => {
	allowed(verify());
	commit(SUPPLEMENT, '{}');
	for (const [name, value, why] of [['FAIL_UNIT', 'test:blurb', /"blurb" failed/], ['FAIL_UNIT', 'dict:compact:check', /compact dictionary does not match/], ['FAIL_TESTS', 'two', /data: still failing/]]) {
		env[name] = value;
		refused(gate('run', 'data'), why);
		lookAgain();
		refused(push('Shane'), why);
		delete env[name];
	}
});

test('code cannot use the short check, whatever it is called', () => {
	const data = { [SUPPLEMENT]: '{"вода": "the water"}' };
	allowed(verify());
	const verified = git('rev-parse', 'HEAD');
	const tries = {
		'app/a.txt': 'code',
		'data/script.js': 'code',
		'data/homographs.json': '{}',
		'data/nested/singer-supplement.json': '{}',
		'apps/web/src/lib/words.ts': 'code',
		'apps/web/src/lib/words.test.ts.svelte': 'code',
		'apps/web/e2e/words.test.ts': 'a browser test',
		'apps/web/playwright.config.ts': 'code',
		'scripts/alpha-gate/alpha-gate.mjs': 'code',
		'package.json': '{}',
	};
	for (const [file, text] of Object.entries(tries)) {
		git('reset', '-q', '--hard', verified);
		commit(SUPPLEMENT, data[SUPPLEMENT]);
		commit(file, text);
		const run = gate('run', 'data');
		refused(run, /more than a data change/);
		assert.ok(run.text.includes(`${file} is not on the data list`), run.text);
		lookAgain();
		refused(push('Shane'), /browser suite has not been run/);
	}
});

test('a data file that is removed, made a link, broken, or holding markup needs the full run', () => {
	allowed(verify());
	const verified = git('rev-parse', 'HEAD');
	const attempt = (change, why) => {
		git('reset', '-q', '--hard', verified);
		change();
		git('add', '-A');
		git('commit', '-qm', 'try');
		refused(gate('run', 'data'), why);
	};
	const path = join(work, SUPPLEMENT);
	attempt(() => rmSync(path), /added, removed, or changed in kind/);
	attempt(() => (rmSync(path), symlinkSync('../app/a.txt', path)), /added, removed, or changed in kind/);
	attempt(() => writeFileSync(path, '{'), /not valid JSON/);
	attempt(() => writeFileSync(path, '{"вода": "\\u003cimg onerror=x>"}'), /could run as markup/);
	attempt(() => writeFileSync(join(work, 'apps.txt'), 'x'), /No data file changed/);
});

test('data checks do not build on each other, so code between two of them is found', () => {
	dataChange({ [SUPPLEMENT]: '{"вода": "one"}' });
	allowed(lookAgain());
	commit('app/a.txt', 'code');
	commit(SUPPLEMENT, '{"вода": "two"}');
	refused(gate('run', 'data'), /app\/a\.txt is not on the data list/);
});

test('the short check needs a full record somewhere before it', () => {
	commit(SUPPLEMENT, '{"вода": "one"}');
	refused(gate('run', 'data'), /No earlier commit in this branch has a full record/);
});

test('markup is found in keys, lists, and nested values', () => {
	assert.equal(holdsMarkup({ a: [{ b: '<i>' }] }), true);
	assert.equal(holdsMarkup({ '<b>': 1 }), true);
	assert.equal(holdsMarkup({ a: [1, null, 'plain'] }), false);
});
