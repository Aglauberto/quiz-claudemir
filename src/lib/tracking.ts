import { config } from './config';
import { loadLocal, loadSession, saveLocal, saveSession } from './storage';

/**
 * Rastreamento de funil (Meta Pixel + window.dataLayer):
 * - Acompanha o avanço entre perguntas (QuizStart + QuizQuestionAnswered 1..6 + QuizComplete),
 *   a visualização do resultado (QuizResultViewed), o clique no ingresso (TicketClick -> InitiateCheckout)
 *   e, se a plataforma informar via URL de retorno, a inscrição concluída (RegistrationComplete -> CompleteRegistration).
 * - Nenhum texto de resposta individual ou dado pessoal é enviado.
 * - Eventos financeiros de compra paga (Purchase) devem vir exclusivamente da plataforma de checkout/CAPI.
 */

export type TrackEvent =
  | 'PageView'
  | 'QuizStart'
  | 'QuizQuestionAnswered'
  | 'QuizMidpoint'
  | 'QuizComplete'
  | 'QuizResultViewed'
  | 'TicketClick'
  | 'RegistrationComplete';

type Params = Record<string, string | number>;
type Consent = 'granted' | 'denied';

interface QueuedEvent {
  name: TrackEvent;
  params: Params;
  eventId: string;
}

const CONSENT_KEY = 'pm10k_consent_v1';
const SENT_KEY = 'pm10k_tracked_v1';
export const OPEN_CONSENT_EVENT = 'pm10k:open-consent';

/** Mapeamento para eventos padrão da Meta; os demais disparam via trackCustom. */
const META_STANDARD: Partial<Record<TrackEvent, string>> = {
  PageView: 'PageView',
  TicketClick: 'InitiateCheckout',
  RegistrationComplete: 'CompleteRegistration',
};

const pageOnce = new Set<string>();
let pixelReady = false;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FbqWindow = Window & { fbq?: any; _fbq?: any; dataLayer?: unknown[] };
const w = () => window as FbqWindow;

function uid(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function ensurePixel(): void {
  if (pixelReady || !config.metaPixelId) return;
  const win = w();
  if (!win.fbq) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const n: any = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args);
      else n.queue.push(args);
    };
    win.fbq = n;
    if (!win._fbq) win._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    const first = document.getElementsByTagName('script')[0];
    if (first?.parentNode) first.parentNode.insertBefore(s, first);
    else document.head.appendChild(s);
  }
  win.fbq('init', config.metaPixelId);
  pixelReady = true;
}

function send(evt: QueuedEvent): void {
  const win = w();
  (win.dataLayer = win.dataLayer || []).push({ event: evt.name, ...evt.params, event_id: evt.eventId });
  if (!pixelReady || !win.fbq) return;
  const standard = META_STANDARD[evt.name];
  if (standard) win.fbq('track', standard, evt.params, { eventID: evt.eventId });
  else win.fbq('trackCustom', evt.name, evt.params, { eventID: evt.eventId });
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
  } else if (pixelReady) {
    w().fbq?.('consent', 'revoke');
  }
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
      const sent = new Set(loadSession<string[]>(SENT_KEY) ?? []);
      if (sent.has(opts.once)) return;
      sent.add(opts.once);
      saveSession(SENT_KEY, [...sent]);
    }
  }

  ensurePixel();
  const evt: QueuedEvent = { name, params: params ?? {}, eventId: uid() };
  if (config.isDev) console.info('[tracking]', name, evt.params);
  send(evt);
}

export function openConsentPreferences(): void {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}
