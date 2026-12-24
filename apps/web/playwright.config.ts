import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

/**
 * EVERY TEST STARTS AS A RETURNING BROWSER (welcome sheet, lane `cloud-lane-57`, brief r2 item 2). A fresh Playwright browser has empty storage, and the
 * welcome sheet stands in front of the whole app on a browser's first visit, so without this every test would meet it. One shared setup for both projects:
 * the flag `ilya:welcomeSeen`, set for the config's own origin before the app loads. No test file is edited. Only the sheet's own tests clear it
 * (`test.use({ storageState: { cookies: [], origins: [] } })`, `e2e/welcome-sheet.test.ts`, `e2e-phone/welcome-sheet.test.ts`).
 */
const RETURNING_BROWSER = fileURLToPath(new URL('./e2e/returning-browser.storage.json', import.meta.url));

export default defineConfig({
	testDir: './e2e',
	fullyParallel: false,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: 1,
	reporter: 'list',
	timeout: 60_000,
	use: {
		baseURL: 'http://localhost:5173',
		trace: 'on-first-retry',
		storageState: RETURNING_BROWSER,
	},
	projects: [
		{
			name: 'chromium',
			/* THE DESK, NOT THE SHEET. `Desktop Chrome` is 1280 wide, and the
			   desk layout starts at `DESK_LAYOUT_MIN_WIDTH` (1024, `layout.ts`)
			   and both are full size at 1400 (drawer 520 + sheet 816 + 32 padding each side). Below 1024 the drawer
			   is a closed bottom sheet and the poem field is off screen, so the
			   core loop could not type. The phone project covers the narrow
			   layout. */
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1440, height: 900 },
				...(process.env.PW_CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH } } : {}),
			},
		},
		/* N.153 STAGE 5. Clause 13's floor is defined at phone width, so the
		   loupe scan runs here and only here: its own `testDir`, which the
		   `chromium` project above never reads. 390 x 844 at 3x is the width
		   stage 3b measured at; `hasTouch` and `isMobile` make
		   `(pointer: coarse)` match, which the page's tap band reads. */
		{
			name: 'phone',
			testDir: './e2e-phone',
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 390, height: 844 },
				deviceScaleFactor: 3,
				hasTouch: true,
				isMobile: true,
				...(process.env.PW_CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH } } : {}),
			},
		},
	],
	webServer: {
		command: 'pnpm dev',
		url: 'http://localhost:5173',
		reuseExistingServer: !process.env.CI,
		timeout: 30_000,
	},
});
