/**
 * THE REPORT'S SCREENSHOT, the browser half (lane 212, 2026-12-25). Dann, 2026-12-18: "the screenshot
 * should be part of invoking the report". Chrome and Edge on a computer can take a true picture of their own tab
 * (`getDisplayMedia` with `preferCurrentTab`), behind one Allow. No other browser offers the tab alone, so there the
 * Report panel keeps its line about taking a screenshot by hand.
 *
 * NOTHING HERE SENDS ANYTHING. The picture is one PNG in memory. It leaves the page only when the singer saves it, or
 * chooses Open in email, which puts it on their own clipboard for them to paste. It is never stored.
 *
 * The browser asks EVERY time and its answer cannot be kept. Its question covers the top half of the page, so a line
 * of explanation shown at the same moment cannot be read (seen in Chrome 159, 2026-12-25). So the panel explains
 * first, beside a button. Once the singer has allowed one, Report asks at once from then on (`PICTURE_ALLOWED_KEY`);
 * a Cancel brings the explanation back.
 */

/** Set once the singer has allowed a screenshot on this browser; removed when they cancel one. */
export const PICTURE_ALLOWED_KEY = 'ilya:reportScreenshotAllowed';

/** The longest side of the picture, in pixels: readable at full size, and light enough to email from a 5K screen. */
export const MAX_SIDE = 2560;

/** How long to wait for a frame drawn after the panel is hidden, before taking the newest one there is. */
const FRESH_FRAME_MS = 1000;

/** What `canTakePicture` reads, so a test can hand it any browser. */
export interface PictureBrowser {
	userAgentData?: { mobile?: boolean; brands?: { brand: string }[] };
	mediaDevices?: { getDisplayMedia?: unknown };
}

/** Whether this browser can take a picture of this tab alone: Chrome, Edge, and their relatives, on a computer. */
export function canTakePicture(nav: PictureBrowser): boolean {
	const ua = nav.userAgentData;
	return !!ua && !ua.mobile && !!ua.brands?.some((b) => b.brand === 'Chromium') && typeof nav.mediaDevices?.getDisplayMedia === 'function';
}

/** The size to draw a frame at: its own, or scaled so the longer side is `max`. */
export function pictureSize(width: number, height: number, max: number = MAX_SIDE): { width: number; height: number } {
	const scale = Math.min(1, max / Math.max(width, height));
	return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** The saved file's name, plain ASCII so every mail service accepts it: `ilya-report-2027-02-03-1405.png`. */
export function pictureFileName(now: Date): string {
	const two = (n: number) => String(n).padStart(2, '0');
	return `ilya-report-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}.png`;
}

/**
 * Whether a refusal was the singer's own Cancel. A block by the computer's settings carries the same error name with
 * "system" in its message, and there a second try cannot succeed until the setting changes.
 */
export function wasCancelled(error: unknown): boolean {
	return error instanceof Error && error.name === 'NotAllowedError' && !/system/i.test(error.message);
}

const nextPaint = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

/** Resolves on the first frame captured at or after `since`, or when `FRESH_FRAME_MS` has passed. */
function freshFrame(video: HTMLVideoElement, since: number): Promise<void> {
	return new Promise((done) => {
		const timer = setTimeout(done, FRESH_FRAME_MS);
		const look: VideoFrameRequestCallback = (_now, frame) => {
			if (frame.captureTime !== undefined && frame.captureTime >= since) {
				clearTimeout(timer);
				done();
			} else video.requestVideoFrameCallback(look);
		};
		video.requestVideoFrameCallback(look);
	});
}

/**
 * Asks the browser, then takes ONE frame of this tab and stops sharing at once. `hide` clears the Report panel off
 * the page and `show` brings it back, whatever happens. Must be called within a few seconds of a click.
 */
export async function takePicture(hide: () => void, show: () => void): Promise<Blob> {
	const stream = await navigator.mediaDevices.getDisplayMedia({
		video: { displaySurface: 'browser', cursor: 'never' },
		audio: false,
		preferCurrentTab: true,
	} as DisplayMediaStreamOptions);
	const video = document.createElement('video');
	try {
		// Should a browser ever offer more than this tab, a whole screen or window is never kept.
		if (stream.getVideoTracks()[0]?.getSettings().displaySurface !== 'browser') throw new Error('not a tab');
		hide();
		await nextPaint();
		const hidden = performance.now();
		video.muted = true;
		video.srcObject = stream;
		await video.play();
		await freshFrame(video, hidden);
		const size = pictureSize(video.videoWidth, video.videoHeight);
		const canvas = document.createElement('canvas');
		canvas.width = size.width;
		canvas.height = size.height;
		const pen = canvas.getContext('2d');
		if (!pen) throw new Error('no canvas');
		pen.imageSmoothingQuality = 'high';
		pen.drawImage(video, 0, 0, size.width, size.height);
		return await new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/png'));
	} finally {
		for (const track of stream.getTracks()) track.stop();
		video.srcObject = null;
		show();
	}
}

/** Puts the picture on the singer's clipboard. False when the browser refuses. */
export async function copyPicture(picture: Blob): Promise<boolean> {
	try {
		await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture })]);
		return true;
	} catch {
		return false;
	}
}
