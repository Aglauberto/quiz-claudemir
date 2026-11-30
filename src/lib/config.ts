import { resolveTicketDisplay } from '../data/invite';
import { validateTicketUrl } from './checkout';

const env = import.meta.env;
const clean = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

const pixelId = clean(env.VITE_META_PIXEL_ID);
const rawTicketUrl = clean(env.VITE_TICKET_URL) || clean(env.VITE_CHECKOUT_URL);
const ticketDisplay = resolveTicketDisplay(
  clean(env.VITE_TICKET_MODE) || 'pago',
  clean(env.VITE_TICKET_PRICE) || '67',
);

/** Configuração do quiz e do workshop, sobrescrevível via variáveis VITE_*. */
export const config = {
  ticketUrl: validateTicketUrl(rawTicketUrl, Boolean(env.DEV)),
  ticket: ticketDisplay,
  metaPixelId: /^\d{5,20}$/.test(pixelId) ? pixelId : '',
  sendResultTheme: clean(env.VITE_SEND_RESULT_THEME).toLowerCase() === 'true',
  privacyUrl: clean(env.VITE_PRIVACY_URL) || '/privacidade.html',
  logoUrl: clean(env.VITE_BRAND_LOGO_URL),
  isDev: Boolean(env.DEV),
};
