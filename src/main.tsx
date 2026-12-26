/** Entry point. Styles are bundled by Vite; all words come from content/. */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import '../assets/css/tokens.css';
import '../assets/css/base.css';
import '../assets/css/components.css';
import '../assets/css/session.css';
import '../assets/css/drawn.css';
import '../assets/css/witnesses.css';
import '../assets/css/account.css';

const el = document.getElementById('root');
if (!el) throw new Error('Missing #root element');
createRoot(el).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
