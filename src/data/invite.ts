export type TicketMode = 'cortesia' | 'pago';

export interface TicketDisplay {
  effectiveMode: TicketMode;
  ticketLine: string;
  ctaLabel: string;
  secondaryCtaLabel: string;
  numericPrice?: number;
}

export interface InvitePillar {
  key: 'oferta' | 'roteiro' | 'evento';
  label: string;
  text: string;
}

export const INVITE = {
  headline: 'Seu próximo passo está aqui',
  title: 'Workshop presencial Palestra Magnética 10K',
  description:
    'Quero te convidar para uma manhã de prática comigo. Vamos pegar a mentoria, a consultoria ou o treinamento que você quer vender e montar uma palestra em que o público entenda como contratar você.',
  pillars: [
    {
      key: 'oferta',
      label: 'Oferta',
      text: 'Defina o que você vai vender e para quem.',
    },
    {
      key: 'roteiro',
      label: 'Roteiro',
      text: 'Escreva como passar do conteúdo para o convite de compra.',
    },
    {
      key: 'evento',
      label: 'Plano do evento',
      text: 'Escolha quem convidar e como retomar a conversa com os interessados.',
    },
  ] as readonly InvitePillar[],
  dateTime: '12 de dezembro de 2026, das 8h às 12h',
  location: 'Vila Olímpia, São Paulo',
  speaker: {
    heading: 'Quem vai conduzir o workshop?',
    photoUrl: '/claudemir-santos.jpg',
    photoAlt: 'Claudemir Santos',
    bio: 'Sou Claudemir Santos, da Power Treinamentos e Palestras. Criei o método Palestra Magnética 10K com meu sócio Fernando Zanatta. Nesse encontro, vou te ajudar a colocar no papel o que dizer, em que momento apresentar sua oferta e qual próximo passo propor a quem demonstrar interesse.',
  },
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
 * Padrão atual: cortesia para convidados.
 */
export function resolveTicketDisplay(mode: string, rawPrice: string): TicketDisplay {
  const normalizedMode = mode.trim().toLowerCase();
  const cleanPrice = cleanPriceText(rawPrice);

  if (normalizedMode === 'pago' && cleanPrice.length > 0 && !cleanPrice.includes('[')) {
    return {
      effectiveMode: 'pago',
      ticketLine: `Ingresso presencial · R$ ${cleanPrice}`,
      ctaLabel: 'Comprar meu ingresso →',
      secondaryCtaLabel: 'Comprar meu ingresso',
      numericPrice: parseBrlAmount(cleanPrice),
    };
  }

  return {
    effectiveMode: 'cortesia',
    ticketLine: 'Participação cortesia para convidados',
    ctaLabel: 'Reservar meu ingresso cortesia →',
    secondaryCtaLabel: 'Reservar meu ingresso cortesia',
  };
}
