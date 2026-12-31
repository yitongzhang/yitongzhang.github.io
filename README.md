# zhayitong.com

Yitong's personal site: writing and work.

Built with [TanStack Start](https://tanstack.com/start) (React) and deployed to
Cloudflare Workers. Every page is prerendered to a static file at build time.

## Layout

| Path | What it is |
| --- | --- |
| `_posts/` | Blog posts in Markdown. Each has an explicit `permalink:` of the form `/post-name`; older ones also have an `old_permalink:` that redirects to it. |
| `_data/` | Site data: work history, and navigation. `diary.json` and `diary_display.yml` are the food and workout records; no page shows them (see `DIARY.md`). |
| `src/routes/` | Pages. File names map to URLs, e.g. `work.tsx` is `/work` and `game[.]html.tsx` is `/game.html`. |
| `src/lib/` | Markdown pipeline, content loading, feed/SEO helpers. |
| `src/server.ts` | Worker entry: serves files with GitHub Pages' URL rules, then hands off to TanStack Start. |
| `src/styles/site.css` | Tailwind setup: the type scale, colors and content width, plus default styles for plain tags so Markdown posts match. |
| `public/` | Files served as-is: images, scripts, and `/oldsite/`. The old fonts and `modal.js` are unused and stay only so their URLs keep working. |
| `tests/` | Checks that every old URL and the feed still behave as before. |

## Commands

```sh
npm install
npm run dev          # local dev server on :3000
npm run build        # prerender everything into dist/
npm run preview      # serve the build with the Workers runtime on :4173
npm test             # diary tests and validation
npm run check:feed   # feed ids/dates vs. the old feed (after a build)
npm run check:urls -- http://localhost:4173   # every old URL, against a running preview
npm run deploy       # build and deploy with wrangler
```

## Speed

- Built pages are plain HTML with the CSS inside them. React is used to write them, but isn't sent to visitors. If a page ever needs to be interactive, see `StaticHead` in `src/routes/__root.tsx`.
- Put full-size images in `public/assets` and link them as normal. `scripts/images.mjs` makes the smaller copies that pages load (in `public/_img`, not committed).

## Share previews

- Every page has its own: a still of its title, and a video of the title being typed. iMessage plays the video; most apps show the still. `scripts/share.mjs` makes both at build time (in `public/_share`, not committed).
- A new post needs nothing extra. A new page needs its title in `vite.config.ts`.
- To try them on another address, build with `SHARE_ORIGIN=https://that-address`.

## Rules that keep old links and feed readers happy

- Never change a post's `permalink`, and never remove or edit an `old_permalink`. New posts set only `permalink: /post-name`.
- Feed links and ids use `old_permalink` when a post has one, so readers don't see old posts as new. Ids drop the `.html`. Don't change `SITE_URL`.
- `tests/fixtures/` is a frozen snapshot of the old site. Don't regenerate it from the new one.
- `public/2021/` is a frozen copy of the 2021 design, served at `/2021/`. It has its own styles, scripts and images, so changes to the current site don't affect it. Don't edit it.
