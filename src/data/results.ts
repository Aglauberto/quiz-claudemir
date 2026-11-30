export type ResultKey = 'estrutura' | 'oportunidades' | 'valorizacao' | 'conversao';

export interface ResultContent {
  internalLabel: string;
  title: string;
  /** Parágrafos curtos com marcações **negrito** e ==destaque colorido== para leitura fluida. */
  paragraphs: readonly string[];
}

/** Frases curtas que retomam o momento atual marcado na Pergunta 1 acima do diagnóstico. */
export const Q1_RECALL_LINES: readonly string[] = [
  'Você quer começar no palco, mas ainda não fez sua primeira palestra.',
  'Você já palestrou, mas ainda não foi pago por isso.',
  'Você já recebe para palestrar, mas busca contratações mais frequentes.',
  'Você já tem contratações e quer ampliar os resultados das suas palestras.',
];

export const RESULTS: Record<ResultKey, ResultContent> = {
  estrutura: {
    internalLabel: 'Estrutura da palestra',
    title: 'Transforme seu conhecimento em uma palestra pronta para ser contratada',
    paragraphs: [
      'Seu principal desafio hoje é organizar o que você já sabe em um **roteiro claro**, com promessa definida, começo, meio e fechamento estratégico.',
      'Com a **palestra estruturada no papel**, você ganha segurança para dar o próximo passo e ==gerar retorno financeiro com suas apresentações==.',
    ],
  },
  oportunidades: {
    internalLabel: 'Geração de oportunidades',
    title: 'Crie oportunidades reais para palestrar sem depender só de convites',
    paragraphs: [
      'Dominar o conteúdo não basta quando o mercado ainda **conhece pouco o seu trabalho** no palco.',
      'Ao estruturar uma **palestra atrativa** e aprender a organizar seus próprios encontros para reunir possíveis clientes e contratantes, você passa a ==abrir portas de forma previsível==.',
    ],
  },
  valorizacao: {
    internalLabel: 'Posicionamento e remuneração',
    title: 'Transforme elogios em contratações mais frequentes e bem pagas',
    paragraphs: [
      'Quando sua entrega gera admiração mas **pouca remuneração**, o ajuste está em posicionar o valor do que você resolve com uma proposta comercial clara.',
      'Alinhar **conteúdo, oferta e negociação** ajuda você a aumentar a frequência de convites e ==elevar sua renda com palestras==.',
    ],
  },
  conversao: {
    internalLabel: 'Vendas pelo palco',
    title: 'Use suas palestras para vender mentorias, consultorias ou treinamentos',
    paragraphs: [
      'Para multiplicar o retorno de cada apresentação, o segredo está na **passagem natural** entre o conteúdo que você ensina e a sua oferta.',
      'Quando o roteiro prepara o público e define um **próximo passo claro**, o interesse da plateia se converte em ==vendas reais dos seus serviços==.',
    ],
  },
};

export function resolveResultContent(resultKey: ResultKey): ResultContent {
  return RESULTS[resultKey];
}
