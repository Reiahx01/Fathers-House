/**
 * Home page: the "New here? Start here" tile above the hero. Once the Starter Pack has been
 * opened on this device, the tile says so (it stays, so it can be revisited).
 */

import { useStoredState } from '../../hooks/useStoredState';
import type { StartHereCopy } from '../../content/types';
import { parseVisited, VISITED_KEY } from './starterStore';

export function StartHere({ copy }: { copy: StartHereCopy }) {
  const [visited] = useStoredState(VISITED_KEY, parseVisited);
  return (
    <a className={`start-here${visited ? ' is-visited' : ''}`} href={`#/${copy.to}`}>
      <span className="start-icon" aria-hidden="true">
        {copy.icon}
      </span>
      <span className="start-body">
        <span className="start-kicker">{copy.kicker}</span>
        <span className="start-title">{copy.title}</span>
        <span className="start-text">{copy.text}</span>
      </span>
      <span className="start-cta">{visited ? `✓ ${copy.visited}` : `${copy.cta} →`}</span>
    </a>
  );
}
