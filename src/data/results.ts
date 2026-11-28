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

/** Retomada curta da opção marcada na pergunta 1, exibida acima do diagnóstico. */
export const Q1_RECALL_LINES: readonly string[] = [
  'Na sua última palestra, você recebeu elogios.',
  'Na sua última palestra, você trocou contatos.',
  'Na sua última palestra, você marcou uma conversa.',
  'Na sua última palestra, você recebeu um pedido de proposta.',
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
