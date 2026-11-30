import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/site.css';
import App, { type PageName } from './App';
import { productPages, slugOf } from './data/content';

const container = document.getElementById('root')!;
const prebuiltPage = container.dataset.page as PageName | undefined;

// Old case study addresses redirect on the server; this covers the dev server.
if (!prebuiltPage && window.location.pathname.startsWith('/work/')) {
  window.location.replace('/');
}

// The dev server has no pre-built pages, so the address decides.
const DEV_PAGES: Record<string, PageName> = {
  '/': 'home',
  ...Object.fromEntries(productPages.map((product) => [product.path, slugOf(product)])),
};
const page: PageName = prebuiltPage ?? DEV_PAGES[window.location.pathname] ?? 'not-found';

const app = (
  <StrictMode>
    <App page={page} />
  </StrictMode>
);

if (prebuiltPage) {
  // The HTML is already there from the build. Attach behaviour to it.
  hydrateRoot(container, app);
} else {
  // Dev server: nothing is pre-built, so render from scratch.
  if (page === 'not-found') {
    document.title = 'Page not found | Michael Day';
  } else {
    const product = productPages.find((candidate) => slugOf(candidate) === page);
    if (product) document.title = product.metaTitle;
  }
  createRoot(container).render(app);
}

// A hello for anyone who opens the console.
// eslint-disable-next-line no-console -- deliberate greeting, not debug output
console.info(
  '%c{•} thisnamespace',
  'font-weight:700;color:#14503C',
  '\nHello. Press ? on the page for keyboard shortcuts. The source is on GitHub: github.com/thisnamespace'
);
