# TH Entertainment: homepage

The homepage design for TH Entertainment: white, minimal, one self-contained file. `index.html` holds the markup, styles, script and images. Fonts load from Google Fonts.

Two versions run side by side:

- `index.html`: v2, at https://th-entertainment.vercel.app/
- `v3/index.html`: the white version, at https://th-entertainment.vercel.app/v3/

## Vercel

Every push to `main` goes live. Build command `npm run build`, output directory `public` (set in `vercel.json`). The build only copies the two pages. No environment variables.

## Local preview

Open `index.html` in a browser, or run `npm run build` and then `python3 -m http.server 4173 --directory public`.

## Before launch

This is a design for review. Posters, concert photos and the figures (300 shows, 7 countries, 10 industries) are illustrative until TH confirms them. Links to pages that do not exist yet show "Coming soon".

## Earlier concepts

Monolith, Grain and World Tour are in the git history, last at commit `9fe3600`. Old `/templates/...` links redirect to the homepage.
