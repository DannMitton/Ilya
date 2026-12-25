/**
 * The built Ilya, served as the host serves it, for the tests that need its service worker. The worker registers only on a production
 * build and never on `localhost` or `127.0.0.1` (app.html).
 *
 * THE ADDRESS. Chromium resolves every name under `.localhost` to the computer itself and treats it as secure, so `ilya.localhost` works
 * on Linux and macOS alike. The address used before, 127.0.0.2, does not exist on a Mac until someone adds it.
 *
 * NO BUILD, OR AN OLD ONE, IS A FAILURE, never a skip: a skipped test hid a fault singers had.
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize } from 'node:path';

const WEB = process.cwd();
const BUILD = join(WEB, 'build');
const HOW = 'Run `pnpm --filter @ilya/web build`, then this test again.';
const TYPES: Record<string, string> = {
	'.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
	'.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.svg': 'image/svg+xml',
	'.txt': 'text/plain', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2'
};

const newest = (path: string): number =>
	statSync(path).isFile()
		? statSync(path).mtimeMs
		: Math.max(0, ...readdirSync(path, { recursive: true, withFileTypes: true })
			.filter((e) => e.isFile() && !/\.test\.ts$/.test(e.name))
			.map((e) => statSync(join(e.parentPath, e.name)).mtimeMs));

/** Throws where there is no build, or where the code has changed since it was made. */
function requireBuild(): void {
	const stamped = join(BUILD, 'sw.js');
	if (!existsSync(stamped)) throw new Error(`There is no build to test. ${HOW}`);
	const packages = join(WEB, '../../packages');
	const code = ['src', 'static/sw.js', 'scripts/stamp-sw.mjs'].map((p) => join(WEB, p));
	for (const name of readdirSync(packages)) if (existsSync(join(packages, name, 'src'))) code.push(join(packages, name, 'src'));
	const changed = code.find((p) => newest(p) > statSync(stamped).mtimeMs);
	if (changed) throw new Error(`The build is older than ${changed}. ${HOW}`);
}

export interface BuiltIlya {
	url: string;
	/** Take the host away: no request, from the page or from the worker, can be answered. */
	stop(): Promise<void>;
}

/** `withhold`: files the host does not answer for, as if the download had been cut short. */
export async function serveBuiltIlya(withhold?: RegExp): Promise<BuiltIlya> {
	requireBuild();
	const server = createServer((req, res) => {
		const path = normalize(decodeURIComponent(new URL(req.url!, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
		if (withhold?.test(path)) return void res.writeHead(503).end();
		let file = join(BUILD, path);
		if (!file.startsWith(BUILD) || !existsSync(file) || !statSync(file).isFile()) {
			if (extname(path)) return void res.writeHead(404).end();
			file = join(BUILD, 'index.html');
		}
		// As vercel.json: only the files named by their content may be used without asking.
		const cache = path.startsWith('/_app/immutable/') ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate';
		res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': cache });
		res.end(readFileSync(file));
	});
	await new Promise<void>((ok, refused) => server.once('error', refused).listen(0, '127.0.0.1', ok));
	return {
		url: `http://ilya.localhost:${(server.address() as AddressInfo).port}/`,
		stop: () => new Promise((ok) => {
			server.close(() => ok());
			server.closeAllConnections();
		})
	};
}
