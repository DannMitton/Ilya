SEND WITH AMENDMENTS

# Review: brief-code-omr-models-repoint r1

Reviewed by Fable 5.2, 2026-12-03. Brief md5 `817baebf48757436613f7f7ab80aabc5`, confirmed. Tree
`Shane` at `26e1d367752e4f46ce0b723cfcd231099444185b`. `git status` shows changes only under
`docs/memory/` and the untracked brief, so every code line below is the committed line.

**Four blocking amendments, eight non-blocking.** The repoint in step 1 is sound. Step 2 as worded
does not make the build strict, and no done-when would notice.

## Blocking amendments

**B1. The prefix as worded reaches the wrong command.** The brief says to prefix
`OMR_MODELS_STRICT=1 ` "to the `build` script" (brief `:54-55`). The script is an `&&` chain whose
first command is `node scripts/copy-pdfjs-wasm.mjs` and whose fourth is
`node scripts/fetch-omr-models.mjs` (`apps/web/package.json:10`). In a POSIX shell a leading
assignment applies to the one command it precedes. Measured in this run:
`X=1 sh -c 'echo first [$X]' && sh -c 'echo second [$X]'` printed `first sees [1]` and
`second sees []`. A lane that follows the words puts the variable on the pdf.js copy, the fetch
stays lenient (`fetch-omr-models.mjs:50` reads the variable, `:153` is the only exit), and the build
stays green with models missing. **Amend step 2 to name the position: the assignment goes
immediately before `node scripts/fetch-omr-models.mjs` inside the chain at `package.json:10`.**
The decision itself (build strict, dev lenient, default not inverted) stands.

**B2. No done-when exercises the `package.json` change, so B1's failure is silent.** Done-when 3
sets the variable by hand on a direct `node` call (brief `:67`), which tests the script and not the
build script. Done-when 4 runs the build on a tree where the files are present, and a present file
with the right size and hash is skipped before any request (`fetch-omr-models.mjs:129-131`), so the
strict path is never reached. **Add a done-when: a negative control through the package script
itself.** With one model file absent and the release unreachable or one name misspelled in a scratch
tree, `pnpm --filter @ilya/web build` exits non-zero and `vite build` does not start. Report the
exit code and the last line printed.

**B3. `unzipOne` is cited at the wrong lines.** The brief says "`unzipOne` (`:115-120`)" (brief
`:41`). `unzipOne` is defined at `fetch-omr-models.mjs:58-112`. Lines `:115-120` are the body of
`fetchOne`: the URL at `:115`, the request at `:116`, the status check at `:117`, the buffer at
`:118`, the call to `unzipOne` at `:119`, and the hash at `:120`. **Amend to `unzipOne`
(`:58-112`, called at `:119`).**

**B4. `upload.err.parseFailed` is not at `i18n.ts:1187`.** Line 1187 is a comment, "and transcribed
verbatim, straight apostrophe included." The key is at `apps/web/src/lib/i18n.ts:1205`. The
citation is in the out-of-scope section (brief `:76`), so the lane does not act on it, but it is a
citation pointing at other code. **Amend to `:1205`.**

## Non-blocking amendments

**N1.** Brief `:16` says line `:39` "names" the five assets. Line `:39` holds the release URL only.
The names are in `MODELS` at `fetch-omr-models.mjs:43-47`, turned into asset names at `:115`.

**N2.** Brief `:28` cites "counts failures and warns (`:141-148`)". The count is `:141`, the
per-file warning is `:142`, and the summary warning runs `:148-152`. The range stops short of the
text it describes.

**N3.** "Change nothing else in that file" (brief `:50`) leaves one comment false after the
repoint: `fetch-omr-models.mjs:22` reads "Each file is homr's own release asset, a zip holding the
one `.onnx` file." The zips will be the desk's. Permit the lane to correct that one comment line, or
say the staleness is accepted. Two files outside the script say the same thing and the brief is
silent on them: `.gitignore:41` and `NOTICES.md:77-79` ("are homr's own release assets, served
unchanged"). Whether either needs a word is Dann's; this review drafts none.

**N4.** Say where done-whens 2 and 3 run, because deletion is disabled in Dann's connected folders
and all five files are on his disk at the expected byte counts (measured this run under
`apps/web/static/omr/models/`), where the script would skip all five (`:129-131`). No deletion is
needed anywhere: the destination is computed from the script's own location (`:40`,
`new URL('../static/omr/models/', import.meta.url)`), and the script imports only Node built-ins
(`:34-37`). A copy of the script at `<scratch>/scripts/fetch-omr-models.mjs` writes to
`<scratch>/static/omr/models/`, which starts empty. A fresh clone works too, because the folder is
git-ignored (`.gitignore:43`) and is absent from any checkout.

**N5.** Done-when 3 passes for the wrong reason when the machine cannot reach GitHub at all: every
file fails and the exit is non-zero with or without the misspelling. Ask for the evidence that
separates the two: the per-file warning names one file with `HTTP 404` (`:117`, printed at `:142`),
the summary reads "1 of 5" (`:150`), and the same scratch copy without the misspelling exits 0.
On the mechanism the control is sound: the names live only in `MODELS` (`:43-47`), so a misspelled
name changes the destination path (`:128`), misses the skip (`:129`), builds a URL for an asset that
does not exist (`:115`), and throws at `:117` before any unzip or hash. It tests the HTTP branch
only, not the hash branch at `:121`.

**N6.** Done-when 4 (brief `:68`) reads two ways: "with all five models present" as a precondition
or as an outcome. As a precondition it makes no network request (`:129-131`) and proves only that
the chain completes. Say which is meant.

**N7.** CI becomes strict too, and the brief does not say so. `.github/workflows/ci.yml:96` runs
`pnpm --filter @ilya/web build` on every push and pull request (`:3-5`). After this change each run
downloads the five files, about 213 MB, with no cache for them (the only cache is pnpm's, `:30`),
and a release outage turns CI red. That is consistent with the decision. Name it so the lane does
not read a red CI as its own fault, and note that the first CI run on the lane's branch measures
reachability from a GitHub runner.

**N8.** The header says "Two lines of change" (brief `:4`). With N3 taken it is three. Keep the
count true to whatever is ruled.

## 1. Citations

| Brief cites | What is there | Verdict |
|---|---|---|
| `fetch-omr-models.mjs:31-32` | "Set OMR_MODELS_STRICT=1 to make a failure exit 1 (for a release build that must carry the models)." | Correct, and the quoted words match |
| `:39` | `const RELEASE = 'https://github.com/liebharc/homr/releases/download/onnx_checkpoints';` | Correct for step 1, character for character; see N1 for brief `:16` |
| `:50` | `const STRICT = process.env.OMR_MODELS_STRICT === '1';` | Correct |
| `:115-120` as `unzipOne` | Body of `fetchOne` | **Wrong, B3** |
| `:115` as the `.onnx` to `.zip` swap | `file.replace(/\.onnx$/, '.zip')` | Correct |
| `:121` | `if (got !== sha) throw new Error(...)` | Correct |
| `:130-131` | Reads the file, then `have.length === size && sha256(have) === sha` and `continue` | Correct |
| `:141-148` | Count `:141`, warning `:142`, summary `:148-152` | Loose, N2 |
| `:153` | `if (STRICT) process.exit(1);` | Correct |
| `package.json` `build` and `dev` | `dev` at `:9`, `build` at `:10`; both call `node scripts/fetch-omr-models.mjs` fourth in the chain | Correct |
| `i18n.ts:1187` | A comment line; the key is at `:1205` | **Wrong, B4** |
| Gate figures, done-when 5 | `docs/memory/STATE.md:7` records gate 4 `7158 passed \| 1 skipped (7159)`, gate 5 `913 passed \| 5 skipped (918)`, gate 3 `found 0 errors and 12 warnings in 5 files` | Matches the record; not re-run |
| `CONTRACT.md` §1 items 13 and 19 | `docs/memory/CONTRACT.md:109` (the fixed need) and `:115` (Fable review before Code) | Correct |

## 2. Is one URL enough, and narrow enough

**Yes for the script.** `RELEASE` is used once, at `:115`. Nothing else in the file reads the host
or the tag. The redirect a release download answers with is followed (`:116`).

**`unzipOne` accepts the shape the brief describes**, on these lines:

- **Stored entries.** Method 0 is returned as a copy (`:105`). Method 8 is inflated (`:106`). Any
  other method throws (`:107`). `zip -0` gives method 0.
- **Extra fields.** The central extra field is walked by id and length and only id `0x0001` is read
  (`:90-99`). Any other field is skipped. The local header's own name and extra lengths are read
  from the local header (`:103`), so a local extra field of a different length than the central one
  is handled.
- **Zip64.** Read when the offset or count is saturated (`:69-75`) and per entry (`:93-98`). Not
  needed at these sizes, and harmless if present.
- **Entry name prefixes.** The match is on the last path segment (`:101`), so
  `some/dir/<model>.onnx` matches.
- **Directory entries and other entries.** A directory entry's last segment is empty and does not
  match; the loop moves on (`:109`). A second file entry is ignored unless it carries the wanted
  name.
- **Sizes.** Taken from the central directory (`:80-81`), so a data descriptor after the entry
  would not matter.

**What would break it:** an entry name that differs from the `MODELS` name in its last segment
(throws at `:111`), a compression method other than 0 or 8 (`:107`), or bytes that hash differently
(`:121`). Each fails loudly as a per-file warning (`:142`).

**The `MODELS` table agrees with the port's manifest** for all five hash and name pairs:
`third_party/homr-web/src/models/manifest.ts:733`, `:977`, `:986`, `:1066`, `:1079`.

**Other mentions of the old host are outside the build chain** (`package.json:10` calls none of
them): `third_party/homr-web/tools/fetch-models.sh:15`, `third_party/homr-web/tools/download-models.sh:19`,
and a comment at `tools/e16-harness/src/adapters/homr-adapter.ts:10`. Done-when 1's grep is scoped
to the one script, so it passes regardless.

## 3. Does strict mode reach every shipped artifact

**Every path found goes through the one `build` script, once B1 is applied.**

- **Vercel:** `vercel.json:3`, `buildCommand` ends in `pnpm --filter @ilya/web build`. No other
  Vercel file is tracked, and no `.vercel/` folder exists at the root or under `apps/web/`.
- **CI:** `.github/workflows/ci.yml:96`, the same command. It is the only workflow file.
- **Other package scripts:** none calls build. The root `package.json:6-14` has no build script.
  The four packages under `packages/` and `tools/e16-harness` have none. `third_party/homr-web/package.json:35`
  builds the port with `tsc` and ships nothing of the app.
- **Playwright** starts `pnpm dev` (`apps/web/playwright.config.ts:59`), which stays lenient and
  produces no shipped artifact.

**Two things the lane cannot close, both already outside the brief's scope:**

- `main` is deploy-enabled (`vercel.json:46`) and its own `build` script has no model fetch at all
  (`git show main:apps/web/package.json`, line 10). Production is not protected until `main` moves,
  which the brief names as plan item C2.
- A direct `vite build` in `apps/web` would skip the chain. Nothing in the tree calls it.

## 4. Are the done-whens executable

- **Done-when 1:** yes. Today the grep returns line `:39` only.
- **Done-when 2:** yes, in a scratch copy or a fresh clone, see N4. Not on Dann's working tree,
  where all five are present and cannot be deleted. It needs a machine that reaches the release.
- **Done-when 3:** yes, and it reaches the intended failure, see N5 for the evidence to ask for.
- **Done-when 4:** yes, with the ambiguity in N6. Build is not one of the eight gates
  (`docs/memory/ENVIRONMENT.md:6466` lists them), so strict mode does not touch gates.
- **Done-when 5:** the figures match `STATE.md:7`. No test file reads the `build` script string or
  the release URL (grep of `.ts` and `.mjs` outside `docs/` found the script, `homr-reader.ts:32`,
  and nothing else), so the claim that gate 4 does not move is consistent with the tree.

## 5. What the brief leaves out, and where it could half-succeed

- **The position of the prefix** (B1), with no done-when to catch it (B2). This is the one silent
  half-success: step 1 lands, step 2 looks done, and the build is as lenient as before.
- **Where the lane runs**, cloud or Mac, and where the scratch work goes (N4).
- **The stale comment** at `:22` under a "change nothing else" order (N3).
- **CI** (N7).
- **A partial download is not a half-success.** Files are written to `.part` and renamed
  (`:137-139`), a failed file's `.part` is removed (`:144`), and a second run fetches only what is
  missing (`:129-131`).

## What I could not establish

- **The release assets themselves.** Not fetched, by instruction. Method 0, single entry, and names
  are the desk's record (brief `:36-41`), not my reading.
- **Whether a build lane's machine reaches GitHub release assets.** `docs/memory/ENVIRONMENT.md:4825`
  records a 403 for a GitHub archive zip by `curl` in a cloud workspace. Whether the same holds for
  release assets, or for Node's `fetch` at `:116`, is not measured. If it does, done-whens 2, 3, and
  4 cannot be met in a cloud lane.
- **Whether GitHub answers 404 for a misspelled asset on Dann's release.** Inferred from the
  brief's own table of 404s on homr's release (brief `:23-25`). An inference, not a reading.
- **Vercel project settings.** Whether a dashboard build command or environment variable exists,
  and which wins over `vercel.json`, was not read. Whether Vercel reaches the release is the
  brief's own open item.
- **The gates.** Not run. The figures were compared with `STATE.md:7` only.
- **The hashes of the five files on Dann's disk.** Byte counts match `MODELS`; SHA-256 not computed.
- **The manifest inside `homr-web-0.2.0-ilya.7.tgz`** (`package.json:25`). I read
  `third_party/homr-web/src/models/manifest.ts`, not the packed copy.
- **The 2026-11-29 07:31 ruling** cited at brief `:11`. Not looked up.
