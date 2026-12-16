# AGENTS.md

## Local development and publishing

- The static site lives in `public/`; the root `index.html` redirects there. From the repository root, run `npx --yes http-server public -a 127.0.0.1 -p 8000 -c-1` and open `http://127.0.0.1:8000/`. The viewer fetches pattern pages over HTTP.
- GitHub Pages serves the root of `gh-pages`. Follow the root README to publish the committed `public/` tree from `main`. Vercel serves `public/` directly; the legacy GitLab Pages job publishes it from `master`.

## Viewer and pattern pages

- `public/index.html` is the viewer and `public/about.html` is its About page. Both use `public/css/viewer.css` and `public/js/language.js`. Update English source text and Simplified Chinese translations together; `language.js` derives Traditional Chinese and handles browser language detection and the saved language choice.
- `public/js/viewer.js` builds the pattern picker and search index and loads `public/<pattern-id>.html`. When changing a pattern, check its picker and search entries, route notes, tie-offs, and source references. Li-Ning 76 V1 keeps the file and pattern ID `LN_76`; `LN_76_V1` is a search alias, and V2 has its own `LN_76_V2` page.
- The viewer reads `.svg-content > svg` and `#comment` from each pattern page. Preserve the SVG IDs `#racketframe`, `#vLeftLine`, `#hLine`, `#LableLayer` (existing spelling), and `#ArrowLayer`. A frame with `value="2"` also requires `#vRightLine`; `data-reversed` on that path reverses it. The presence of `direction` on the frame reverses `#hLine`, and `data-pauses` controls playback checkpoints for patterns that define pauses.
- Legacy standalone pages use `css/style.css` and the diagram controls use `js/base.js`. When changing standalone navigation links, check the embedded `#globalnav` menus in the legacy diagrams and `public/readme.html` (the legacy About page). For diagrams produced by the Python generators in `scripts/`, update the generator and regenerate from the repository root; the output goes into `public/`.

## Verification

- With the local server running, run `python scripts/check_languages.py` using Python Playwright and Chromium. It defaults to `http://127.0.0.1:8000/` and accepts a URL argument.
- Smoke-test playback, both path sliders, and layer toggles with `SZ_76` (pause checkpoints), `YY_72` (paired mains), and `ZZ_80` (reversed cross path). For picker or search changes, check both Li-Ning 76 variants, including the `LN_76_V1` alias.
