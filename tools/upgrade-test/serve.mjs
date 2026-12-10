/**
 * A stand-in for the Vercel production URL, for the upgrade test.
 *
 * Serves ONE build directory at a time, as one production deployment does, and
 * switches to another on `POST /__switch?to=<name>`: the moment of a deploy.
 * After a switch the old build's files are gone, exactly as on Vercel, where
 * the production URL serves only the newest deployment's files.
 *
 * Headers follow vercel.json and Vercel's defaults for static output:
 * `/_app/immutable/*` is cached for a year; everything else must revalidate.
 *
 * Usage: node serve.mjs --port 4173 --build main=/abs/build --build shane=/abs/build --start main
 */
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const args = process.argv.slice(2);
const builds = {};
let port = 4173;
let current = null;
for (let i = 0; i < args.length; i++) {
	if (args[i] === '--port') port = Number(args[++i]);
	else if (args[i] === '--build') {
		const [name, dir] = args[++i].split('=');
		builds[name] = dir;
	} else if (args[i] === '--start') current = args[++i];
}
if (!current || !builds[current]) {
	console.error('serve.mjs: --start must name one of the --build entries');
	process.exit(2);
}

const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.webmanifest': 'application/manifest+json',
	'.wasm': 'application/wasm',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.woff2': 'font/woff2',
	'.woff': 'font/woff',
	'.ttf': 'font/ttf',
	'.txt': 'text/plain; charset=utf-8',
	'.onnx': 'application/octet-stream',
	'.gz': 'application/gzip',
};

function fileFor(root, pathname) {
	const clean = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
	const candidates = [join(root, clean)];
	if (clean.endsWith('/')) candidates.push(join(root, clean, 'index.html'));
	else candidates.push(join(root, clean + '.html'), join(root, clean, 'index.html'));
	for (const c of candidates) {
		try {
			const s = statSync(c);
			if (s.isFile()) return { path: c, size: s.size };
		} catch {}
	}
	return null;
}

createServer((req, res) => {
	const url = new URL(req.url, 'http://x');
	if (url.pathname === '/__switch' && req.method === 'POST') {
		const to = url.searchParams.get('to');
		if (!builds[to]) {
			res.writeHead(400).end('unknown build');
			return;
		}
		current = to;
		console.log(`[serve] now serving ${to}`);
		res.writeHead(200).end(to);
		return;
	}
	if (url.pathname === '/__current') {
		res.writeHead(200).end(current);
		return;
	}
	const found = fileFor(builds[current], url.pathname);
	if (!found) {
		res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
		return;
	}
	const headers = {
		'content-type': TYPES[extname(found.path)] ?? 'application/octet-stream',
		'content-length': found.size,
		'cache-control': url.pathname.startsWith('/_app/immutable/')
			? 'public, max-age=31536000, immutable'
			: 'public, max-age=0, must-revalidate',
	};
	if (req.method === 'HEAD') {
		res.writeHead(200, headers).end();
		return;
	}
	res.writeHead(200, headers);
	createReadStream(found.path).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`[serve] ${current} on 127.0.0.1:${port}`));
