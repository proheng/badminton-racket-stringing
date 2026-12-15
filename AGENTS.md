# AGENTS.md

- The viewer lives at `public/index.html`; the root `index.html` redirects there. Serve `public/` over HTTP using the README command because the viewer fetches the original pattern pages. The GitLab job publishes `public/` as-is from `master`.
- `public/js/viewer.js` extracts only the inline SVG and notes from the selected original page. Preserve IDs such as `LableLayer` and metadata on `#racketframe`: `value="2"` indicates two vertical paths, and the presence of `direction` reverses the horizontal path. The original pages still use `js/base.js` when opened directly.
- The legacy `#globalnav` is embedded in each original page, including the About page. Matching legacy HTML and assets still exist under `public/`.
- Run scripts/check_languages.py against the local viewer. Smoke-test the viewer's sliders and layer toggles with `SZ_76`, `YY_72` (two vertical paths), and `ZZ_80` (reversed horizontal path).
