/** The teaching cards: a short summary and his words, with the video moment. Side pages can show them as a path. */

import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { QuoteBlock } from '../../components/QuoteBlock';
import { RichText } from '../glossary/GlossaryContext';
import { CardPath } from './CardPath';

export function CardsSection() {
  const stage = useStage();
  const cfg = stage.page.sections.cards;
  if (cfg?.style === 'path') return <CardPath cfg={cfg} />;
  return (
    <Section heading={cfg?.heading ?? ''} lead={cfg?.lead}>
      {stage.cards.map((c) => (
        <article className="card" key={c.title}>
          <h3>{c.title}</h3>
          <p>
            <RichText text={c.summary} />
          </p>
          <QuoteBlock quote={c.quote} size="sm" />
        </article>
      ))}
    </Section>
  );
}
