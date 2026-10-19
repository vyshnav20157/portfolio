# Portfolio Website Build Plan

Oct 4, 2026 · @Vyshnav Vijay

## Overview

The site tells one story in four rooms. A calm ivory page opens on a journey from Qatar to Delhi to the UK, then tears into a vivid 3D workspace of projects, then a brain you can spin, then a chatbot you can talk to. It's built for ML and CV recruiters first and curious visitors second.

Goals:

- Get a recruiter to the CV, GitHub or a project write-up within a couple of clicks from anywhere on the page.
- Show range across computer vision, NLP, retrieval and a peer-reviewed publication, with personality on top.
- Make the site a project in its own right. The 3D rooms and the in-browser chatbot prove frontend and ML engineering at once.

Ship simple, then upgrade. Applications are going out now, so every section goes live in a basic form first. The fancy versions replace them one at a time, and the live site is never broken or half-empty.

## Design system

Two palettes that never mix. The ivory world is quiet and editorial. The projects room is loud and saturated, so crossing the tear feels like entering another dimension.

Ivory world, used for the hero, brain, about me and nav:

| Role | Name | Hex |
| --- | --- | --- |
| Page background | Ivory | #FAF7F0 |
| Cards and panels | Eggshell | #F0EAD6 |
| Body text | Warm ink | #1F1D1A |
| Secondary text | Stone | #6B655C |
| Rules and borders | Sand | #D9D1BF |
| Single accent | Deep olive | #4A5A3C |

Projects room, used only inside the tear:

| Role | Name | Hex |
| --- | --- | --- |
| Room background | Midnight violet | #1B1033 |
| Primary glow | Electric cyan | #2EF2FF |
| Secondary glow | Hot magenta | #FF2E9A |
| Highlights | Acid lime | #C6FF3A |
| Warm objects | Tangerine | #FF8A2B |

Typography:

- Headings in Fraunces, an elegant serif with some character. Instrument Serif is a sharper alternative. Both are free on Google Fonts.
- Body in Inter at 16 to 18 px with a 1.6 line height.
- Labels inside the projects room in JetBrains Mono, so the room reads as a different world.

Motion rules:

- Ease out on everything, 300 to 600 ms for UI, never bouncy in the ivory world.
- Respect prefers-reduced-motion. The hero becomes a still frame, the brain stops auto-rotating, the tear appears without parallax.
- Only one thing moves at a time in the ivory world. The projects room is allowed to be busy.

## Site structure and nav

One long scrolling page with four sections, plus a sticky nav that's always one click from the things recruiters actually want.

1. Hero, the journey from Qatar to the UK
2. Projects, the broken-dimension workspace
3. Pick my brain, the dot-mesh brain
4. About me, the chatbot

Sticky nav, top right on desktop and a bottom bar on mobile:

- Projects, Brain, About as anchor links
- CV as a direct PDF download
- GitHub, LinkedIn and email as icons

Recruiter fast path. A small "Just the facts" link in the nav opens a plain page with a short bio, the project list, the publication and contact details. No animation, loads instantly, prints cleanly. Some recruiters will only ever see this page, and that's fine.

Footer: name, email, city and country, and a one-line note that the site and its chatbot were built by you.

## Hero: the journey

An 8 second pre-rendered video that autoplays on load. The camera pans right across three low-poly dioramas while your character ages at each stop, then ends on you waving in London as your name fades in.

Storyboard:

| Beat | Time | Scene | Character |
| --- | --- | --- | --- |
| 1 | 0 to 2 s | Qatar, golden sand dunes under a low sun | You as a kid, running or flying a kite |
| 2 | 2 to 4.5 s | Delhi, the Taj Mahal with a reflecting pool | You as a student with a backpack and laptop |
| 3 | 4.5 to 7 s | London, Big Ben or the London Eye with a red bus | You now, walking in |
| 4 | 7 to 8 s | Hold on London | You turn and wave, name and title fade in beside you |

Blender workflow:

1. Build the three dioramas as separate low-poly scenes on one long strip, with soft gaps of ivory between them.
2. Model one stylised character and scale it for the three ages. Swap outfits and props per stop.
3. Rig it and pull walk and wave animations from Mixamo to save days of keyframing.
4. Render with Eevee using the exact page ivory, #FAF7F0, as the world background so the video edges vanish into the page.
5. Keep the London diorama open on the right side. A future stop, like a new job or city, can be added later without redoing the rest.

Video spec:

- Desktop export at 1920 by 1080 and a tighter mobile crop at 1080 by 1350.
- WebM with an MP4 fallback, aim for under 3 MB each.
- Tags: autoplay, muted, playsinline, no loop.
- The first frame as a poster image so the hero is never blank.
- When the video ends, the last frame stays up. A small replay icon sits in the corner.
- Reduced motion shows the final waving frame as a still image.

Text overlay at the end: your name in Fraunces, a one-line title like "ML engineer, computer vision and NLP", and a soft scroll cue pointing down to the tear.

## Projects: the broken dimension

A jagged tear in the ivory page opens onto a glowing isometric workspace. Every object in the room is a project, and clicking one opens its story.

The tear:

- The section is masked by an SVG clip-path with a hand-drawn jagged edge, close to your sketch.
- A thin cyan glow traces the edge, and a few paper shards float just outside it on separate parallax layers.
- As you scroll in, the room moves slower than the page, so it feels deeper than the screen.
- An inner shadow along the edge sells the depth.

The room:

- Modelled in Blender, exported as a single compressed glTF, aim for under 5 MB.
- Lighting baked into textures in Blender so the browser barely works to render it.
- Shown through an orthographic camera for the isometric look, with a small drag-to-tilt range so it feels alive but never gets lost.

Object to project mapping:

| Object | Project | Headline result |
| --- | --- | --- |
| CCTV camera on the wall | Vehicle re-identification pipeline | Add the key metric |
| Knife under a microscope | KnifeHunter classification pipeline | EfficientNet-B0, ResNet and DeiT compared |
| Eye chart or ophthalmoscope | Retinal image grading | QWK 0.8273 with EfficientNet-B5 |
| Meme corkboard | MSc thesis extending TRACE | Add the key metric |
| Polaroid wall | Visual image retrieval system | MAP around 0.52 on MSRC-v2 |
| Desk microphone | Voice-enabled QA system | T5-Base with Whisper |
| Globe with speech bubbles | NLP Hub | Dialect-aware HuggingFace pipelines |
| Lunchbox | ByteBite multimodal retrieval | Add the key metric |
| Football on the floor | FIFA match prediction system | Add the key metric |
| Bound journal on the shelf | ACM AIWare 2024 paper on LLMs for code documentation | Peer-reviewed publication |

Interaction:

1. Hover makes an object glow and shows its name in a small mono label.
2. Click eases the camera toward it and slides in a project panel from the right.
3. The panel holds a title, the problem in one line, the approach, the headline result, stack chips, and links to GitHub, a write-up and a demo where one exists.
4. Escape or a click outside closes it and the camera eases back.

List view fallback. A toggle in the room's corner switches to a plain grid of project cards with the same content. Mobile defaults to this list with a "Enter the room" button for anyone who wants the 3D version.

## Pick my brain

A brain made of a few thousand dots, floating on ivory, that visitors drag to rotate. Bigger glowing nodes sit on the lobes that match what they're about, and hovering one reveals a short card.

Lobe mapping:

| Lobe | Category | Node colour | Why it fits |
| --- | --- | --- | --- |
| Frontal | How I approach problems | Deep olive #4A5A3C | Planning, reasoning and decisions live here |
| Occipital | Technical strengths in vision | Slate blue #4C6A85 | It's the visual cortex, a natural home for CV |
| Temporal | Technical strengths in language | Slate blue #4C6A85 | Language processing, so NLP sits here |
| Parietal | My views on AI | Terracotta #B5603C | Where the brain pulls everything together |
| Cerebellum | Hobbies and interests | Mustard #C49A3A | The stuff that runs on autopilot because you love it |

Node budget. Aim for 12 to 16 nodes in total, roughly 3 or 4 per category. More than that turns the brain into confetti.

Node content to write. Each node needs a title of 2 to 4 words and one or two sentences. A strength node can link straight to its object in the projects room.

- [ ] Hobbies and interests, starting with fantasy
- [ ] Technical strengths across vision and language
- [ ] How you approach problems
- [ ] Your views on AI

Building it:

1. Get a free brain model under a licence that allows web use, and clean it up in Blender.
2. Sample 4,000 to 6,000 points across its surface with Three.js's surface sampler and render them as small round dots in warm ink.
3. Place nodes as larger spheres in their category colour with a slow soft pulse.
4. Drag to rotate with zoom and pan turned off. A slow auto-rotate runs until the visitor touches it.
5. Hover on desktop and tap on mobile open the node's card beside it.
6. A legend under the brain doubles as a filter. Tapping a category fades the other nodes out.

## About me: the chatbot

A retrieval chatbot that runs entirely in the visitor's browser. It answers only from a knowledge base you write, so it stays accurate and costs nothing to host.

How a question flows:

1. At build time, a script splits the knowledge base into chunks, embeds them and saves the vectors as a JSON file shipped with the site.
2. Nothing heavy loads until the visitor opens the chat. Then the small embedding model and the instruct model download with a progress bar and get cached by the browser.
3. The visitor's question is embedded and compared against the stored vectors, and the top 3 or 4 chunks are picked.
4. Those chunks go into a tight prompt that tells the model to answer as you, in first person, only from them, and to say "I haven't told my bot about that yet" otherwise.
5. The answer streams into the chat.

Models, all through transformers.js:

- Embeddings with all-MiniLM-L6-v2, small and fast even without a GPU.
- Answers from a sub-1B instruct model such as Qwen2.5-0.5B-Instruct or SmolLM2-360M-Instruct, quantized and run on WebGPU. Try both on 30 test questions and keep the one that hallucinates less.
- Expect a download of a few hundred MB, which is why it loads on demand.

Fallbacks:

- Suggested prompts have pre-written answers, so they're instant and always right.
- No WebGPU, or a slow phone, drops into retrieval-only mode. It shows the best-matching chunk as the answer, which still works well because you wrote those chunks yourself.

Knowledge base to write, as short markdown files of 100 to 200 words per chunk:

- [ ] Journey, growing up in Qatar, Delhi, the UK
- [ ] Education, IIIT Delhi BTech, IIT Madras data science, Surrey MSc in AI
- [ ] One file per project, matching the projects room
- [ ] The publication
- [ ] Skills and tools
- [ ] Interests and hobbies
- [ ] What you're looking for next and how to contact you
- [ ] How this site and chatbot were built

Write every chunk in first person, the way you'd say it out loud. "I grew up in Qatar" beats "Vyshnav grew up in Qatar", and the model copies your voice much better that way.

Leave out anything you wouldn't say in an interview, because every visitor can ask.

Suggested prompt chips:

- Where did you study?
- What's your strongest computer vision project?
- Tell me about your paper
- What are you looking for next?
- What do you do for fun?
- How was this chatbot built?

A small line under the input reads "Runs in your browser. Can be wrong, the CV is the source of truth."

## Tech stack and repo

A static React site with no backend. Everything heavy is either pre-rendered in Blender or runs in the visitor's browser.

| Layer | Tool | Why |
| --- | --- | --- |
| Build | Vite with React, plain JavaScript | Fast dev server, low setup, easy to pick back up |
| Styling | Tailwind CSS | Design tokens in one config, no CSS sprawl |
| 3D | three, React Three Fiber, drei | drei handles glTF loading, drag controls and HTML labels on 3D objects |
| Scroll and motion | GSAP with ScrollTrigger | The tear parallax and section reveals |
| Chatbot | transformers.js inside a web worker | Models run off the main thread so the page never freezes |
| Knowledge base embedding | Python with sentence-transformers | Your home turf, run once at build time |
| Asset pipeline | Blender, glTF export, gltf-transform | Draco compression keeps the room small |
| Hosting | Vercel or GitHub Pages | Free, deploys on every push |
| Domain | Your name as a .com or .dev | Around £10 to £15 a year |

Repo layout:

```
portfolio/
  public/
    hero/          journey.webm, journey.mp4, poster.jpg
    models/        room.glb, brain.glb
    cv.pdf
  kb/              knowledge base markdown files
  scripts/
    embed_kb.py    chunks and embeds kb/ into src/data/kb.json
  src/
    sections/      Hero, ProjectsRoom, Brain, AboutChat
    components/    Nav, ProjectPanel, NodeCard, ListView
    data/          projects.json, brain-nodes.json, kb.json
    workers/       chat.worker.js
    App.jsx
```

Keep all project, node and chatbot content in the data folder as JSON. The 3D scenes and the list views read from the same files, so you update a project once and it changes everywhere.

## Roadmap

&#91;embedded content: build roadmap · 5 phases, 1 gate\]

Phase 1 is the only one that matters this week. Get it live, put the link everywhere, then upgrade in the background. Project write-ups, brain nodes and the knowledge base can be written from day one, since every phase reads from that same content.

## Launch checklist

Run through this before each phase goes live. A fancy site that loads slowly or breaks on a phone hurts more than a plain one.

Performance:

- [ ] Hero poster shows instantly and the video starts within a second on a normal connection
- [ ] Room and brain only load when they're about to scroll into view
- [ ] Chatbot models only load when the chat is opened
- [ ] Lighthouse performance score of 90 or more on desktop

Accessibility:

- [ ] Every section works with the keyboard alone, using the list views where 3D can't be tabbed through
- [ ] Reduced motion turns off the hero animation, auto-rotate and parallax
- [ ] Text contrast passes on both ivory and the dark room
- [ ] Alt text on the hero poster and every project image

Mobile:

- [ ] Test on a real mid-range Android and an iPhone, not just the browser's device mode
- [ ] Projects default to list view with the room as an option
- [ ] Brain drag doesn't hijack page scrolling

Sharing and search:

- [ ] Page title, meta description and favicon
- [ ] An Open Graph image, ideally the final waving frame with your name, so links look great on LinkedIn
- [ ] CV PDF link works and the PDF is current
- [ ] Custom domain set up with HTTPS
