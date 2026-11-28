import { parseUtms, type Utms } from './checkout';
import { loadSession, saveSession } from './storage';

const UTM_KEY = 'pm10k_utms_v1';

/** Captura UTMs da URL de entrada e guarda na sessão (novas UTMs substituem as anteriores). */
export function captureUtms(): Utms {
  const fromUrl = parseUtms(window.location.search);
  if (Object.keys(fromUrl).length > 0) {
    saveSession(UTM_KEY, fromUrl);
    return fromUrl;
  }
  return getUtms();
}

export function getUtms(): Utms {
  return loadSession<Utms>(UTM_KEY) ?? {};
}
