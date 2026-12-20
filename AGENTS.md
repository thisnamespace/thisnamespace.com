# Working in this repository

Prose for people, including site copy in `src/data/content.ts`, commit messages and pull request descriptions, goes through the humanise skill in `.claude/skills/humanise/`.

## Facts about Michael

Facts about Michael's career (employers, which employer a piece of work was done at, role scope, dates) come only from what he has written. Ask instead of inferring them. Team sizes stay off the site. Work done for an employer appears only as something that employer has published, such as its release notes, with a link to where it did; nothing about how its systems are set up, and no internal figures.

## Commits

Commit messages follow Conventional Commits, as `commitlint.config.js` enforces: `type(scope): Subject`, with the subject in sentence case. `CONTRIBUTING.md` lists the types.

## Checks before a pull request

```bash
bun run type-check
bun run lint
bun run test:unit
PW_PRODUCTION=1 bun run test:e2e
```

The last one builds the site and runs the browser tests against it, as CI does. If the browsers cannot be installed where you are working, say so in the pull request. CI runs them and must pass before a merge.

## Standards for every change

### Accessibility

`tests/accessibility.spec.ts` runs axe against WCAG 2.0, 2.1 and 2.2 at A and AA on every page, in light and dark, and tests keyboard use, headings, the skip link and target sizes. Add every new page and every new interactive state to it. Never exclude an element or switch off a rule to get a pass.

### Backwards compatibility

A page's address does not change. If one has to, add a redirect in `serve.config.json`, as `/work/:slug` has, and keep the sitemap and footer links right.

### Performance

The site ships Preact, one hand-written stylesheet and fonts cut down to the characters in use, and its pages are built to HTML ahead of time. Add no UI library and no runtime dependency. No test measures size or speed yet, so report the total size of the JavaScript in `dist/` before and after `bun run build`.

### Security

`tests/production.spec.ts` checks the Content-Security-Policy and the other response headers on every page. Do not loosen the policy in `scripts/prerender.mjs` or the headers in `serve.config.json`. `bun audit --omit=dev --audit-level=high` must pass, and installs use `--frozen-lockfile --ignore-scripts`.
