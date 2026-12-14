# AGENTS.md

- `.gitlab-ci.yml` publishes `public/` as-is from `master`; it does not build the site or copy files from the root. Make site changes in `public/` and apply the same edits to any matching root HTML, CSS, JS, or assets.
- `index.html` duplicates the `SZ_76_V1.html` diagram. Update both for changes to that pattern. The `#globalnav` menu is embedded in each page (including `readme.html`, the About page), so update each affected page when changing links.
- Each pattern page contains its own inline SVG. The shared, obfuscated `js/base.js` binds directly to the diagram and control IDs (including the spelling `LableLayer`) and reads `value` and `direction` from `#racketframe`. Preserve those hooks when editing the markup.
- There is no configured test suite. Open `public/index.html` or the changed pattern page in a browser and exercise the sliders and layer toggles. For shared diagram changes, also check a `value="2"` page with two vertical paths, such as `YY_72.html`.
- `public/qrcode/` is a standalone bundle with only built assets in this repo. Preview it over HTTP with `public/` as the web root (e.g. `python -m http.server 8000 --directory public`, then open `/qrcode/`).
