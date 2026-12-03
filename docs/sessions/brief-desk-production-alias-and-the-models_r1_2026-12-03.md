# The production alias, and the three model files that block it

r1, written by the desk 2026-12-03 03:0x. Plan item C2, with the 2026-11-29 model fault as its
blocker. **Everything below was measured this session; nothing is taken from the record.**

## What a colleague sees today

`ilya.dannmitton.com` serves a build from **2026-09-21 03:17:39 UTC**, built from branch `main` at
commit `2b980e7b`, whose message is "N.153 stage 3b: the loupe derives its own spacing on one
measure". **`Shane` is 1,263 commits ahead of it** (`git rev-list --count 2b980e7b..origin/Shane`,
read from the bridge). `origin/main` is still at `2b980e7b`, so nothing has moved there since
September.

The record carried 1,203 commits. That figure was right when it was written and is now 60 short.

**Measured through the Vercel connector, 2026-12-03 03:0x:** the alias points at deployment
`dpl_J14bV1A9e4wvt9KFsdQbkpXhbCe7`, state READY, target production, built from `DannMitton/Ilya`.

**The deployment carries five aliases, and one of them is the apex of his studio site:**
`dannmitton.com`, `ilya.dannmitton.com`, `ilya-mauve.vercel.app`,
`ilya-dannmittons-projects.vercel.app`, `ilya-git-main-dannmittons-projects.vercel.app`.

**The studio site is intact.** A fetch of `https://dannmitton.com` returns the voice studio page,
with his lessons, his teaching focus and his workshop topics, and no Ilya. **So the apex entry in
that alias list does not govern what a visitor gets, and what does govern it is NOT ESTABLISHED**:
it is either DNS pointing elsewhere or another project holding the domain. **This is the first
thing to settle, before anyone promotes anything**, because if that entry IS live on the Vercel
side, a promotion that moves this deployment could move his studio's front door with it. One read
of the domain's configuration settles it and costs nothing.

## The blocker, and it is still live four days on

**The three checkpoint-465 model files are still absent from homr's release.** Measured this
session with a ranged request against each of the five assets
`fetch-omr-models.mjs:39` names:

| asset | HTTP |
|---|---|
| `segnet_308-...-f90ca6ab9c035cca945675d30a0f_fp16.zip` | 206 |
| `segnet_308-...-f90ca6ab9c035cca945675d30a0f.zip` | 206 |
| `encoder_pytorch_model_465-...-eadd6_fp16.zip` | **404** |
| `encoder_pytorch_model_465-...-eadd6.zip` | **404** |
| `decoder_pytorch_model_465-...-eadd6.zip` | **404** |

**Two of five, as on 2026-11-29.** The fault was recorded that morning and the repair was
Fable-reviewed; it is not built. `fetch-omr-models.mjs:39` still points at
`liebharc/homr/releases/download/onnx_checkpoints`, and `OMR_MODELS_STRICT` (`:50`, `:153`) is still
off unless the environment sets it, so **a production build today would go green carrying two of
five models and a scan reader that cannot start.**

**The files themselves are on his Mac, byte for byte what the script expects**, under
`apps/web/static/omr/models/<sha256>/`:

| file | bytes on disk | bytes the script expects |
|---|---|---|
| `decoder_pytorch_model_465-...onnx` | 47,309,835 | 47,309,835 |
| `encoder_pytorch_model_465-..._fp16.onnx` | 26,466,256 | 26,466,256 |
| `encoder_pytorch_model_465-...onnx` | 52,861,122 | 52,861,122 |
| `segnet_308-..._fp16.onnx` | 28,667,207 | 28,667,207 |
| `segnet_308-...onnx` | 57,311,361 | 57,311,361 |

All five total 212,615,781 bytes; the three that 404 total 126,637,213 bytes. **So the repair is an
upload of files he already holds, not a retraining and not a hunt.**

## What this means for C2

**C2 cannot be met by moving an alias.** Every route to production rebuilds, and a rebuild today
fetches two of five models. **So the order is fixed and it is not a choice:**

1. The five files go onto a release of his own public `DannMitton/Ilya`, tagged on `Shane`.
2. `fetch-omr-models.mjs:39` is repointed at that release, and `OMR_MODELS_STRICT=1` is set in the
   same commit, never before it, so a failed download stops the build instead of shipping green.
3. Only then does a current build reach production, and only after group D's last looks, because
   `plan-desk-road-to-the-walk_r2` makes D3 the gate for every picture and every public surface.

**Step 1 is Dann's and nobody else's.** It publishes assets under his name on his own public
repository. It belongs in `DANN.md` with the byte counts above and with the default branch caveat
the 2026-11-29 record names: the default branch of that repository shows MIT while the tree is
AGPL-3.0, so the tag is cut on `Shane`.

**Steps 2 and 3 are the desk's to brief** once step 1 lands, and step 2 is a four-line change with
a test that fails when a model is missing.

## What I could not establish

- **What governs `dannmitton.com` today.** The studio page is what a visitor gets, and the Vercel
  alias record lists the apex on the Ilya production deployment. One of those is not in force and I
  did not read the domain configuration to find out which. **NOT ESTABLISHED**, and it is the one
  thing that must be settled before a promotion, not after.
- **Which version string the live alias serves.** `ilya.dannmitton.com` renders its interface in the
  browser, so a fetch returns only the shell, whose title is `app.html`'s for every view. The record
  says 2026a. **NOT MEASURED by me**; it takes one look in a browser and it changes nothing about
  the order above.
- **Whether homr intends to restore the three files.** Not asked, not watched. The repair above does
  not depend on it, which is why it is the repair.

## Nothing here is urgent tonight

No build is waiting on it and no lane touches it. It is written now because the figure in the record
had gone stale and the blocker had not been re-measured since the morning it was found.
