# Abdul Rehman website

Fifteen static pages with a Three.js and GSAP scene on each one, plus one small server function.

- `*.html`: content
- `engine.js`, `models.js`, `scenes.js`: renderer, 3D objects, one scene per page
- `app.js`: navigation, scrolling and page tools
- `tools.js` and `api/tools.js`: the Tools page and the server that calls public services
- `deploy.sh`: runs inside the Vercel build

Optional settings in Vercel, never in this repository: `YOUTUBE_API_KEY` (search by words), `GROQ_API_KEY` or `GEMINI_API_KEY` (assistant).

3D characters: Microsoft Rocketbox (MIT), see licenses.txt
