import { ThemeProvider } from './contexts/ThemeContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Shortcuts from './components/Shortcuts';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Product from './pages/Product';
import { productPages, shortcuts, slugOf } from './data/content';

/** 'home', 'not-found', or the slug of a project page such as 'retro-ledger'. */
export type PageName = string;

export interface AppProps {
  page: PageName;
}

/**
 * The whole site: the home page, one page per project, and a not-found page. Each is
 * pre-built to HTML, so there is no router: the server decides which file to send and
 * the browser brings that page to life.
 */
const App = ({ page }: AppProps) => {
  const product = productPages.find((candidate) => slugOf(candidate) === page);
  const fallback = page === 'home' ? <Home /> : <NotFound />;
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Header />
        <main id="main-content">{product ? <Product page={product} /> : fallback}</main>
        <Footer />
        <Shortcuts
          title={shortcuts.title}
          toggleLabel={shortcuts.toggleLabel}
          keys={shortcuts.keys}
        />
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
