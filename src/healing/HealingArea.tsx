/**
 * The healing area (its own lazily loaded chunk, its own password). Shows the password gate until the
 * content is unlocked, then the page for the current "#/healing/..." route.
 */

import { useEffect, useRef } from 'react';
import '../../assets/css/members.css';
import '../../assets/css/healing.css';
import { useApp } from '../app/AppContext';
import { Gate } from '../members/Gate';
import { useHealing } from './HealingContext';
import { healingHref, parseHealingPath } from './route';
import { HealingHome } from './pages/HealingHome';
import { Foundations } from './pages/Foundations';
import { HowToHeal } from './pages/HowToHeal';
import { Exercises } from './pages/Exercises';
import { BodyPage } from './pages/BodyPage';
import { PracticePage } from './pages/PracticePage';

function Missing() {
  const { site } = useApp();
  return (
    <div className="card" role="alert">
      <h1 tabIndex={-1}>{site.ui.shell.not_found_title}</h1>
      <p>{site.ui.shell.not_found_body}</p>
      <p>
        <a href={healingHref()}>{site.ui.healing.home_link}</a>
      </p>
    </div>
  );
}

export default function HealingArea({ path, focusOnShow }: { path: string; focusOnShow: boolean }) {
  const { vault, unlock } = useHealing();
  const { site } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const route = parseHealingPath(path);
  const key = `${vault ? 'open' : 'locked'}:${path}`;

  useEffect(() => {
    if (!vault) document.title = `${site.ui.healing.title} · ${site.site_name}`;
    if (focusOnShow || vault) box.current?.querySelector<HTMLElement>('h1')?.focus();
    if (vault) window.scrollTo(0, 0);
  }, [key, vault, focusOnShow, site]);

  let page;
  if (!vault) page = <Gate texts={site.ui.healing} unlock={unlock} />;
  else if (route.page === 'home') page = <HealingHome />;
  else if (route.page === 'part') {
    if (route.id === 'foundations') page = <Foundations />;
    else if (route.id === 'how-to-heal') page = <HowToHeal />;
    else if (route.id === 'exercises') page = <Exercises />;
    else if (route.id === 'body') page = <BodyPage />;
    else page = <PracticePage />;
  } else page = <Missing />;

  return (
    <div ref={box} className="members healing" key={key}>
      {page}
    </div>
  );
}
