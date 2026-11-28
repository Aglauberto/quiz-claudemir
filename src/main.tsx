import '@fontsource-variable/inter';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { config } from './lib/config';
import { initTracking } from './lib/tracking';
import { captureUtms } from './lib/utm';
import './styles.css';

captureUtms();
initTracking();

if (config.isDev && !config.ticketUrl) {
  console.warn(
    '[quiz-claudemir] VITE_TICKET_URL ainda não configurado. Preencha o link real da plataforma no .env antes de publicar.',
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
