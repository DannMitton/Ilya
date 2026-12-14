/**
 * shipped-packages.mjs: list the npm packages whose code is in a production build of the web app
 * (C6, the release licence sweep, 2026-12-14). Compare its output with SHIPPED in
 * apps/web/scripts/third-party-licences.mjs after a dependency change.
 *
 * Run from apps/web, after the copy-* scripts that `build` runs:
 *   npx vite build --sourcemap && node ../../tools/licence-sweep/shipped-packages.mjs build
 * Then rebuild without --sourcemap before serving: the maps are not meant to ship.
 *
 * It reads every .map file under the folder given and prints each package named in a
 * `sources` path, and each workspace package (packages/<name>/src). Files that Ilya serves
 * unchanged from static/ (WebAssembly, models, fonts) have no map; NOTICES.md lists them.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'build';
const maps = [];
const walk = (dir) => {
	for (const f of readdirSync(dir)) {
		const p = join(dir, f);
		if (statSync(p).isDirectory()) walk(p);
		else if (p.endsWith('.map')) maps.push(p);
	}
};
walk(root);
const npm = new Set();
const workspace = new Set();
for (const m of maps) {
	for (const s of JSON.parse(readFileSync(m, 'utf8')).sources ?? []) {
		const hit = s.match(/node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?((?:@[^/]+\/)?[^/]+)\//);
		if (hit) npm.add(hit[1]);
		const ws = s.match(/packages\/([a-z-]+)\/src\//);
		if (ws) workspace.add(ws[1]);
	}
}
console.log(`${maps.length} source maps`);
console.log('npm:', [...npm].sort().join(', '));
console.log('workspace:', [...workspace].sort().join(', '));
