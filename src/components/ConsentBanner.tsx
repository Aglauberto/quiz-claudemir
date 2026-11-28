import { useEffect, useState } from 'react';
import { config } from '../lib/config';
import { OPEN_CONSENT_EVENT, setConsent } from '../lib/tracking';

export function ConsentBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, handler);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, handler);
  }, []);

  if (!open || !config.metaPixelId) return null;

  const choose = (value: 'granted' | 'denied') => {
    setConsent(value);
    setOpen(false);
  };

  return (
    <div className="consent" role="region" aria-label="Preferências de cookies">
      <p>
        Usamos o Meta Pixel para medir o avanço e o desempenho dos anúncios. O texto das suas respostas não é enviado.{' '}
        <a href={config.privacyUrl}>Saiba mais</a>
      </p>
      <div className="consent-actions">
        <button type="button" className="btn btn-ghost" onClick={() => choose('denied')}>
          Desativar cookies
        </button>
        <button type="button" className="btn btn-primary" onClick={() => choose('granted')}>
          Manter ativos
        </button>
      </div>
    </div>
  );
}
