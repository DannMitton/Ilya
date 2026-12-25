import { describe, expect, it } from 'vitest';
import { landingFor, requestRefused, type WizardPhase } from './seam';

describe('where a request from the pane lands (N.203 lane 60, Step 1)', () => {
	it('record: Welcome for a voice with no stored reading, the capture screen for one with', () => {
		expect(landingFor('record', false)).toBe('welcome');
		expect(landingFor('record', true)).toBe('capture');
	});
	it('summary lands where it is asked, whatever is stored', () => {
		for (const has of [false, true]) expect(landingFor('summary', has)).toBe('summary');
	});
});

describe('which requests are refused', () => {
	it('a door asked for while the capture screen is showing is refused', () => {
		for (const phase of ['record', 'summary'] as const) expect(requestRefused('capture', { phase, fromRest: false })).toBe(true);
	});
	it('a request from rest lands on the asked screen even when the wizard is stowed on the capture screen', () => {
		expect(requestRefused('capture', { phase: 'record', fromRest: true })).toBe(false);
	});
	it('a `leave` request ("Add your range") is answered from every screen, the capture screen and the test fry included', () => {
		for (const phase of ['capture', 'welcome', 'readiness', 'summary'] as WizardPhase[]) expect(requestRefused(phase, { phase: 'leave', fromRest: false })).toBe(false);
	});
	it('every other phase answers every request', () => {
		for (const phase of ['welcome', 'readiness', 'summary'] as WizardPhase[]) {
			expect(requestRefused(phase, { phase: 'record', fromRest: false })).toBe(false);
			expect(requestRefused(phase, { phase: 'record', fromRest: true })).toBe(false);
		}
	});
});
