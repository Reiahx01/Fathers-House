/** The whole app: load shared content, provide it, and show the page for the current route. */

import { lazy, Suspense, useMemo, useRef } from 'react';
import { loadShared } from '../content/load';
import { createStore, probeLocalStorage } from '../core/storage';
import { AppProvider, useApp } from './AppContext';
import { ErrorBoundary } from './ErrorBoundary';
import { useRoute, hrefFor, HOME_SLUG, BOOK_SLUG } from './router';
import { GlossaryProvider } from '../features/glossary/GlossaryContext';
import { JournalProvider } from '../features/journal/JournalContext';
import { Starfield } from '../layout/Starfield';
import { TopBar } from '../layout/TopBar';
import { SkipLink } from '../layout/SkipLink';
import { SupportBanner } from '../layout/SupportBanner';
import { MusicControl } from '../components/MusicControl';
import { useMusicPrefsSync } from '../hooks/useMusic';
import { StagePage } from '../pages/StagePage';
import { MembersProvider } from '../members/MembersContext';
import { HealingProvider } from '../healing/HealingContext';
import { WonderInvite } from '../features/wonder/WonderInvite';
import { BookModalProvider } from '../features/drawn/BookModal';
import { AccountProvider } from '../account/AccountContext';
import { config as accountConfig } from '../account/config';
import { ImportOfferDialog, SignInDialog } from '../account/SignInDialog';

const MembersArea = lazy(() => import('../members/MembersArea'));
const HealingArea = lazy(() => import('../healing/HealingArea'));
const AccountPage = lazy(() => import('../account/AccountPage'));
const PrivacyPage = lazy(() => import('../account/PrivacyPage'));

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
        <AccountProvider>
          <JournalProvider>
            <MembersProvider>
              <HealingProvider>
                <Shell />
              </HealingProvider>
            </MembersProvider>
          </JournalProvider>
        </AccountProvider>
      </GlossaryProvider>
    </AppProvider>
  );
}

function Shell() {
  const { pageSlugs, site } = useApp();
  const { route: at, navigations } = useRoute(pageSlugs);
  // "#/drawn" is the picture book's deep link: it opens as a modal over Home (see BookModal).
  const book = at.kind === 'stage' && at.slug === BOOK_SLUG;
  const accountPage = (at.kind === 'account' || at.kind === 'privacy') && accountConfig.mode === 'off';
  const route = book ? { kind: 'stage' as const, slug: HOME_SLUG } : accountPage ? { kind: 'not-found' as const } : at;
  const mainRef = useRef<HTMLElement>(null);
  useMusicPrefsSync();
  const loading = (
    <p className="loading" role="status">
      {site.ui.shell.loading}
    </p>
  );
  return (
    <BookModalProvider deepLink={book} navigations={navigations}>
      <Starfield />
      <SkipLink target={mainRef} />
      <TopBar />
      {(() => {
        const home = route.kind === 'stage' && route.slug === HOME_SLUG;
        return <SupportBanner key={home ? 'home' : 'page'} home={home} />;
      })()}
      <main id="main" ref={mainRef} tabIndex={-1}>
        {route.kind === 'account' ? (
          <Suspense fallback={loading}>
            <AccountPage />
          </Suspense>
        ) : route.kind === 'privacy' ? (
          <Suspense fallback={loading}>
            <PrivacyPage />
          </Suspense>
        ) : route.kind === 'stage' ? (
          <StagePage key={route.slug} slug={route.slug} focusOnShow={navigations > 0} />
        ) : route.kind === 'members' ? (
          <Suspense fallback={loading}>
            <MembersArea path={route.path} focusOnShow={navigations > 0} />
          </Suspense>
        ) : route.kind === 'healing' ? (
          <Suspense fallback={loading}>
            <HealingArea path={route.path} focusOnShow={navigations > 0} />
          </Suspense>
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
      <WonderInvite />
      <MusicControl floating />
      <SignInDialog />
      <ImportOfferDialog />
    </BookModalProvider>
  );
}
