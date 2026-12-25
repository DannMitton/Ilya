/**
 * The scan reader's stamp, and the desk's measure-only switches for the underlay reader (N.135 stage 2b; row 181).
 *
 * The singer's switch, `?words=read`, is GONE (integration step 8a, 2026-11-09; Dann 2026-11-09 11:56: scan words ship to
 * colleagues as a preview). The words printed under the voice staff are always read on the scan path (`homr-reader.ts`,
 * `underlay-page.ts`), and `UNDERLAY_READER` is part of `READER_STAMP` (`stamp.ts`), so every scan kept before this change is
 * read again once on its next opening. What stays are the desk's measure switches below (`?looks=off`, `?extender=`), which
 * mark the stamp of what they read and are not a singer's. `scanStamp` is kept as the one name the callers read the stamp by.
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
 * `?extender=b`, not a singer's: the desk turns it off to separate step 1's count from step 2's on row 114. It marks
 * the stamp, so each arm reads the scan for itself.
 */
export function looksOn(search: string = here()): boolean {
	return new URLSearchParams(search).get(LOOKS_QUERY) !== 'off';
}

/** The query that chooses the extender arm (row 181 step 1): `?extender=a`, `?extender=b`, or none (off). */
export const EXTENDER_QUERY = 'extender';

/**
 * The setting of the extender rule (`underlay-extender.ts`) for a measurement: `?extender=a` or `?extender=b`; anything else,
 * including no query, is `off` (row 181 step 8a: no note is marked at all; a long dash joins the page's words only where the
 * print and the dictionary both witness it, `underlay-dash-join.ts`).
 * Not a singer's switch: the desk measures the three on row 114 and one becomes the only one.
 */
export function extenderArm(search: string = here()): 'off' | 'a' | 'b' {
	const v = new URLSearchParams(search).get(EXTENDER_QUERY);
	return v === 'a' || v === 'b' ? v : 'off';
}
