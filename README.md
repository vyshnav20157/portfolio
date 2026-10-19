# Portfolio

My portfolio site: a journey hero, a projects room, a brain to pick, and a chatbot that runs in the browser.
Static React (Vite + Tailwind), no backend. See `Portfolio Website Build Plan.md` for the full design.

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
| Name, links, bio, education, publication, hero settings | `src/data/site.json` |
| Projects (room and list view) | `src/data/projects.json` |
| Brain nodes and categories | `src/data/brain-nodes.json` |
| Chatbot suggested prompts and answers | `src/data/chat.json` |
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

## Upgrading later

- **Hero video:** drop the files into `public/hero/` (`journey.webm`, `journey.mp4`, `journey-mobile.webm`,
  `journey-mobile.mp4`, `poster.jpg`, `final.jpg`) and set `hero.video` to `true` in `site.json`.
- **3D room / brain:** add them as lazily loaded components inside `ProjectsRoom.jsx` and `Brain.jsx`, keeping the
  current grids as the list view and mobile fallback. Both read the same JSON.
- **LLM chatbot:** the chat UI calls one `answer()` function in `AboutChat.jsx`. Swap it for a transformers.js
  web worker that uses the vectors in `kb.json`, and keep keyword retrieval as the no-WebGPU fallback.
