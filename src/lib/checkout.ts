export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
export type UtmKey = (typeof UTM_KEYS)[number];
export type Utms = Partial<Record<UtmKey, string>>;

const FICTITIOUS_HOSTS = /(^|\.)(example\.(com|org|net)|exemplo\.com(\.br)?|localhost)$/i;

export function parseUtms(search: string): Utms {
  const params = new URLSearchParams(search);
  const out: Utms = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key)?.trim();
    if (value) out[key] = value.slice(0, 250);
  }
  return out;
}

/** Retorna a URL normalizada se for um link real válido; caso contrário, null. */
export function validateTicketUrl(raw: string | undefined | null, allowHttp = false): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    const okProtocol = url.protocol === 'https:' || (allowHttp && url.protocol === 'http:');
    if (!okProtocol) return null;
    if (!allowHttp && FICTITIOUS_HOSTS.test(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * Acrescenta as UTMs capturadas à URL da plataforma sem sobrescrever parâmetros
 * já existentes e preservando caminho e #hash.
 */
export function buildTicketUrl(base: string, utms: Utms): string {
  const url = new URL(base);
  for (const key of UTM_KEYS) {
    const value = utms[key];
    if (value && !url.searchParams.has(key)) url.searchParams.set(key, value);
  }
  return url.toString();
}

/**
 * Verifica se a plataforma externa redirecionou de volta informando inscrição concluída
 * (ex.: ?inscricao=confirmada, ?inscricao=concluida, ?registration=complete ou #inscricao-confirmada).
 */
export function hasRegistrationConfirmationSignal(search: string, hash = ''): boolean {
  const params = new URLSearchParams(search);
  const inscricao = params.get('inscricao')?.trim().toLowerCase();
  const registration = params.get('registration')?.trim().toLowerCase();
  const normalizedHash = hash.replace(/^#/, '').trim().toLowerCase();

  return (
    inscricao === 'confirmada' ||
    inscricao === 'concluida' ||
    inscricao === '1' ||
    registration === 'complete' ||
    registration === 'confirmed' ||
    normalizedHash === 'inscricao-confirmada' ||
    normalizedHash === 'inscricao-concluida'
  );
}
