import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App, { type PageName } from './App';
import { productPages, slugOf } from './data/content';
import bricolageUrl from './assets/fonts/bricolage-grotesque.woff2?url';
import sourceSerifUrl from './assets/fonts/source-serif-4.woff2?url';

/** Fonts every visitor needs straight away, for preload links in the page head. */
export const preloadFonts = [bricolageUrl, sourceSerifUrl];

/** Title, description and path for each project page, by slug, for its meta tags. */
export const pageMeta = Object.fromEntries(
  productPages.map((page) => [
    slugOf(page),
    { title: page.metaTitle, description: page.description, path: page.path },
  ])
);

/** Renders one page to an HTML string at build time. */
export const render = (page: PageName): string =>
  renderToString(
    <StrictMode>
      <App page={page} />
    </StrictMode>
  );
