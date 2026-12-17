# Project memory

## Product intent & audience

- Static multi-page HTML site with five pages; audience/intent not yet explicitly stated by user.

## Brand personality & voice

- Not yet established; no brand guidance provided.

## Visual design & UX direction

- Site has a `css/` folder for styles and `js/` folder for scripts (recently reorganized).
- Pages load scripts via `/js/main.js` (shared main script across pages).

## Decisions, constraints & rationale

- Originally a plain HTML site with no `package.json`, which broke the preview (no server command). Added Vite via a new `package.json` so the preview can serve the pages.
- Fixed script location: `main.js` was inside `css/js/`; moved to `js/` and updated page references.
- Build verified: all five pages compile cleanly.
- Keep `package.json` + Vite setup intact — removing it will break the preview again.

## Open questions & assumptions

- Assumed the user wants the standard static-site preview experience; confirm if a different stack is preferred.
- Site purpose, brand, and content goals still unknown.