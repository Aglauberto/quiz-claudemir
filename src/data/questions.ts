export interface Question {
  id: string;
  intro?: string;
  title: string;
  highlight?: string;
  options: readonly string[];
}

export const INSIGHT_SCREEN = {
  title: 'E se o problema começar antes da palestra?',
  body: 'Imagine uma sala com 40 pessoas. Só 4 vivem o problema que seu serviço resolve. Mesmo que as 40 gostem da palestra, sua oferta faz sentido para poucas delas. A venda começa na escolha de quem você convida.',
  ctaLabel: 'Continuar',
} as const;

export const QUESTIONS: readonly Question[] = [
  {
    id: 'q1',
    intro:
      'Faça o diagnóstico e descubra qual é o gargalo que está travando o seu crescimento profissional.',
    title: 'Quando foi a última vez que você fechou uma venda a partir de uma palestra, aula ou evento?',
    options: [
      'Nos últimos 3 meses.',
      'Há mais de 3 meses.',
      'Já tentei vender assim, mas ainda não fechei.',
      'Nunca usei esse formato para vender.',
    ],
  },
  {
    id: 'q2',
    title:
      'Imagine que, no fim de uma aula sua, alguém diga: “Tenho esse problema. Como você pode me ajudar?” O que você responderia?',
    highlight: '“Tenho esse problema. Como você pode me ajudar?”',
    options: [
      'Precisaria pensar no que oferecer.',
      'Falaria dos serviços que ofereço.',
      'Indicaria um serviço e explicaria como ele ajudaria naquele caso.',
    ],
  },
  {
    id: 'q3',
    title: 'Você tem 30 minutos para falar com possíveis clientes. Em que momento apresentaria sua oferta?',
    options: [
      'Esperaria alguém perguntar pelo meu serviço.',
      'Falaria do serviço no último slide.',
      'Mostraria um caso durante a apresentação e faria o convite no final.',
    ],
  },
  {
    id: 'q4',
    title: 'Se você organizasse um encontro para vender seu serviço, quem receberia o primeiro convite?',
    options: [
      'O maior número de pessoas que eu conseguisse chamar.',
      'Quem já me acompanha e costuma participar.',
      'Quem está tentando resolver o problema que eu atendo.',
    ],
  },
  {
    id: 'q5',
    title: 'No fim do encontro, alguém diz: “Gostei, quero saber mais”. Como você encerraria essa conversa?',
    options: [
      'Deixaria meu contato e esperaria a pessoa chamar.',
      'Pegaria o contato para mandar uma mensagem depois.',
      'Combinaria com ela o próximo passo e uma data.',
    ],
  },
  {
    id: 'q6',
    title: 'Se você fosse vender em uma palestra ou evento amanhã, qual parte daria mais trabalho?',
    options: [
      'Explicar por que vale a pena contratar meu serviço.',
      'Passar do conteúdo para a oferta de um jeito natural.',
      'Reunir possíveis clientes e retomar as conversas depois.',
      'Já faço essas etapas. Quero entender onde perco vendas.',
    ],
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;
