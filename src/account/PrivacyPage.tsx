/** #/privacy: what accounts store, who can see it, and how to delete it. Words come from content/site.json. */

import { useApp } from '../app/AppContext';

export default function PrivacyPage() {
  const { site } = useApp();
  const copy = site.privacy;
  if (!copy) return null;
  return (
    <div className="card account-page">
      <h1>{copy.title}</h1>
      <p className="small">{copy.updated}</p>
      {copy.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          <ul>
            {s.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
