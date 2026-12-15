# Badminton Racket Stringing

An interactive viewer for badminton racket stringing diagrams. Choose a pattern,
move the sliders to follow the string paths, and toggle the hole labels and
direction arrows as needed.

## Run locally

From the repository root, serve the `public/` directory over HTTP. For example,
with Node.js and npm installed:

```sh
npx --yes http-server public -a 127.0.0.1 -p 8000 -c-1
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). The viewer fetches the
diagram files, so opening `index.html` directly from disk won't work.

## Using the viewer

Search the 32 diagrams by name or file code and filter by hole count.
Reset starts with empty paths. Next and Back move through the diagram.
Play advances automatically and Pause holds the current view. The sliders
also let you inspect each path independently.

Steps are visual checkpoints estimated from long straight SVG segments.
Paired mains advance together. Consult the original notes for tie-offs
and pattern-specific instructions.

## GitHub Pages

Pages serves the root of the gh-pages branch. To publish a new snapshot
from an updated main checkout after testing, run these commands at the
repository root. Only committed files under public/ are published.

```sh
git fetch origin gh-pages
snapshot=$(git commit-tree HEAD:public -p FETCH_HEAD -m "Publish $(git rev-parse --short HEAD)")
git push origin "$snapshot:refs/heads/gh-pages"
```
