# clarityops.io v2

Read these before changing anything:

- `../clarityops-web-brief/COPY-DECK.md`: every word on the page.
- `../clarityops-web-brief/BRAND-WEB-ADDENDUM.md`: layout, type, motion, imagery.
- `../clarityops-web-brief/CLAUDE-CODE-PROMPT.md`, section 4: the hard rules.
- `DECISIONS.md`: what was decided, why, and what was rejected.

Copy changes come from Hamza, not from the agent. Never add claims, stats, sections or clients.

Client data: look at every image before using it. No record rows, names, addresses or amounts from client systems unless Hamza confirms they are safe or anonymized.

Do not deploy to the production domain without Hamza's approval. `.env.local` sets `NEXT_PUBLIC_SHOW_TODOS=1` for review builds. Production must not set it.

## Working here

- `npm run dev`, `npm run build`, `npm run typecheck`.
- `node scripts/fps.mjs <url>` for frame timing, `node scripts/shots.mjs <url> captures` then `python3 scripts/stitch.py captures` for full pages, `python3 scripts/jssize.py` for the JS budget.
- `node scripts/dragon-still.mjs <url>` re-renders the hero's fallback still (dev server). `scripts/dragon-review.mjs` captures the route for critique. `scripts/lag.mjs` measures frames with real wheel input in a visible window. Check every image crop by eye first.
- Ask Hamza before building any new visual concept.
- Grep `src/` for `TODO` and `NEXT_PUBLIC_SHOW_TODOS` before launch.

## Home page (branch clarityops-ink-house)

- Hamza likes this style: warm paper, ink drawings, one real house. Thin grey is how it goes today, bold ink is how it goes with us. No green backgrounds, no cards in threes, no other big animations.
- `/` is `src/app/page.tsx`, `/book` is the short page for ads, both styled by `src/app/paper.css`. Words are in `src/content/home.ts`, including one empty `price` line. The form is `Contact.tsx`, the questions are `Faq.tsx`.
- The opening: `src/components/house/House.tsx` and `dots.ts` (WebGL2). The house gathers from fine dots, and breaks into them under the cursor or finger. Without WebGL or with reduced motion it is a still picture.
- `src/components/paper/Stages.tsx`: one house gets finished while you read, from lines (day 7) to ink (day 14) to real (day 30).
- The list under "Every morning" is sample data. Keep the label.
- No AI image tools and nothing from Meta, tracking included.
- Drawings are made in code from free Unsplash photos (images.unsplash.com): house 1763326922008-c1fd0766e156, phone 1556474560-501713f158a7, stages 1787094468864-c12ea3b491a6, street 1629558010050-7dcdac8ce7ab, 1773427657182-4776c4f5b363, 1792716543476-0758eee6f6b8, 1715886936104-33c737f33438, 1783114481815-f3b64b1aa2c0. They are strangers' houses: never present them as clients'.
- To redraw the opening house: save the full-size photo as `full-1763326922008.jpg` in an empty folder, run `scripts/house/matte.py` there, then `scripts/house/pen.py <repo>/public/house`. The others: `scripts/house/scenes.py <photo folder> <repo>/public/house [phone|stages|street]`. Needs opencv-python-headless, scipy, numba and pillow.
