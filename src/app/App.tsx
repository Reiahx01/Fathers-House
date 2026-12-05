/** The whole app: load shared content, provide it, and show the page for the current route. */

import { useMemo, useRef } from 'react';
import { loadShared } from '../content/load';
import { createStore, probeLocalStorage } from '../core/storage';
import { AppProvider, useApp } from './AppContext';
import { ErrorBoundary } from './ErrorBoundary';
import { useRoute, hrefFor, HOME_SLUG } from './router';
import { GlossaryProvider } from '../features/glossary/GlossaryContext';
import { JournalProvider } from '../features/journal/JournalContext';
import { Starfield } from '../layout/Starfield';
import { TopBar } from '../layout/TopBar';
import { SkipLink } from '../layout/SkipLink';
import { StagePage } from '../pages/StagePage';

export function App() {
  return (
    <ErrorBoundary>
      <Root />
    </ErrorBoundary>
  );
}

function Root() {
  // loadShared() throws ContentError on bad content; the boundary above catches it.
  const value = useMemo(() => ({ ...loadShared(), store: createStore(probeLocalStorage()) }), []);
  return (
    <AppProvider value={value}>
      <GlossaryProvider>
        <JournalProvider>
          <Shell />
        </JournalProvider>
      </GlossaryProvider>
    </AppProvider>
  );
}

function Shell() {
  const { stageSlugs, site } = useApp();
  const { route, navigations } = useRoute(stageSlugs);
  const mainRef = useRef<HTMLElement>(null);
  return (
    <>
      <Starfield />
      <SkipLink target={mainRef} />
      <TopBar />
      <main id="main" ref={mainRef} tabIndex={-1}>
        {route.kind === 'stage' ? (
          <StagePage key={route.slug} slug={route.slug} focusOnShow={navigations > 0} />
        ) : (
          <div className="card" role="alert">
            <h1>{site.ui.shell.not_found_title}</h1>
            <p>{site.ui.shell.not_found_body}</p>
            <p>
              <a href={hrefFor(HOME_SLUG)}>{site.ui.shell.home_link}</a>
            </p>
          </div>
        )}
      </main>
    </>
  );
}
