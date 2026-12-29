# zhayitong.com

Yitong's personal site: writing, work, and a public food and workout log.

Built with [TanStack Start](https://tanstack.com/start) (React) and deployed to
Cloudflare Workers. Every page is prerendered to a static file at build time.

## Layout

| Path | What it is |
| --- | --- |
| `_posts/` | Blog posts in Markdown. Each has an explicit `permalink:` of the form `/post-name`; older ones also have an `old_permalink:` that redirects to it. |
| `_data/` | Site data: work history, navigation, and the diary (`diary.json`, `diary_display.yml`, see `DIARY.md`). |
| `src/routes/` | Pages. File names map to URLs, e.g. `work.tsx` is `/work` and `game[.]html.tsx` is `/game.html`. |
| `src/lib/` | Markdown pipeline, content loading, feed/SEO helpers, the diary table renderer. |
| `src/server.ts` | Worker entry: serves files with GitHub Pages' URL rules, then hands off to TanStack Start. |
| `src/styles/site.css` | The whole stylesheet. Deliberately near-empty while the design is rethought; `/log/` adds `public/assets/css/diary.css` for its tooltips. |
| `public/` | Files served as-is: images, scripts, and `/oldsite/`. The old fonts, `log.css`, `log-chart.js` and `modal.js` are unused and stay only so their URLs keep working. |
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

## Rules that keep old links and feed readers happy

- Never change a post's `permalink`, and never remove or edit an `old_permalink`. New posts set only `permalink: /post-name`.
- Feed links and ids use `old_permalink` when a post has one, so readers don't see old posts as new. Ids drop the `.html`. Don't change `SITE_URL`.
- `tests/fixtures/` is a frozen snapshot of the old site. Don't regenerate it from the new one.
