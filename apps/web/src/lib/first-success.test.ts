import { describe, expect, it } from 'vitest';
import { t } from './i18n';
import { readFileSync } from 'node:fs';
import { FIRST_SUCCESS_KEY, pastFirstSuccess, plainLabel, recordFirstSuccess } from './first-success';

describe('the first success (lane 148 fix 3)', () => {
	it('a stored moment or a library with songs counts as past it', () => {
		expect(pastFirstSuccess(null, 0)).toBe(false);
		expect(pastFirstSuccess('2026-12-14T06:00:00.000Z', 0)).toBe(true);
		expect(pastFirstSuccess(null, 2)).toBe(true);
	});
	it('records once, and never throws', () => {
		const m = new Map<string, string>();
		const store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
		recordFirstSuccess(store, new Date('2026-12-14T06:00:00Z'));
		recordFirstSuccess(store, new Date('2026-12-15T06:00:00Z'));
		expect(m.get(FIRST_SUCCESS_KEY)).toBe('2026-12-14T06:00:00.000Z');
		const broken = { getItem: () => { throw new Error('private'); }, setItem: () => { throw new Error('private'); } };
		expect(() => recordFirstSuccess(broken, new Date())).not.toThrow();
	});
	it('the banner’s accessible name carries no markup', () => {
		expect(plainLabel('Add <em>Ilya</em> to your Home Screen')).toBe('Add Ilya to your Home Screen');
	});
	it('the banner waits for the first success and names the phone on a phone only', () => {
		const src = readFileSync(new URL('./components/InstallPrompt.svelte', import.meta.url), 'utf8');
		expect(src).toContain('if (!ready || delay === null) return;');
		expect(src).toContain('delay = 6000;');
		expect(src).toContain('delay = 8000;');
		expect(src).not.toMatch(/setTimeout\(\(\) => \{ visible = true; \}, \d+\)/);
		expect(src).toContain(`{#if phone}<p class="install-body">{T('install.phoneReason')}</p>{/if}`);
		expect(t('install.phoneReason', 'en')).toBe('It helps keep your songs and your voice profile on this phone.');
		expect(t('install.phoneReason', 'fr')).toBe('Vos chants et votre profil vocal resteront plus sûrement sur ce téléphone.');
		expect(src).toContain(`aria-label={plainLabel(T(isIos ? 'install.iosHeading' : 'install.heading'))}`);
	});
});
