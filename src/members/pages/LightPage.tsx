/**
 * The members light storybook (#/members/light): a crayon storybook that puts two members sessions
 * into practice. A care note sits above the book; fact flags and sources follow it. Every word,
 * the title included, comes from the sealed members content.
 */

import { useEffect } from 'react';
import { useVault } from '../MembersContext';
import { Flags, MemberNav, Sources } from '../parts';
import { LightBook } from '../light/LightBook';

export function LightPage() {
  const data = useVault().light!;
  useEffect(() => {
    document.title = `${data.title} · Father's House`;
  }, [data.title]);
  return (
    <div className="m-page fl-page lt-page">
      <MemberNav trail={[{ label: data.title }]} />
      <header className="hero m-hero">
        <div className="m-emoji" aria-hidden="true">
          ☀️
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
      <LightBook data={data} />
      <Flags flags={data.flags.map((f) => [f])} />
      <Sources src={data.src} />
    </div>
  );
}
