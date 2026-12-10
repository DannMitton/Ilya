# The upgrade test

Does a singer's work on production (`main`) survive the move to the new Ilya (`Shane`), and the move back if production is rolled back? This folder answers that twice: once by machine (`run.mjs`), and once by hand on an iPhone (below).

## What is stored, and what changed (read on `main` 2b980e7b and `Shane` f1d6b3ac)

| Where | Key or store | `main` | `Shane` | Change |
|---|---|---|---|---|
| IndexedDB | `ilya-library` v1: `songs`, `sources`, `meta` | `SongRecord` schema 1 | schema 1, same stores and indices | Additive only: `seatedText`, `transposition`, `octaveReading`, `clefChipShown`, `tempo`, `publishedPoem`, `publishedGlosses`, `poemSource`, `barAnswers`, `wordMarks`; a gloss row may carry a 4th element, `'en'` or `'fr'`; a source may carry `reading` (homr's kept reading) |
| IndexedDB | `ilya-data` v1 | dictionary cache | same | Re-downloadable; refills when the dictionary hash changes |
| localStorage | `shane.profiles.v2` | voices: id, name, dates, formants, voiceType, characteristics, readiness | same key, same version 2 | Additive only: `calibratedAt`, `voiceTypeSpecific`, `voiceTypeOther`, `intake`, `takes` |
| localStorage | `ilya:language`, `ilya:notationPrefs`, `ilya:showStressDiacritics`, `ilya:openSyllabification`, `ilya:activeTab`, `ilya:activeSongId`, `ilya:installDeclinedAt`, `ilya:evictionNoticeShown` | | same | None |
| localStorage | `ilya:openStations` | `{"v":3,...}` | `{"v":4,...}` | Migrated forward by the new build |
| localStorage | new on `Shane` | | `ilya:welcomeSeen`, `ilya:rangeOfferDeclined`, `ilya.glossary.v1` (and `ilya-dict-manifest` inside `ilya-data`) | New keys; absent reads as a first visit |
| Binder (`.ilya`) | manifest schema | 1 | 1 (adds an optional `build`) | Additive |
| Cache Storage | `ilya-<build>-static` | stale-while-revalidate for everything | network-first for the page, then the same | Each build deletes the other's cache on activation |

## Running it

From this folder, with both builds made (`pnpm --filter @ilya/web build` in a worktree of each branch; the model fetch may be skipped, because the test never reads a scan):

```
PW_CHROMIUM_PATH=/opt/pw-browsers/chromium node run.mjs --main /abs/main/apps/web/build --new /abs/shane/apps/web/build --out ./out
```

About 6 minutes. It writes `out/report.md`, `out/report.json`, a storage snapshot per phase, screenshots, and the exported binder. It exits 1 when any check fails.

`serve.mjs` stands in for the production URL: it serves one build at a time and switches on `POST /__switch?to=main|new`, so after a "deploy" the old build's files are gone, as on Vercel. The browser is real Chromium with one persistent profile, at `http://ilya.localhost:4173`: a secure context, so the service worker registers, but not `localhost`, where the app unregisters every worker.

## The phases

1. **Production.** The singer types a song (title, opus), makes a second song from a MusicXML score, and has a voice profile and settings (French, notation choices). A hand correction and a gloss are written onto the score song in production's own shapes, because a script cannot drive the Loupe. Production reloads to prove it accepts all of it, then exports the score song's binder.
2. **First open after the deploy**, with the tab still open.
3. **Next open, every tab closed.** Every song, field, voice, and setting is compared with production's; each song is opened by its row in REPERTOIRE.
4. **New work on the new Ilya**: fields only it knows are written.
5. **Rollback** to the production build: opened only, then edited.
6. **Re-upgrade**: what came back.
7. **Import**: production's binder into a fresh new-Ilya browser.

## The manual check on an iPhone

The machine test uses Chromium. Safari on iOS keeps a home-screen app's storage and service worker its own way, so this check is the one that counts for iPhone singers. It needs one URL that first serves production and then the new build: a rehearsal alias (for example `ilya-upgrade-rehearsal.vercel.app`), pointed first at a deployment of `main` and then at a deployment of `Shane`. Never production itself.

Do each step on the iPhone, in this order.

1. Open the rehearsal alias in Safari. Share, then Add to Home Screen. Open Ilya from the home screen.
2. Make one typed song with a title, and one song from a score (a MusicXML file from Files). Set Français. If you have a voice profile, record two vowels.
3. Export one song (PIECE, Export this song) and keep the file in Files.
4. Swipe Ilya away in the app switcher. Wait for the alias to point at the new build.
5. Open Ilya from the home screen. Expect production, unchanged: the new worker is only installing. Leave it open for at least 15 seconds.
6. Swipe Ilya away again, and open it again. Expect the new Ilya, in French, with the welcome sheet once.
7. Check, in this order: REPERTOIRE lists both songs by name; each opens on its own words and title; the score song shows its score; VOICE shows the voice by name with its readings.
8. In a private Safari tab on the alias, import the file from step 3. Expect the song, its words, and its score.
9. Repeat steps 5 to 7 in Safari itself (not the home-screen app), which keeps separate storage.

Take a screenshot at steps 5, 6, 7, and 8.

## Known limits

- A correction's landing is checked in storage, and on screen only if the drawer's notice is found. A positive control (a correction on bar 999) is seeded so that the notice, where shown, must count exactly one.
- No scan (PDF or photograph) is read: the test container cannot fetch homr's models. See the findings report for what that means for scanned songs.
- A schema 2 binder (lane 131, Export everything) is not covered until that lane reaches `Shane`.

## The update notice

`toast-check.cjs` keeps a production page open across a deploy for up to 150 seconds. Run 2026-12-10: the notice appeared after 55 seconds, and its Refresh loaded the new Ilya at once.
