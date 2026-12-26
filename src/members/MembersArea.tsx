/**
 * The members area (its own lazily loaded chunk). Shows the password gate until the content is
 * unlocked, then the page for the current "#/members/..." route.
 */

import { useEffect, useRef } from 'react';
import '../../assets/css/members.css';
import { useApp } from '../app/AppContext';
import { useMembers } from './MembersContext';
import { Gate } from './Gate';
import { parseMembersPath, membersHref } from './route';
import { MembersHome } from './pages/MembersHome';
import { PagHub } from './pages/PagHub';
import { TopicPage } from './pages/TopicPage';
import { AnointingPage } from './pages/AnointingPage';
import { FacesHub } from './pages/FacesHub';
import { NotePage } from './pages/NotePage';
import { TonguesPage } from './pages/TonguesPage';
import { TemplePage } from './pages/TemplePage';
import { WingPage } from './pages/WingPage';
import { FamilyHub } from './pages/FamilyHub';
import { CulturePage } from './pages/CulturePage';
import { DivinityPage } from './pages/DivinityPage';
import { HeavenPage } from './pages/HeavenPage';
import { NinePage } from './pages/NinePage';
import { ManifestPage } from './pages/ManifestPage';
import { EnergyPage } from './pages/EnergyPage';
import { ChristhoodPage } from './pages/ChristhoodPage';
import { WarfarePage } from './pages/WarfarePage';
import { TimesPage } from './pages/TimesPage';
import { DietPage } from './pages/DietPage';
import { NeteruPage } from './pages/NeteruPage';
import { HerbsPage } from './pages/HerbsPage';
import { CrystalsPage } from './pages/CrystalsPage';
import { FabricsPage } from './pages/FabricsPage';
import { EnergiesPage } from './pages/EnergiesPage';
import { HeruPage } from './pages/HeruPage';
import { SpiritsPage } from './pages/SpiritsPage';
import { RoyalPage } from './pages/RoyalPage';
import { KingdomPage } from './pages/KingdomPage';
import { FlightPage } from './pages/FlightPage';
import { LightPage } from './pages/LightPage';
import { TBookProvider } from './tbook/TBookModal';
import { WorkProvider } from './work/WorkContext';

function Missing() {
  const { site } = useApp();
  return (
    <div className="card" role="alert">
      <h1 tabIndex={-1}>{site.ui.shell.not_found_title}</h1>
      <p>{site.ui.shell.not_found_body}</p>
      <p>
        <a href={membersHref()}>{site.ui.members.home_link}</a>
      </p>
    </div>
  );
}

export default function MembersArea({ path, focusOnShow }: { path: string; focusOnShow: boolean }) {
  const { vault } = useMembers();
  const { site } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const route = parseMembersPath(path);
  const key = `${vault ? 'open' : 'locked'}:${path}`;

  useEffect(() => {
    if (!vault) document.title = `${site.ui.members.title} · ${site.site_name}`;
    if (focusOnShow || vault) box.current?.querySelector<HTMLElement>('h1')?.focus();
    if (vault) window.scrollTo(0, 0);
  }, [key, vault, focusOnShow, site]);

  let page;
  if (!vault) page = <Gate />;
  else if (route.page === 'home') page = <MembersHome />;
  else if (route.page === 'pag') page = <PagHub />;
  else if (route.page === 'anointing') page = <AnointingPage />;
  else if (route.page === 'tongues') page = <TonguesPage />;
  else if (route.page === 'temple') page = <TemplePage />;
  else if (route.page === 'faces') page = <FacesHub />;
  else if (route.page === 'topic' || route.page === 'face') {
    const data = route.page === 'topic' ? vault.topics[route.id] : vault.faces[route.id];
    page = data ? <TopicPage page={data} kind={route.page} /> : <Missing />;
  }
  else if (route.page === 'note') page = vault.notes[route.id] ? <NotePage id={route.id} page={route.n} /> : <Missing />;
  else if (route.page === 'wing' && route.id === 'manifestation' && vault.manifest && !/\d$/.test(path)) page = <ManifestPage />;
  else if (route.page === 'wing' && route.id === 'times-seasons' && vault.times && !/\d$/.test(path)) page = <TimesPage />;
  else if (route.page === 'wing' && route.id === 'energies' && vault.energies && !/\d$/.test(path)) page = <EnergiesPage />;
  else if (route.page === 'wing' && route.id === 'sons-of-heru' && vault.heru && !/\d$/.test(path)) page = <HeruPage />;
  else if (route.page === 'wing' && route.id === 'seven-spirits' && vault.spirits && !/\d$/.test(path)) page = <SpiritsPage />;
  else if (route.page === 'wing' && route.id === 'royal-family' && vault.royal && !/\d$/.test(path)) page = <RoyalPage />;
  else if (route.page === 'wing' && route.id === 'kingdom-within' && vault.kingdom && !/\d$/.test(path)) page = <KingdomPage />;
  else if (route.page === 'wing' && route.id === 'herbs' && vault.herbs && !/\d$/.test(path)) page = <HerbsPage />;
  else if (route.page === 'wing' && route.id === 'crystals' && vault.crystals && !/\d$/.test(path)) page = <CrystalsPage />;
  else if (route.page === 'wing' && route.id === 'fabrics' && vault.fabrics && !/\d$/.test(path)) page = <FabricsPage />;
  else if (route.page === 'wing' && route.id === 'diet' && vault.diet && !/\d$/.test(path)) page = <DietPage />;
  else if (route.page === 'wing' && route.id === 'neteru' && vault.neteru && !/\d$/.test(path)) page = <NeteruPage />;
  else if (route.page === 'wing' && route.id === 'warfare' && vault.war && !/\d$/.test(path)) page = <WarfarePage />;
  else if (route.page === 'wing') page = vault.wings[route.id] ? <WingPage wing={vault.wings[route.id]!} page={route.n} /> : <Missing />;
  else if (route.page === 'divinity') page = vault.divinity ? <DivinityPage /> : <Missing />;
  else if (route.page === 'heaven') page = vault.heaven ? <HeavenPage /> : <Missing />;
  else if (route.page === 'nine') page = vault.nine ? <NinePage /> : <Missing />;
  else if (route.page === 'energy') page = vault.energy ? <EnergyPage /> : <Missing />;
  else if (route.page === 'christhood') page = vault.christ ? <ChristhoodPage /> : <Missing />;
  else if (route.page === 'flight') page = vault.flight ? <FlightPage /> : <Missing />;
  else if (route.page === 'light') page = vault.light ? <LightPage /> : <Missing />;
  else if (route.page === 'family') page = !vault.cultures ? <Missing /> : route.id ? (vault.cultures.list.some((c) => c.id === route.id) ? <CulturePage id={route.id} /> : <Missing />) : <FamilyHub />;
  else page = <Missing />;

  return (
    <div ref={box} className="members" key={key}>
      {vault ? (
        <WorkProvider>
          <TBookProvider deepLink={route.page === 'tongues' && route.book === true} path={path}>
            {page}
          </TBookProvider>
        </WorkProvider>
      ) : (
        page
      )}
    </div>
  );
}
