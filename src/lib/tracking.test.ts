import { beforeEach, describe, expect, it, vi } from 'vitest';
import { config } from './config';
import { __resetTrackingForTests, setConsent, track } from './tracking';
import { captureUtms, getUtms } from './utm';

interface MemoryStore {
  data: Map<string, string>;
  getItem: (k: string) => string | null;
  setItem: (k: string, v: string) => void;
  removeItem: (k: string) => void;
  clear: () => void;
}

function createMemoryStorage(): MemoryStore {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k)! : null),
    setItem: (k, v) => {
      data.set(k, String(v));
    },
    removeItem: (k) => {
      data.delete(k);
    },
    clear: () => data.clear(),
  };
}

describe('Meta Pixel 1183519434622170 e regras de eventos', () => {
  let localStore: MemoryStore;
  let sessionStore: MemoryStore;
  let fbqCalls: unknown[][];

  beforeEach(() => {
    localStore = createMemoryStorage();
    sessionStore = createMemoryStorage();
    fbqCalls = [];

    const mockFbq = Object.assign(
      (...args: unknown[]) => {
        fbqCalls.push(args);
      },
      { disablePushState: false },
    );

    vi.stubGlobal('window', {
      localStorage: localStore,
      sessionStorage: sessionStore,
      location: { search: '?utm_source=meta&utm_campaign=pm10k&fbclid=IwAR999' },
      fbq: mockFbq,
      dataLayer: [],
      dispatchEvent: () => true,
    });
    vi.stubGlobal('document', {
      createElement: () => ({}),
      getElementsByTagName: () => [],
      head: { appendChild: () => {} },
    });

    __resetTrackingForTests();
  });

  it('usa o Pixel ID oficial 1183519434622170, link da Kiwify e bloqueia PageView automático de pushState', () => {
    expect(config.metaPixelId).toBe('1183519434622170');
    expect(config.ticketUrl).toBe('https://pay.kiwify.com.br/HFq7NQO');
    track('PageView', undefined, { once: 'pageview', scope: 'page' });

    expect(fbqCalls[0]).toEqual(['init', '1183519434622170']);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((window as any).fbq.disablePushState).toBe(true);
  });

  it('dispara apenas PageView (track), QuizComplete (trackCustom) e CheckoutClick (trackCustom) com funnel_type=quiz e sem duplicidade', () => {
    track('PageView', undefined, { once: 'pageview', scope: 'page' });
    track('PageView', undefined, { once: 'pageview', scope: 'page' }); // duplicado bloqueado

    track('QuizComplete', undefined, { once: 'quiz_complete', scope: 'session' });
    track('QuizComplete', undefined, { once: 'quiz_complete', scope: 'session' }); // duplicado bloqueado

    track('CheckoutClick', undefined, { once: 'checkout_click', scope: 'session' });
    track('CheckoutClick', undefined, { once: 'checkout_click', scope: 'session' }); // duplicado bloqueado

    // 1 chamada 'init' + 3 eventos únicos = 4 chamadas totais
    expect(fbqCalls).toHaveLength(4);

    expect(fbqCalls[1][0]).toBe('track');
    expect(fbqCalls[1][1]).toBe('PageView');
    expect(fbqCalls[1][2]).toEqual({ funnel_type: 'quiz' });
    expect(fbqCalls[1][3]).toHaveProperty('eventID');

    expect(fbqCalls[2][0]).toBe('trackCustom');
    expect(fbqCalls[2][1]).toBe('QuizComplete');
    expect(fbqCalls[2][2]).toEqual({ funnel_type: 'quiz' });
    expect(fbqCalls[2][3]).toHaveProperty('eventID');

    expect(fbqCalls[3][0]).toBe('trackCustom');
    expect(fbqCalls[3][1]).toBe('CheckoutClick');
    expect(fbqCalls[3][2]).toEqual({ funnel_type: 'quiz' });
    expect(fbqCalls[3][3]).toHaveProperty('eventID');
  });

  it('respeita permissão negada bloqueando eventos e omitindo UTMs/fbclid no redirecionamento', () => {
    expect(captureUtms()).toEqual({
      utm_source: 'meta',
      utm_campaign: 'pm10k',
      fbclid: 'IwAR999',
    });

    setConsent('denied');
    expect(getUtms()).toEqual({});

    fbqCalls.length = 0;
    track('PageView', undefined, { once: 'pageview', scope: 'page' });
    track('QuizComplete', undefined, { once: 'quiz_complete', scope: 'session' });
    track('CheckoutClick', undefined, { once: 'checkout_click', scope: 'session' });

    expect(fbqCalls).toHaveLength(0);
  });
});
