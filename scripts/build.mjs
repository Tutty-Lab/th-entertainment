import { cp, mkdir, rm } from 'node:fs/promises';

// index.html is the current homepage (v2), v3/index.html the white version under review at /v3/,
// v4/index.html the version with the handwritten borderless across the photos at /v4/,
// v5/index.html the version told as one letter, from "We, your TH Team" to "Yours sincerely", at /v5/,
// v6/index.html v5 carried on: first screen, CONNECT and ART as one scene, shows with a button joined to the poster, at /v6/
const pages = ['index.html', 'v3/index.html', 'v4/index.html', 'v5/index.html', 'v6/index.html'];

await rm('public', { recursive: true, force: true });
for (const page of pages) {
  await mkdir(`public/${page}`.replace(/\/[^/]*$/, ''), { recursive: true });
  await cp(page, `public/${page}`);
}
