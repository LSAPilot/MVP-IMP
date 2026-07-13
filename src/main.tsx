// Muss als allererstes laufen: stellt `Buffer` für gray-matter bereit.
import './lib/polyfills';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Ebene 1 – Content/Editorial (Serif)
import '@fontsource/source-serif-4/400.css';
import '@fontsource/source-serif-4/400-italic.css';
import '@fontsource/source-serif-4/600.css';
import '@fontsource/source-serif-4/700.css';
// Ebene 2 – Tool/Interface (Sans)
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';

import './styles/globals.css';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root-Element #root nicht gefunden.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
