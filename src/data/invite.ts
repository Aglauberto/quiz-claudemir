export type TicketMode = 'cortesia' | 'pago';

export interface TicketDisplay {
  effectiveMode: TicketMode;
  ticketLine?: string;
  ctaLabel: string;
  secondaryCtaLabel: string;
  numericPrice?: number;
}

export interface InvitePillar {
  key: 'palestra' | 'oferta' | 'oportunidades';
  label: string;
  text: string;
}

export const INVITE = {
  headline: 'Seu próximo passo para ganhar dinheiro com palestras.',
  title: 'Workshop presencial Palestra Magnética 10K',
  description:
    'Uma manhã prática com Claudemir Santos para transformar seu conhecimento em uma palestra que gera oportunidades de venda.',
  pillars: [
    {
      key: 'palestra',
      label: 'Palestra:',
      text: 'organize seu conteúdo.',
    },
    {
      key: 'oferta',
      label: 'Oferta:',
      text: 'apresente seus serviços com clareza.',
    },
    {
      key: 'oportunidades',
      label: 'Oportunidades:',
      text: 'aprenda a planejar seu próprio evento e reunir possíveis clientes.',
    },
  ] as readonly InvitePillar[],
  dateTime: '12/12/2026 · 8h às 12h',
  location: 'Vila Olímpia, São Paulo',
  certificate: {
    badge: 'Adicional exclusivo incluso',
    title: 'Certificado de Palestrante · 4 horas',
    description:
      'Todos os participantes recebem certificado de 4 horas como palestrante para comprovar a formação e fortalecer sua autoridade profissional.',
    speakerNote: 'Inclui certificado de 4 horas de palestrante para quem participar.',
  },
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
 * Resolve a condição comercial confirmada.
 * Padrão atual do workshop: Ingresso pago de R$ 67 ("Garantir meu ingresso por R$ 67").
 */
export function resolveTicketDisplay(mode: string, rawPrice: string): TicketDisplay {
  const normalizedMode = mode.trim().toLowerCase();
  const cleanPrice = cleanPriceText(rawPrice);

  if (normalizedMode === 'cortesia') {
    return {
      effectiveMode: 'cortesia',
      ctaLabel: 'Reservar meu ingresso',
      secondaryCtaLabel: 'Reservar meu ingresso',
    };
  }

  const effectivePrice = cleanPrice.length > 0 && !cleanPrice.includes('[') ? cleanPrice : '67';

  return {
    effectiveMode: 'pago',
    ticketLine: `Ingresso: R$ ${effectivePrice}`,
    ctaLabel: `Garantir meu ingresso por R$ ${effectivePrice}`,
    secondaryCtaLabel: `Garantir meu ingresso por R$ ${effectivePrice}`,
    numericPrice: parseBrlAmount(effectivePrice),
  };
}
