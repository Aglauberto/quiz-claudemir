export interface Question {
  id: string;
  title: string;
  subtitle?: string;
  submitLabel?: string;
  options: readonly string[];
}

export const INTRO_SCREEN = {
  title: 'O que falta para você transformar seu conhecimento em palestras que geram renda?',
  titleAccent: 'palestras que geram renda?',
  subtitle: 'Responda 4 perguntas e identifique seu principal desafio para avançar como palestrante.',
  ctaLabel: 'Começar diagnóstico',
} as const;

export const INSIGHT_SCREEN = {
  titlePrefix: 'No mercado de palestras, ',
  titleAccent: 'saber muito não basta',
  titleSuffix: ' para ser contratado.',
  legendMuted: 'Têm ótimo conteúdo',
  legendActive: 'Sabem posicionar e vender',
  punchline:
    'Quando você une palestra estruturada e oferta clara, seu conhecimento passa a gerar renda.',
  ctaLabel: 'Continuar',
} as const;

export const QUESTIONS: readonly Question[] = [
  {
    id: 'q1',
    title: 'Qual destas situações melhor descreve seu momento com as palestras?',
    options: [
      'Quero começar, mas ainda não fiz minha primeira palestra.',
      'Já palestrei, mas ainda não fui pago por isso.',
      'Já recebo para palestrar, mas faltam contratações frequentes.',
      'Já tenho contratações e quero ampliar meus resultados.',
    ],
  },
  {
    id: 'q2',
    title: 'Hoje, qual é sua maior dificuldade para ganhar dinheiro com palestras?',
    subtitle: 'Selecione a principal.',
    options: [
      'Organizar meu conhecimento em uma palestra que as pessoas queiram contratar.',
      'Encontrar quem contrata e conseguir oportunidades para palestrar.',
      'Saber quanto cobrar e negociar sem desvalorizar meu trabalho.',
      'Transformar o interesse do público em vendas dos meus serviços.',
    ],
  },
  {
    id: 'q3',
    title: 'Pensando no seu momento com as palestras, o que mais incomoda você hoje?',
    subtitle: 'Selecione a principal.',
    options: [
      'Ter conhecimento para compartilhar, mas não saber como começar.',
      'Ver oportunidades passarem porque meu trabalho ainda é pouco conhecido.',
      'Sentir que meu conhecimento é valorizado nos elogios, mas pouco na remuneração.',
      'Investir tempo em apresentações que ainda não trazem o retorno que eu busco.',
    ],
  },
  {
    id: 'q4',
    title: 'Qual resultado você mais quer conquistar com suas palestras?',
    subtitle: 'Selecione o principal.',
    submitLabel: 'Ver meu resultado',
    options: [
      'Conseguir minha primeira contratação como palestrante.',
      'Ser reconhecido na minha área e receber mais convites.',
      'Ter mais frequência de contratações e aumentar minha renda.',
      'Vender meus treinamentos, mentorias ou consultorias pelo palco.',
    ],
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;
