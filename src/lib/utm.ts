import { parseUtms, type Utms } from './checkout';
import { loadSession, removeSession, saveSession } from './storage';
import { getConsent, UTM_STORAGE_KEY } from './tracking';

/**
 * Captura parâmetros UTM e fbclid da URL de entrada e guarda na sessão,
 * respeitando as permissões de rastreamento do visitante.
 */
export function captureUtms(): Utms {
  if (getConsent() === 'denied') {
    removeSession(UTM_STORAGE_KEY);
    return {};
  }
  const fromUrl = parseUtms(window.location.search);
  if (Object.keys(fromUrl).length > 0) {
    saveSession(UTM_STORAGE_KEY, fromUrl);
    return fromUrl;
  }
  return getUtms();
}

export function getUtms(): Utms {
  if (getConsent() === 'denied') return {};
  return loadSession<Utms>(UTM_STORAGE_KEY) ?? {};
}
