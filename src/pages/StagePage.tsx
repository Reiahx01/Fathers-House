/**
 * A stage page: path menu, hero, introduction, then each section listed in page.layout,
 * then the footer. Holds no copy: every word comes from content/.
 */

import { useEffect, useRef } from 'react';
import { useApp } from '../app/AppContext';
import { StageProvider, useStage } from './StageContext';
import { useStageContent } from './useStageContent';
import { SECTION_COMPONENTS } from '../sections/registry';
import { SessionProvider } from '../features/practices/SessionContext';
import { StageNav } from '../layout/StageNav';
import { SiteFooter } from '../layout/SiteFooter';
import { QuoteBlock } from '../components/QuoteBlock';
import { RichText } from '../features/glossary/GlossaryContext';
import { SayButton } from '../components/SayButton';
import { SupportCard } from '../features/support/SupportCard';
import { GoLinks } from '../features/golinks/GoLinks';
import { FirstVideoContext } from '../components/FirstVideo';
import { firstVideoKey } from './firstVideo';
import { StartHere } from '../features/starter/StartHere';
import { BookButton } from '../features/drawn/BookButton';
import { HOME_SLUG } from '../app/router';

export function StagePage({ slug, focusOnShow }: { slug: string; focusOnShow: boolean }) {
  const { site } = useApp();
  const state = useStageContent(slug);
  if (state.status === 'loading') {
    return (
      <p className="loading" role="status">
        {site.ui.shell.loading}
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <div className="card error" role="alert">
        <h2>{site.ui.shell.error_title}</h2>
        <p>{site.ui.shell.error_body}</p>
      </div>
    );
  }
  return (
    <StageProvider stage={state.stage}>
      <SessionProvider>
        <StageView slug={slug} focusOnShow={focusOnShow} />
      </SessionProvider>
    </StageProvider>
  );
}

/** Exported for tests. */
export function StageView({ slug, focusOnShow }: { slug: string; focusOnShow: boolean }) {
  const { site, glossary, allowlist } = useApp();
  const stage = useStage();
  const first = firstVideoKey(stage, (id) => allowlist.has(id));
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', `var(--stage-${stage.n})`);
    document.title = `${stage.name} · ${site.site_name}`;
    if (focusOnShow) heading.current?.focus();
  }, [stage, site.site_name, focusOnShow]);

  return (
    <FirstVideoContext.Provider value={first}>
      <StageNav current={slug} />
      {slug === HOME_SLUG && site.ui.book ? <BookButton /> : null}
      {stage.page.start_here ? <StartHere copy={stage.page.start_here} /> : null}
      <header className="hero">
        <div className="orb" aria-hidden="true" />
        <p className="kicker">{stage.page.kicker}</p>
        <h1 ref={heading} tabIndex={-1}>
          {stage.name}
        </h1>
        {(() => {
          const e = glossary.find((g) => g.term === stage.name && g.say);
          return e?.say ? <SayButton term={e.term} say={e.say} /> : null;
        })()}
        {stage.subtitle ? <p className="subtitle">{stage.subtitle}</p> : null}
        <QuoteBlock quote={stage.intro.his_words} size="lg" teacher={site.teacher} watch={false} />
      </header>
      {stage.page.sections.support ? <SupportCard /> : null}
      <section className="guide" aria-label={site.ui.shell.intro_label}>
        {stage.intro.guide.map((p) => (
          <p key={p}>
            <RichText text={p} />
          </p>
        ))}
        {stage.intro.heart_line ? <QuoteBlock quote={stage.intro.heart_line} videoOpen={stage.intro.heart_line_video_open === true} /> : null}
        {stage.intro.links ? (
          <GoLinks label={stage.intro.links_label ?? site.ui.shell.intro_label} links={stage.intro.links} membersTag={site.ui.shell.members_link} />
        ) : null}
      </section>
      {stage.page.layout.map((id) => {
        const SectionComponent = SECTION_COMPONENTS[id];
        return <SectionComponent key={id} />;
      })}
      <SiteFooter />
    </FirstVideoContext.Provider>
  );
}
