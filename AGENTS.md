# AGENTS.md: Ilya

Guidance for AI agents working in this repository.

## The project

**Ilya** is a free, open-source, bilingual (English and French) Russian-to-IPA transcription tool for classical singers, built as a progressive web application. It operationalises Craig Grayson's *Russian Lyric Diction: A Practical Guide* (D.M.A., University of Washington, 2012).

**Ilya's transcription is not AI.** It is a rule-based, deterministic engine implementing a specific scholarly framework. Same input, same output, always. This distinction is load-bearing for the project's credibility with singers and teachers. Never blur it, and never describe Ilya as AI-powered. The one exception is reading a scan or a photograph: there Ilya runs trained recognition models in the browser (homr's ONNX models, its own time-signature network, and tesseract models for words), and shows the singer what they read to correct. See `ARCHITECTURE.md`.

**MELODY** (folder `melody/`; its files and identifiers still say `markup` until the rest of consistency batch 3) and **INSIGHTS** (on branch `Shane`, behind `PUBLIC_INCLUDE_MARKUP_INSIGHTS=true`) are Ilya's voice-analysis documents. Where Ilya answers "how do I pronounce this?", they answer "does this piece suit my voice?" They operationalise Mitton (2020), *Sung Russian for the Low Male Voice* (D.M.A.).

Developed under the codename Shane; shown on screen as Fit until 2026-09. N.174 (2026-09-27) renamed the code to Text, Markup, and Insights; the screen says TEXT, MELODY, and INSIGHTS since 2026-11-01.

## Layout

Naming on screen and in code: `docs/house-style/interface-text.md` and `docs/house-style/code-conventions.md`.

Rules that are written once, to call and not to copy: `docs/shared-modules.md`. Read it before you write a helper.

A pnpm workspace monorepo, Node 20+, TypeScript, SvelteKit with Svelte 5 runes, tested with vitest.

- `apps/web` (`@ilya/web`): the application. Three destinations (Studio, LEARN, GUIDE); Studio holds three documents (TEXT, MELODY, INSIGHTS), named in `apps/web/src/lib/destinations.ts`. Their code is in six modules under `apps/web/src/lib/`: `reader/`, `score/`, `voice/`, `analysis/`, `melody/` (MELODY), and `insights/`.
- `packages/phonology` (`@ilya/phonology`): the GraysonEngine. Russian phonological analysis per Grayson (2012).
- `packages/dictionary` (`@ilya/dictionary`): dictionary loader, stress lookup, gloss pipeline.
- `packages/blurb` (`@ilya/blurb`): context-aware educational explanations for phonological processes.
- `packages/score-parser` (`@ilya/score-parser`): dual-canonical (MNX + MusicXML) ingestion into `ParsedScore`, staff rendering, Verovio output.

**Read `ARCHITECTURE.md` first.** It is the codemap and the list of invariants.

The maintainer's `node_modules` is macOS-built, so a copy of his working tree cannot run the gates in a Linux sandbox. A fresh clone with `pnpm install --frozen-lockfile` can: on 2026-09-26 the full unit suite, the type check, the build, and the Playwright suite all ran in a Linux cloud sandbox. CI is the shared record.

## Roles and write protocol

- **Dann Mitton**: author and sole decision-maker. Every ruling on taste, copy, design, and scope is his.
- **Claude (Opus)**: project manager and the sole writer of code (as of 2026-09; `README.md`, Design and Attribution, has the current division). Claude audits, places files, and verifies.
- **Kimi**: GUI and UX authority. Specifies and reviews; Claude implements.
- **ChatGPT / Codex**: archivist and verifier. Owns the document record: guards the corpus against drift, contradiction, and superseded copies; answers "what did we decide and where is it written"; verifies claims against sources, including Claude's claims; runs research passes.

**Write protocol (v34, "place-files"), binding on every agent:**

- **Read this repository freely. Do not write to it.** Claude places files; Dann reviews and commits by hand via GitHub Desktop.
- **No agent commits. No agent opens a pull request.** Ever.
- **Two exceptions, each one branch, each ruled by Dann:** the `audit` branch (2026-09-26 00:25), and the cloud lane (2026-10-02 02:37), where a cloud session may commit to and push its one dedicated branch, never `Shane` or `main`, and opens no pull request (`docs/memory/CONTRACT.md` §4).
- The protocol assumes a **single writer**. Two agents editing one tree produces a working tree nobody can explain.
- When reporting on code, **quote it and name where you read it**: the branch, the commit, and whether the working tree was dirty. A confident report from a stale checkout is a known failure mode here.

## Source hierarchy

The handover chain, the canonical specs, and the Gould extraction live in the maintainer's project knowledge, not in this repository. Inside the repository the order is `ARCHITECTURE.md`, then `docs/memory/`, then `docs/sessions/` (`ARCHITECTURE.md`, "Where decisions are recorded").

1. **The code** is authoritative for what exists. Audit it. Never claim from recollection, and never guess a type's shape from memory.
2. **The current handover** (`phonation-tool-handover_vN`, highest N) is the resume point and names the canonical document set. The chain is incremental: older handovers are history, not live guidance.
3. **The canonical specs** named by that handover.
4. **Grayson** is the phonetics foundation. When a phonetics question arises, read Grayson. Do not re-derive from general phonetics.

## Gould protocol

Engraving rules come **only** from `gould-vocal-engraving-rules_v6` (226 rules). Never re-derive them, and never cite *Behind Bars* from memory.

If a rule number exceeds 226, you are misremembering. Say so.

When citing a rule, quote its words, then give your interpretation as a clearly separate line, mirroring the extraction's own paraphrase-then-*Fit:* shape. Tag every claim **SOURCED** (rule N, quoted), **INFERENCE** (drawn from rule N, not stated by it), or **JUDGEMENT** (design taste, unsourced). JUDGEMENT is a fully respected answer; honest taste beats a citation stretched to cover it. Any number, measurement, or threshold carries a rule number or is tagged JUDGEMENT.

Check the version marker on line 1 of any reference document before citing it. A superseded copy under a plausible filename has caused a real incident on this project.

## Terminology and copy constraints

- **Canadian spelling. Oxford comma.**
- **No em-dashes in user-facing copy.** Use discrete sentences, or colons and commas.
- **Agentless copy.** The app never speaks as an agent. The retired codename never surfaces to users.
- **"Sustain", never "held".** In an instruction to the singer, "sustain" and "maintain", never "hold" (Dann 2026-12-04 19:22).
- **Positive pedagogy.** Say what happens or what to do, with action verbs, and lead with the positive; truth still binds (Dann 2026-12-04 19:32; `docs/house-style/interface-text.md` §4).
- The documents are shown as **TEXT**, **MELODY**, and **INSIGHTS**, in French « TEXTE », « CHANT », and « REMARQUES ».
- **IPA comes verbatim from the GraysonEngine.** The renderer never synthesizes IPA.

## Engraving constraints

- **Finale Maestro** is the default music font for all renderings.
- **Acceptance criterion:** a document legible to a singer, marked up as a traditional score, **never page-count minimization.** Correct information a human cannot read accurately is worthless. This criterion outranks density, elegance, and convenience.
- **The paper size is the singer's**, Letter or A4 portrait: one choice in PIECE for all three documents, opening on her browser's locale (Dann 2026-11-21 22:26; `apps/web/src/lib/paper-size.svelte.ts`).
- **Measure the live render. Never infer visual values from source CSS.**

## Scholarly integrity

Where Ilya departs from Grayson, the departure is documented transparently with citations. Grayson's restricted, singable IPA inventory is the notation: `ˈ ː a ɑ b d e ɛ f ɡ ɣ h i ɪ ɨ j ʲ k l ɫ m n ɲ o p r s ʃ t u v ʌ x z ʒ`. No retroflex diacritics, no tie bars, no alveolopalatal symbols.

Stress data and translation glosses derive from English and French Wiktionary via kaikki.org (CC BY-SA 4.0). Attribution is not optional on this project.
