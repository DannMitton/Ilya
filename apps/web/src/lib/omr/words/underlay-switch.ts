/**
 * The stamp a scan's reading is kept with, and the desk's two measure switches for the underlay reader (row 181): `?looks=off` and
 * `?extender=`. Neither is a singer's: the words under the voice staff are always read (Dann 2026-11-09 11:56). Each marks the
 * stamp of what was read under it, so that such a reading is never kept as a singer's.
 */
import { READER_STAMP } from '../stamp';

const here = (): string => (typeof location === 'undefined' ? '' : location.search);

/** The stamp a reading is kept with, and compared with: the reader that is installed, with the underlay reader, and any measure switch in the address (N.204 k-D9: a reading made under one was kept as a singer's). */
export function scanStamp(search: string = here()): string {
	const arm = extenderArm(search);
	return READER_STAMP + (arm === 'off' ? '' : `+extender-${arm}`) + (looksOn(search) ? '' : '+looks-off');
}

/** The query that turns the second look off (row 181): `?looks=off`. */
export const LOOKS_QUERY = 'looks';

/**
 * Whether the second look (`underlay-looks.ts`) is made: on, unless the address carries `?looks=off`. A measure switch like
 * `?extender=b`, not a singer's: the desk turns it off to count what the second look adds. It marks
 * the stamp, so each arm reads the scan for itself.
 */
export function looksOn(search: string = here()): boolean {
	return new URLSearchParams(search).get(LOOKS_QUERY) !== 'off';
}

/** The query that chooses the extender arm (row 181): `?extender=a`, `?extender=b`, or none (off). */
export const EXTENDER_QUERY = 'extender';

/**
 * The setting of the extender rule (`underlay-extender.ts`) for a measurement: `?extender=a` or `?extender=b`; anything else,
 * including no query, is `off` (row 181: no note is marked at all; a long dash joins the page's words only where the print and the dictionary both witness it, `underlay-dash-join.ts`).
 * Not a singer's switch: the desk measures the three on row 114 and one becomes the only one.
 */
export function extenderArm(search: string = here()): 'off' | 'a' | 'b' {
	const v = new URLSearchParams(search).get(EXTENDER_QUERY);
	return v === 'a' || v === 'b' ? v : 'off';
}
