export interface Question {
  id: string;
  title: string;
  insightAbove?: string;
  options: readonly string[];
}

export const QUESTIONS: readonly Question[] = [
  {
    id: 'q1',
    title: 'O que aconteceu depois da sua última palestra?',
    options: [
      'Recebi elogios.',
      'Troquei contatos.',
      'Marquei uma conversa.',
      'Recebi um pedido de proposta.',
    ],
  },
  {
    id: 'q2',
    title: 'Se alguém pergunta “como você pode me ajudar?”, o que você diz?',
    options: [
      'Ainda improviso na hora.',
      'Falo dos serviços que ofereço.',
      'Explico qual problema resolvo e como.',
    ],
  },
  {
    id: 'q3',
    title: 'Quando a plateia descobre que pode contratar você?',
    options: [
      'Só se alguém perguntar.',
      'No último slide, junto com meu contato.',
      'Durante a palestra, quando mostro um caso.',
    ],
  },
  {
    id: 'q4',
    insightAbove:
      'Imagine que 10 pessoas pediram seu contato e só 2 marcaram uma conversa. Vale olhar para dois pontos: quem você convidou e o que combinou com quem se interessou.',
    title: 'Quem você convidaria para sua próxima palestra?',
    options: [
      'Quem puder vir.',
      'Quem já acompanha meu trabalho.',
      'Quem tem o problema que eu resolvo.',
    ],
  },
  {
    id: 'q5',
    title: 'Alguém diz “tenho interesse”. Como a conversa termina?',
    options: [
      'Deixo meu contato e espero.',
      'Digo que vou chamar depois.',
      'Combinamos o que fazer e quando.',
    ],
  },
  {
    id: 'q6',
    title: 'O que você quer acertar na próxima palestra?',
    options: [
      'Explicar melhor o que vendo.',
      'Fazer o convite durante a palestra.',
      'Atrair o público e retomar os contatos.',
      'Revisar o plano inteiro.',
    ],
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;
