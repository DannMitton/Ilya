# GUIDE pictures for the beta (lane: "Picture the GUIDE and LEARN for the beta")

Harness that shot the 23 GUIDE pictures (EN and FR, desk and phone where the layout differs) served from `apps/web/static/guide/pictures/` and placed by `GuideFigure.svelte`.

- `lib.cjs`, `shoot.cjs`: Playwright shots against a dev server on port 5173 (`?capture=stub`). Seeds the sample mezzo voice ("Sample voice" / « Voix exemple »). Env: ONLY, LANGS, DEVS, OUT, BAR.
- `tocrop.cjs`: the INSIGHTS head and first finding crops.
- `convert.py`: PNG to WebP plus `guide-figures.json` (sizes for width and height).
- `wire.py`: places `<GuideFigure>` in `GuideContent.svelte` from the alt-text table (idempotent).
- `sheet.py`, `render.cjs`: contact sheets for review.

Paths inside the scripts point at the cloud container where they ran (`/home/user/shoot`). Contact sheets, alt text, and Fable reviews: project files `guide/pictures/beta/`.
