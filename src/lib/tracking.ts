import { config } from './config';
import { loadLocal, loadSession, removeSession, saveLocal, saveSession } from './storage';

/**
 * Integração oficial Meta Pixel (ID 1183519434622170):
 * - Instala o código base oficial do Meta Pixel (fbevents.js) respeitando as permissões de rastreamento.
 * - Desativa o rastreamento automático de pushState/replaceState (disablePushState = true) para impedir PageViews duplicados nas trocas de tela do SPA.
 * - Configura exclusivamente três eventos:
 *   1. PageView      (evento padrão Meta: ao acessar a página do quiz)
 *   2. QuizComplete  (evento personalizado: ao concluir todas as perguntas e visualizar o resultado)
 *   3. CheckoutClick (evento personalizado: ao clicar no botão de reserva/compra rumo ao checkout da Kiwify)
 * - Todos os eventos incluem { funnel_type: 'quiz' } e eventID único, sem enviar respostas do diagnóstico.
 * - O evento Purchase NÃO é disparado aqui (configurado diretamente na Kiwify).
 */

export type TrackEvent = 'PageView' | 'QuizComplete' | 'CheckoutClick';

type Params = Record<string, string | number>;
export type Consent = 'granted' | 'denied';

interface QueuedEvent {
  name: TrackEvent;
  params: Params;
  eventId: string;
}

const CONSENT_KEY = 'pm10k_consent_v1';
const SENT_KEY = 'pm10k_tracked_v2';
export const UTM_STORAGE_KEY = 'pm10k_utms_v1';
export const OPEN_CONSENT_EVENT = 'pm10k:open-consent';
export const CONSENT_CHANGED_EVENT = 'pm10k:consent-changed';

const pageOnce = new Set<string>();
const sessionOnce = new Set<string>();
let pixelReady = false;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FbqFn = ((...args: any[]) => void) & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  callMethod?: (...args: any[]) => void;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
  disablePushState?: boolean;
};

type FbqWindow = Window & { fbq?: FbqFn; _fbq?: FbqFn; dataLayer?: unknown[] };
const w = () => window as FbqWindow;

function uid(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** Código base oficial do Meta Pixel adaptado para carregamento único em SPA. */
function ensurePixel(): void {
  if (pixelReady || !config.metaPixelId || getConsent() === 'denied') return;
  const win = w();

  if (!win.fbq) {
    const n: FbqFn = function (...args: unknown[]) {
      if (n.callMethod) {
        n.callMethod.apply(n, args);
      } else {
        n.queue?.push(args);
      }
    };
    if (!win._fbq) win._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    // Evita PageView automático extra quando o quiz usa history.pushState entre perguntas.
    n.disablePushState = true;
    win.fbq = n;

    const t = document.createElement('script');
    t.async = true;
    t.src = 'https://connect.facebook.net/en_US/fbevents.js';
    const s = document.getElementsByTagName('script')[0];
    if (s?.parentNode) {
      s.parentNode.insertBefore(t, s);
    } else {
      document.head.appendChild(t);
    }
  } else {
    win.fbq.disablePushState = true;
  }

  win.fbq('init', config.metaPixelId);
  pixelReady = true;
}

function send(evt: QueuedEvent): void {
  const win = w();
  (win.dataLayer = win.dataLayer || []).push({
    event: evt.name,
    ...evt.params,
    event_id: evt.eventId,
  });

  if (!pixelReady || !win.fbq) return;

  if (evt.name === 'PageView') {
    win.fbq('track', 'PageView', evt.params, { eventID: evt.eventId });
  } else {
    win.fbq('trackCustom', evt.name, evt.params, { eventID: evt.eventId });
  }
}

export function getConsent(): Consent | null {
  const v = loadLocal<string>(CONSENT_KEY);
  return v === 'granted' || v === 'denied' ? v : null;
}

export function setConsent(value: Consent): void {
  saveLocal(CONSENT_KEY, value);
  if (value === 'granted') {
    ensurePixel();
    if (pixelReady) w().fbq?.('consent', 'grant');
  } else {
    removeSession(UTM_STORAGE_KEY);
    if (pixelReady) w().fbq?.('consent', 'revoke');
  }
  window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
}

export function initTracking(): void {
  if (getConsent() !== 'denied') ensurePixel();
}

export function track(
  name: TrackEvent,
  params?: Params,
  opts?: { once?: string; scope?: 'page' | 'session' },
): void {
  if (getConsent() === 'denied') return;

  if (opts?.once) {
    if (opts.scope === 'page') {
      if (pageOnce.has(opts.once)) return;
      pageOnce.add(opts.once);
    } else {
      if (sessionOnce.has(opts.once)) return;
      const persisted = new Set(loadSession<string[]>(SENT_KEY) ?? []);
      if (persisted.has(opts.once)) {
        sessionOnce.add(opts.once);
        return;
      }
      sessionOnce.add(opts.once);
      persisted.add(opts.once);
      saveSession(SENT_KEY, [...persisted]);
    }
  }

  ensurePixel();
  const payload: Params = {
    funnel_type: 'quiz',
    ...(params ?? {}),
  };
  const evt: QueuedEvent = { name, params: payload, eventId: uid() };
  if (config.isDev) console.info('[tracking]', name, evt.params);
  send(evt);
}

export function openConsentPreferences(): void {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

/** Auxiliar para testes automatizados resetarem estado em memória. */
export function __resetTrackingForTests(): void {
  pageOnce.clear();
  sessionOnce.clear();
  pixelReady = false;
}
