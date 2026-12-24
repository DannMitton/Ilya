/**
 * N.204, entry 27: a colour that `app.css` names is written once, there. A `var(--name, #hex)` beside a live name is a second copy nobody sees
 * go stale: ten of them had. The files named here still hold some, because other work was open in them when this was written; the list
 * only shrinks.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('..', import.meta.url));
const css = readFileSync(join(SRC, 'app.css'), 'utf8');
const root = css.slice(css.indexOf(':root'), css.indexOf('\n}', css.indexOf(':root')));
const names = new Set([...root.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));

const OWED = [
	'lib/components/DeskHead.svelte',
	'lib/components/Drawer/Drawer.svelte',
	'lib/components/Drawer/InspectorPanel.svelte',
	'lib/components/Drawer/SongList.svelte',
	'lib/components/InstallPrompt.svelte',
	'lib/components/OctaveLine.svelte',
	'lib/components/Paper/ReadingPaper.svelte',
	'lib/components/Reading/GuideContent.svelte',
	'lib/components/WordlessHint.svelte',
	'lib/insights/SingerBlock.svelte',
	'lib/score/ClefControls.svelte',
	'lib/score/CorrectionSurface.svelte',
	'lib/score/KeySignatureCard.svelte',
	'lib/score/TimeSignatureControls.svelte',
	'lib/tempo/TempoControl.svelte',
	'lib/voice/VowelCapture.svelte',
	'lib/voice/chart/VowelSpaceSheet.svelte',
	'routes/+page.svelte',
];

const files = (readdirSync(SRC, { recursive: true }) as string[]).filter((f) => /\.(svelte|css)$/.test(f));

describe('colour names', () => {
	it('carry no second value beside a name app.css defines', () => {
		expect(names.size).toBeGreaterThan(20);
		const copies = files.filter((f) => [...readFileSync(join(SRC, f), 'utf8').matchAll(/var\((--[\w-]+),\s*#[0-9a-fA-F]{3,8}\)/g)].some((m) => names.has(m[1])));
		expect(copies.map((f) => f.split('\\').join('/')).filter((f) => !OWED.includes(f))).toEqual([]);
	});
});
