# TH Entertainment — design preview

Three standalone HTML landing pages: **01 Monolith**, **03 Grain**, **04 World Tour**. The liquid-glass switcher floats at the bottom of each standalone design. The root URL redirects `?design=grain` (or `monolith`, `world-tour`) to its template route; browser Back restores the prior design. Pages render directly without an iframe so browser element selection can access their DOM. Opening the ticket dialog hides the dock. The footer clears the floating switcher on desktop and mobile.

## Vercel

Import this repository. Framework preset **Other**. Node.js 22+. Build command `npm run build`, output directory `public` (also configured in `vercel.json`). The build copies only the three selected designs and their shared assets. Set `GOONG_MAP_KEY` to activate Goong's map; without it, the preview uses OpenStreetMap.

## Local preview

Run `npm run build`, then `python -m http.server 4173 --directory public`. Open `http://localhost:4173`.

## World map

All three concepts share one flat, interactive world map. Country buttons focus the selected country; the Vietnam view also includes the offshore archipelagos. Island geometry and place names come from the map provider. There are no manually drawn island markers or labels. Imagery is not used. Maps load near the viewport; scrolling the page does not zoom them.

Goong integration uses MapLibre GL and the documented `goong_map_web.json` style. Create a **Maptiles Key** (not a REST API Key) in your [Goong account](https://account.goong.io/keys), set `GOONG_MAP_KEY` in local `.env` or Vercel's environment variables, then rebuild. Use the built `public/` directory for local preview. Restrict this browser key to your localhost and deployed domains in Goong. The build includes this browser-facing key in its output, never in tracked source. Keep `.env` out of Git.

References: [Goong MapLibre integration](https://help.goong.io/kb/website-javascrip-api/maplibre/tich-hop-goong-map-sdk-vao-trang-web/), [key setup](https://help.goong.io/kb/gioi-thieu-tong-quan/dang-ky-va-tao-key/dang-ky-tai-khoan-va-tao-key/). Goong's live map and island coverage must be checked with the project's own key before client approval. Without a configured key, the temporary OpenStreetMap preview follows the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). A Goong load failure shows a retry control rather than silently changing providers.

## Review scope

Events, artist names, ticket prices and photos are illustrative. Ticket and contact interactions are UI demos; no purchases, submissions or email storage. The official Facebook link is supplied by the client. Images are inherited Unsplash illustrations; replace with approved TH assets before production. Fonts load from Google Fonts.

Motion includes Monolith title reveals, Grain blur reveals and analog grain, World Tour poster lighting, staggered content, image hover, desktop pointer movement, progress and smooth anchors. Visual sections add scroll parallax, a photographic vision scene, image-led capabilities, a full-width concert interlude and the shared world map. Six additional Unsplash concert photos are stored locally. `prefers-reduced-motion` disables animation. Ambient sound attempts autoplay and falls back to the first visitor interaction when browser policy blocks it; there is no sound toggle. Switching designs unloads the prior audio.

## Audio assets

`templates/audio/{01-monolith,03-grain,04-world-tour}.mp3`: five-second loopable soundscapes generated with ElevenLabs Sound Effects v2. Generate again using Node 20.6+: `node --env-file=.env scripts/generate-preview-audio.mjs`. API key stays in local `.env`; never needed by the browser or Vercel.

## After approval

Retain the approved template, move its contents to the site root, adjust relative shared asset paths, remove the switcher and unused concepts. Connect approved content, CMS and ticket checkout in the next phase.

## Color direction

The YG-inspired palette now varies by concept: Monolith uses vivid orange `#FF662E`, Grain warm orange `#FF8B38`, and World Tour vermilion `#EF4023`. Each has matching light text accents, dark accents on paper, a single world map on warm paper, and a solid accent artist-connection story. The preview switch matches the selected concept. Concert photography retains color. Display type uses `Archivo` / `Barlow Condensed`; body copy uses `Be Vietnam Pro` for Vietnamese support. Shared rules live in `templates/shared/color.css`.
