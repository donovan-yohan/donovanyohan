# WORK preview cards

Deterministic replacement for generated/AI WORK preview images.

- `index.html` is the reproducible HTML/CSS source for the branded cards.
- `scripts/render-work-preview-cards.mjs` screenshots each card with Chromium and writes WebP assets into `public/img/work/`.
- `aether`, `corner-lamp`, `desktop-ambilight`, `todos`, `soundq`, and `sudoku` each use a single full-bleed `*-preview.webp` in both themes. These are illustrations, not UI screenshots.
- `todos.svg` uses the [dashboard’s colors and Inter fallback](https://github.com/donovan-yohan/todos/blob/dade3bf09de75cc25a67ec3c9e29354e970b1ae4/ui/style.css#L1-L16) at the [board headings’ 600 weight](https://github.com/donovan-yohan/todos/blob/dade3bf09de75cc25a67ec3c9e29354e970b1ae4/ui/style.css#L132). The t and s are outlined. Both o’s and the bowl of the d share one circle, with a cutout for the check in the second o. Each letter pair is spaced by eye.
- `soundq-logo.webp` comes from [the SoundQ client logo](https://github.com/donovan-yohan/open-music-player/blob/7796f423cdbcd04e3bceda7732110da9fe9d3560/client/assets/brand/soundq-logo.png). The three lamp stills come from [Corner Lamp’s macOS captures](https://github.com/donovan-yohan/corner-lamp/tree/63fe4d3bfbf6eb05d644935ba4517deaaeec0e61/docs/media).
- Dicesuki uses the [startup icon and wordmark](https://github.com/donovan-yohan/dicesuki/tree/8fae459b1b31a112d918ec3897e66c5f67b5e409/public/brand) and the light and dark backgrounds from its loading screen.
- For Dicesuki, lexitiles, and sample-sound, the script writes light and dark variants as `*-preview-light.webp` / `*-preview-dark.webp`, plus the legacy `*-preview.webp` path as the dark fallback.
- Intermediate Chromium PNG screenshots go to `/tmp/donovanyohan-work-preview-cards` by default, not the repo.
- `typeline-preview.webp` is intentionally not regenerated; it uses the source project branding.
- `donovanyohan-preview.webp` is intentionally captured from the real portfolio hero instead of this generic card renderer. Use `scripts/capture-donovanyohan-hero-preview.mjs` against a running local server; it uses `playwright-core` to drive your local Chromium binary and crops `.heroFrame` after the intro animations settle, rather than screenshotting the whole browser viewport.

Run from the repo root:

```bash
node scripts/render-work-preview-cards.mjs
PORTFOLIO_PREVIEW_URL=http://127.0.0.1:3113/ node scripts/capture-donovanyohan-hero-preview.mjs
```

Render one card while iterating:

```bash
node scripts/render-work-preview-cards.mjs soundq
```

The portfolio's own preview still uses the separate live-hero capture command above.

This needs the committed `playwright-core` devDependency plus a local Chromium binary (`chromium`, `chromium-browser`, `google-chrome`, or `CHROMIUM_BIN`).
