export type TicketMode = 'cortesia' | 'pago';

export interface TicketDisplay {
  effectiveMode: TicketMode;
  ticketLine: string;
  ctaLabel: string;
  numericPrice?: number;
}

export const INVITE = {
  title: 'Workshop presencial Palestra Magnética 10K',
  description:
    'Em quatro horas com Claudemir Santos, você estrutura sua oferta de mentoria, consultoria ou treinamento, escreve o roteiro da sua palestra e planeja seu próximo evento.',
  dateTime: '12 de dezembro de 2026 · 8h às 12h',
  location: 'Vila Olímpia, São Paulo',
} as const;

function cleanPriceText(raw: string): string {
  return raw.replace(/^R\$\s*/i, '').trim();
}

function parseBrlAmount(cleanPrice: string): number | undefined {
  const normalized = cleanPrice.replace(/\./g, '').replace(',', '.');
  const num = Number(normalized);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

/**
 * Resolve exclusivamente a condição comercial confirmada.
 * Se "pago" for selecionado sem preço preenchido, mantém cortesia para nunca exibir placeholder ao público.
 */
export function resolveTicketDisplay(mode: string, rawPrice: string): TicketDisplay {
  const normalizedMode = mode.trim().toLowerCase();
  const cleanPrice = cleanPriceText(rawPrice);

  if (normalizedMode === 'pago' && cleanPrice.length > 0 && !cleanPrice.includes('[')) {
    return {
      effectiveMode: 'pago',
      ticketLine: `Ingresso presencial · R$ ${cleanPrice}`,
      ctaLabel: 'Comprar meu ingresso',
      numericPrice: parseBrlAmount(cleanPrice),
    };
  }

  return {
    effectiveMode: 'cortesia',
    ticketLine: 'Participação cortesia para convidados',
    ctaLabel: 'Reservar meu ingresso',
  };
}
