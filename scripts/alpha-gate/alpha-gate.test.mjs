/**
 * Breaks each rule on purpose, against a throwaway repository with a real
 * remote and a real `git push`. Run: node --test scripts/alpha-gate/alpha-gate.test.mjs
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { agreedIds, openFindings, openRulings, readPlaywright } from './alpha-gate.mjs';

const GATE = fileURLToPath(new URL('./alpha-gate.mjs', import.meta.url));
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
if (!args.includes('playwright')) process.exit(args.includes(process.env.FAIL_UNIT) ? 1 : 0);
if (process.env.BREAK_RUN) process.exit(1);
const failing = (process.env.FAIL_TESTS ?? '').split(',');
const specs = ['one', 'two'].map((title) => ({ title, ok: !failing.includes(title) }));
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
	env = { PATH: `${bin}:${process.env.PATH}`, HOME: root, ALPHA_GATE_STORE: join(root, 'store'), GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com' };
	spawnSync('git', ['init', '-q', '--bare', join(root, 'remote.git')]);
	git('init', '-q', '-b', 'Shane');
	git('remote', 'add', 'origin', join(root, 'remote.git'));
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
	assert.deepEqual(readPlaywright(report), [{ id: 'f.ts › group › t', ok: false }]);
});

test('install leaves another hook alone', () => {
	const hook = join(work, '.git/hooks/pre-push');
	writeFileSync(hook, '#!/bin/sh\n');
	refused(gate('install'), /Another pre-push hook/);
	assert.equal(readFileSync(hook, 'utf8'), '#!/bin/sh\n');
});
