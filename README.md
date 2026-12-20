# thisnamespace.com

Michael Day's site: one page about what he cares about in building software. It is a presence, not a CV.

## Stack

- Bun, TypeScript, Vite. Components are written against React's API: the dev server runs React 19, and the production build swaps in Preact (`vite.config.ts`)
- One hand-written stylesheet, `src/styles/site.css`. No UI library.
- Pages are built to plain HTML ahead of time, then Preact attaches in the browser
- Served by `serve`, hosted on Railway, with Cloudflare in front. The build also writes the files a static host reads, so Railway can serve `dist/` from its CDN with no server running (see _Hosting_ below)
- Vitest for unit tests, Playwright with axe for browser and accessibility tests, Storybook for components

## What the site reads, writes and sends

| | |
| --- | --- |
| Reads | The visitor's own browser timings, for the "This page, measured on your device" panel. They stay in the browser |
| Writes | Two settings in the visitor's browser storage: `themePreference` and `shortcutsEnabled`. No cookies |
| Sends | Nothing of its own. The Content-Security-Policy in `scripts/prerender.mjs` allows Cloudflare Web Analytics (`static.cloudflareinsights.com`, `cloudflareinsights.com`), which counts page views when it is switched on for the domain in Cloudflare |

## Commands

```bash
bun install
bun dev                 # development server on :5173
bun run build           # type check, build, pre-build the pages, write the server and static host config
bun run start           # serve the built site, as production does

bun run type-check
bun run lint
bun run test:unit
bun run test:e2e                      # against the dev server
PW_PRODUCTION=1 bun run test:e2e      # against the built site, as CI does
bun run storybook
```

## Where things are

| What                                                   | Where                                                     |
| ------------------------------------------------------ | --------------------------------------------------------- |
| All copy                                               | `src/data/content.ts`                                     |
| Styles and colour variables                            | `src/styles/site.css`                                     |
| Fonts, trimmed to the characters in use                | `src/assets/fonts/`, rebuilt by `scripts/subset-fonts.py` |
| Pre-building the pages and the Content-Security-Policy | `scripts/prerender.mjs`                                   |
| Response headers, redirects, caching                   | `serve.config.json`                                       |
| Turning that config into `_headers` and `_redirects`   | `scripts/static-host.mjs`                                 |
| Writing rules for copy, commits and docs               | `.claude/skills/humanise/SKILL.md`                        |

## Notes

- If you add a character the fonts don't have (an accent, a new symbol), a unit test fails. Add it to `src/assets/fonts/charset.json` and run the subset script.
- The Content-Security-Policy allows inline scripts by hash. The build works the hash out, so there is nothing to update by hand.
- CI runs on every push and pull request: audit of production dependencies, type check, lint, unit tests, and Playwright on desktop and mobile Chrome. Firefox and Safari run in a second job that does not block.

See `CONTRIBUTING.md` for commit conventions and `TESTING.md` for the test set-up.

## Hosting

Railway can host the built site in two ways, and both get the same headers and redirects from `serve.config.json`.

- **As a server.** Railway runs `bun run start`, which serves `dist/` with `serve.build.json`.
- **As a static Website, with no server running.** Railway serves `dist/` from its CDN. It reads clean addresses from `vercel.json`, and headers and redirects from `dist/_headers` and `dist/_redirects`, which `scripts/prerender.mjs` writes on every build.

For the second, set the service's **Website type** to _Static site_ and its **Output directory** to `dist`. Left on _Detected_, Railway may see the start command and run a server.

`tests/production.spec.ts` holds the two files to the server: every file in `dist/` must get the headers `serve` sends, and every redirect must be listed.
