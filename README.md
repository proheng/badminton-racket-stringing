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

## Rebuild status

Milestone 1 covers three patterns: SZ 76-hole V1 (short and long sides), Yonex
72-hole (two mains paths), and ZZ 80-hole (reversed crosses). The viewer uses
the original SVGs and notes. The rest of the patterns are still available via
**Browse the original pattern library**.

The site is plain HTML, CSS, and JavaScript. There is no build step; `public/`
is the directory to publish on a static host.
