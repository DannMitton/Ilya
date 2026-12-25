import { describe, expect, it } from 'vitest';
import { MAX_SIDE, canTakePicture, pictureFileName, pictureSize, wasCancelled } from './report-picture';

const getDisplayMedia = () => {};
const chromium = [{ brand: 'Google Chrome' }, { brand: 'Chromium' }];

describe('the report’s screenshot (lib/report-picture.ts)', () => {
	it('is offered in Chrome and Edge on a computer, and nowhere else', () => {
		expect(canTakePicture({ userAgentData: { mobile: false, brands: chromium }, mediaDevices: { getDisplayMedia } })).toBe(true);
		expect(canTakePicture({ userAgentData: { mobile: false, brands: [{ brand: 'Microsoft Edge' }, { brand: 'Chromium' }] }, mediaDevices: { getDisplayMedia } })).toBe(true);
		// Safari and Firefox: they can share a screen, never this tab alone.
		expect(canTakePicture({ mediaDevices: { getDisplayMedia } })).toBe(false);
		// Chrome on a phone, and a page without a secure address.
		expect(canTakePicture({ userAgentData: { mobile: true, brands: chromium }, mediaDevices: { getDisplayMedia } })).toBe(false);
		expect(canTakePicture({ userAgentData: { mobile: false, brands: chromium }, mediaDevices: {} })).toBe(false);
		expect(canTakePicture({ userAgentData: { mobile: false, brands: chromium } })).toBe(false);
	});

	it('keeps a frame’s own size until its longer side passes the limit', () => {
		expect(pictureSize(1440, 900)).toEqual({ width: 1440, height: 900 });
		expect(pictureSize(5120, 2880)).toEqual({ width: MAX_SIDE, height: 1440 });
		expect(pictureSize(1000, 5120)).toEqual({ width: 500, height: MAX_SIDE });
	});

	it('names the file by date and time, in plain ASCII', () => {
		expect(pictureFileName(new Date(2027, 1, 3, 14, 5))).toBe('ilya-report-2027-02-03-1405.png');
	});

	it('tells the singer’s Cancel from a block by the computer and from any other failure', () => {
		const error = (name: string, message: string) => Object.assign(new Error(message), { name });
		expect(wasCancelled(error('NotAllowedError', 'Permission denied'))).toBe(true);
		expect(wasCancelled(error('NotAllowedError', 'Permission denied by system'))).toBe(false);
		expect(wasCancelled(error('NotSupportedError', 'Not supported'))).toBe(false);
	});
});
