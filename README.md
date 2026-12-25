# Abdul Rehman website

Fourteen static pages with a Three.js and GSAP scene on each one, plus one small server function.

- `*.html`: content
- `engine.js`, `models.js`, `scenes.js`: renderer, 3D objects, one scene per page
- `app.js`: navigation, scrolling and page tools
- `tools.js` and `api/tools.js`: live bot commands, the dollar rate and the server that calls public services. The full set of tools is its own website, branch `abdul-tools`
- `deploy.sh`: runs inside the Vercel build

Optional settings in Vercel, never in this repository: `YOUTUBE_API_KEY` (search by words), `GROQ_API_KEY` or `GEMINI_API_KEY` (assistant).

3D characters: Microsoft Rocketbox (MIT), see licenses.txt

## Before any deploy

Always deploy the newest commit of the branch `boss-website-13` with `deploy.sh`. An older commit brings the old site back. The Whop pixel is already part of the pages, so it must not be added again.
