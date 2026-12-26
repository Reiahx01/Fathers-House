/**
 * Breaking free from gravity (#/members/flight): a crayon storybook that puts together what he
 * teaches about flight and levitation, from the dream of flying to being governed from within.
 * A care note sits above the book; fact flags and sources follow it. All words come from the vault.
 */

import { useEffect } from 'react';
import { useVault } from '../MembersContext';
import { Flags, MemberNav, Sources } from '../parts';
import { FlightBook } from '../flight/FlightBook';

export function FlightPage() {
  const data = useVault().flight!;
  useEffect(() => {
    document.title = `${data.title} · Father's House`;
  }, [data.title]);
  return (
    <div className="m-page fl-page">
      <MemberNav trail={[{ label: data.title }]} />
      <header className="hero m-hero">
        <div className="m-emoji" aria-hidden="true">
          🕊️
        </div>
        <p className="kicker">{data.kicker}</p>
        <h1 tabIndex={-1}>{data.title}</h1>
        <p className="m-key">{data.lead}</p>
      </header>
      <div className="card hv-care fl-care" role="note">
        <p>
          <b>🩺 {data.care.title}</b> {data.care.text}
        </p>
      </div>
      <FlightBook data={data} />
      <Flags flags={data.flags.map((f) => [f])} />
      <Sources src={data.src} />
    </div>
  );
}
