import { config } from '../lib/config';
import { openConsentPreferences } from '../lib/tracking';

export function Footer() {
  return (
    <footer className="site-footer">
      <p>
        <a href={config.privacyUrl}>Política de privacidade</a>
        {config.metaPixelId && (
          <>
            {' · '}
            <button type="button" className="link-btn inline" onClick={openConsentPreferences}>
              Preferências de cookies
            </button>
          </>
        )}
      </p>
    </footer>
  );
}
