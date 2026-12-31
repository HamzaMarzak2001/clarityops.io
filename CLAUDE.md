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

## Home page (branch clarityops-photo-home)

- Serious and calm: white, real photos, one green (buttons and small marks only). Hamza rejected dark, blurred, cartoon and gimmick versions.
- Words are in `src/content/home.ts`, including one empty `price` line. The form is `Contact.tsx`, the questions are `Faq.tsx`, styles are `src/app/home.css`.
- `Leads.tsx` is the before and after in the opening, on sample data. Keep the sample label. It is the page's only movement.
- Photos in `public/photos` are free Unsplash photos of strangers. Never present them as clients or staff. Sources on images.unsplash.com: visit = photo-1793586938427-e8e37441c962, phone = photo-1790596685124-0aa23fef5036, porch = photo-1731341711732-f5a9a79856cb.
- `/book` is the short page for ads: form, then calendar.

## Opening screen (branch clarityops-ink-house)

- `/` holds only the opening until Hamza approves it: `src/app/page.tsx`, `src/app/opening.css`, `src/components/house/House.tsx`. The form, questions and sections from `clarityops-photo-home` are still in `src/` for the page that follows.
- One photo, twice: left of the line it is an ink drawing, right of it the photo. Both come from images.unsplash.com photo-1763326922008-c1fd0766e156 (free Unsplash license). No AI image tools.
- To redraw: save the full-size photo as `full-1763326922008.jpg` in an empty folder, run `scripts/house/matte.py` there, then `scripts/house/pen.py <repo>/public/house`. Needs opencv-python-headless, scipy, numba and pillow.
