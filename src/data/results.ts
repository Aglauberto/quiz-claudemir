export type ResultKey =
  | 'oferta'
  | 'roteiro'
  | 'organizacao_convite'
  | 'organizacao_retorno'
  | 'estrutura_montada';

export interface ResultContent {
  internalLabel: string;
  title: string;
  phrase: string;
}

/** Frases curtas que retomam a alternativa marcada na Pergunta 1 acima do diagnóstico. */
export const Q1_RECALL_LINES: readonly string[] = [
  'Você fechou uma venda a partir de palestra, aula ou evento nos últimos 3 meses.',
  'Sua última venda a partir de palestra, aula ou evento foi há mais de 3 meses.',
  'Você já tentou vender em palestra, aula ou evento, mas ainda não fechou.',
  'Você ainda não usou palestras, aulas ou eventos para vender.',
];

export const RESULTS: Record<ResultKey, ResultContent> = {
  oferta: {
    internalLabel: 'Oferta',
    title: 'Deixe sua oferta mais clara',
    phrase:
      'Prepare uma resposta para “como você pode me ajudar?”. Use um cliente como exemplo e conte o que você resolveu para ele.',
  },
  roteiro: {
    internalLabel: 'Roteiro',
    title: 'Mostre seu trabalho durante a palestra',
    phrase:
      'Ao ensinar algo que você já fez por um cliente, conte como foi. Quem vive o mesmo problema vai entender por que procurar você.',
  },
  organizacao_convite: {
    internalLabel: 'Organização, foco no convite',
    title: 'Comece pela lista de convidados',
    phrase:
      'Pense em quem vive o problema que você resolve. Escreva o convite usando uma situação que essa pessoa reconheceria na hora.',
  },
  organizacao_retorno: {
    internalLabel: 'Organização, foco no retorno',
    title: 'Combine o próximo passo na saída',
    phrase:
      'Quando alguém demonstrar interesse, aproveite para marcar uma conversa. Assim, vocês saem sabendo quando vão se falar.',
  },
  estrutura_montada: {
    internalLabel: 'Estrutura montada',
    title: 'Descubra o que já funciona',
    phrase:
      'Na próxima palestra, anote quantas pessoas vieram, quantas quiseram conversar e quantas pediram proposta. Compare com a edição seguinte.',
  },
};

/**
 * Orientações para começar destinadas a quem marcou “Nunca usei esse formato para vender” (Q1 = índice 3),
 * sem qualquer referência a uma palestra anterior.
 */
export const FIRST_TIME_RESULTS: Record<ResultKey, ResultContent> = {
  oferta: {
    internalLabel: 'Oferta (início)',
    title: 'Comece definindo sua oferta',
    phrase:
      'Antes de marcar seu primeiro encontro, prepare uma resposta simples para “como você pode me ajudar?”. Use um cliente já atendido como exemplo e conte o que você resolveu para ele.',
  },
  roteiro: {
    internalLabel: 'Roteiro (início)',
    title: 'Comece ligando o conteúdo à oferta',
    phrase:
      'Ao montar sua primeira apresentação, escolha um caso real que você já atendeu, ensine o que fez e faça o convite no final. Quem vive o mesmo problema vai entender por que procurar você.',
  },
  organizacao_convite: {
    internalLabel: 'Organização, foco no convite (início)',
    title: 'Comece pela lista de convidados',
    phrase:
      'Para o seu primeiro encontro, convide um grupo enxuto de pessoas que vivem o problema que você resolve. Escreva o convite usando uma situação que elas reconheceriam na hora.',
  },
  organizacao_retorno: {
    internalLabel: 'Organização, foco no retorno (início)',
    title: 'Comece combinando o próximo passo',
    phrase:
      'No seu primeiro encontro, quando alguém disser que quer saber mais, já deixe uma conversa marcada com data definida. Assim, vocês saem sabendo quando vão se falar.',
  },
  estrutura_montada: {
    internalLabel: 'Primeiro encontro (início)',
    title: 'Tire seu primeiro encontro do papel',
    phrase:
      'Escolha um único serviço para apresentar, convide um grupo pequeno de possíveis clientes e anote quantas pessoas participaram, quantas quiseram conversar e quantas pediram proposta.',
  },
};

export function resolveResultContent(resultKey: ResultKey, isFirstTime: boolean): ResultContent {
  return isFirstTime ? FIRST_TIME_RESULTS[resultKey] : RESULTS[resultKey];
}
