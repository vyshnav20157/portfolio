# Portfolio

My portfolio site: a 3D brain to pick, a journey through Qatar, India and the UK, and a chatbot that runs in the browser.
Static React (Vite + Tailwind + three.js), no backend. `Portfolio Website Build Plan.md` is the plan for the first version.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run kb         # rebuild src/data/kb.json after editing kb/*.md
```

`npm run kb` needs Python. With `pip install sentence-transformers` it also stores embedding vectors for the
later semantic-search phase. Without it, it writes text chunks only, which is all Phase 1 needs.

## Where the content lives

| What | File |
| --- | --- |
| Name, links, bio, education, publication | `src/data/site.json` |
| Projects: text, numbers, links | `src/data/projects.json` |
| Photos and clips behind "Show me" | `src/media/<id>/`, see `src/media/how-to-add-photos.txt` |
| Nodes on the brain: text, lobe, position, chatbot question, and the `links` a project sends signals to | `src/data/brain-nodes.json` |
| The journey: countries and what happened in each | `src/data/journey.json` |
| Chatbot suggested prompts, answers and follow-up questions | `src/data/chat.json` |
| Words recruiter mode looks for in a job description | `src/data/match.json` |
| Skills on the facts page | `src/data/site.json` |
| Chatbot knowledge base | `kb/*.md`, then `npm run kb` |
| CV | `public/CV.pdf` |

Any text containing `TODO` is hidden on the live site, and in `kb/` it's stripped before the bot sees it.
So the site is safe to deploy with gaps. Fill them in and they appear.

## Deploy (free)

**Vercel (recommended):** push to GitHub, import the repo at vercel.com, accept the defaults. Every push redeploys.
A custom domain can be added in the project's Domains settings, with free HTTPS.

**GitHub Pages:** push to a repo, then Settings > Pages > Source: GitHub Actions. The workflow in
`.github/workflows/pages.yml` builds on every push to `main` and handles the `/<repo>/` subpath.
For a custom domain, add `public/CNAME` containing the domain.

## Before going live

- [ ] Add `public/CV.pdf`
- [ ] Set `github` and `linkedin` in `site.json` (hidden until then)
- [ ] Add `public/og.png` (1200 x 630) and change `og:image` in `index.html` to the full https URL
- [ ] Fill the TODOs: `grep -rn TODO src/data kb`

## How the 3D works

- `src/scene/stage.js` draws one canvas behind the whole page. The same 5,876 nodes form the brain and the globe.
- `public/models/scene.bin` holds the mesh. The cortex is FreeSurfer's fsaverage5 brain, so keep
  `public/models/LICENSE.txt` next to it. `scripts/build_scene.py` rebuilds it.
- `src/sections/Journey.jsx` turns scroll position into where the globe, plane and paper figure are.
- `src/scene/signal.js` finds the way along the mesh from a project to its linked nodes and draws the lit path.
- The splash neuron is drawn by the script in `index.html`. Its points come from `scripts/build_splash.py`.
- `src/lib/splash.js` keeps the splash up until the 3D code, mesh and fonts are in, for 9 seconds at most.
- Without WebGL the brain is missing but every thought still opens from the list.

## Upgrading later

- **LLM chatbot:** the chat UI calls one `answer()` function in `AskMe.jsx`. Swap it for a transformers.js
  web worker that uses the vectors in `kb.json`, and keep keyword retrieval as the no-WebGPU fallback.
