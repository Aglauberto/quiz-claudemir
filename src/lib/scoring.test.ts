import { describe, expect, it } from 'vitest';
import { resolveTicketDisplay } from '../data/invite';
import { Q1_RECALL_LINES, RESULTS } from '../data/results';
import { diagnose, isComplete, isValidAnswerForQuestion, optionPoints } from './scoring';

describe('pontuação e regras internas do Quiz do Claudemir', () => {
  it('mapeia os pontos das perguntas 2 a 5 (1ª=2, 2ª=1, 3ª=0)', () => {
    expect(optionPoints(0)).toBe(2);
    expect(optionPoints(1)).toBe(1);
    expect(optionPoints(2)).toBe(0);
  });

  it('valida quantidade de opções específica de cada pergunta (4 em Q1/Q6, 3 em Q2..Q5)', () => {
    expect(isValidAnswerForQuestion(0, 3)).toBe(true);
    expect(isValidAnswerForQuestion(0, 4)).toBe(false);
    expect(isValidAnswerForQuestion(1, 2)).toBe(true);
    expect(isValidAnswerForQuestion(1, 3)).toBe(false);
    expect(isValidAnswerForQuestion(5, 3)).toBe(true);
    expect(isComplete([0, 2, 2, 2, 2, 3])).toBe(true);
    expect(isComplete([0, 3, 2, 2, 2, 3])).toBe(false);
  });

  it('retoma exatamente a opção escolhida na pergunta 1 acima do diagnóstico', () => {
    expect(diagnose([0, 0, 2, 2, 2, 0]).recallLine).toBe('Na sua última palestra, você recebeu elogios.');
    expect(diagnose([1, 0, 2, 2, 2, 0]).recallLine).toBe('Na sua última palestra, você trocou contatos.');
    expect(diagnose([2, 0, 2, 2, 2, 0]).recallLine).toBe('Na sua última palestra, você marcou uma conversa.');
    expect(diagnose([3, 0, 2, 2, 2, 0]).recallLine).toBe(
      'Na sua última palestra, você recebeu um pedido de proposta.',
    );
    expect(Q1_RECALL_LINES).toHaveLength(4);
  });

  it('exibe "Estrutura montada" quando todas as notas (Q2..Q5) forem zero', () => {
    const res = diagnose([3, 2, 2, 2, 2, 0]);
    expect(res.scores).toEqual({ oferta: 0, roteiro: 0, organizacao: 0 });
    expect(res.resultKey).toBe('estrutura_montada');
    expect(RESULTS[res.resultKey].title).toBe('Descubra o que já funciona');
  });

  it('escolhe o tema com maior nota isolada (Oferta, Roteiro ou Organização)', () => {
    // Oferta = 2, Roteiro = 1, Organização = (1 + 0)/2 = 0.5
    expect(diagnose([1, 0, 1, 1, 2, 2]).resultKey).toBe('oferta');

    // Oferta = 1, Roteiro = 2, Organização = (2 + 1)/2 = 1.5
    expect(diagnose([1, 1, 0, 0, 1, 0]).resultKey).toBe('roteiro');

    // Oferta = 1, Roteiro = 1, Organização = (2 + 2)/2 = 2 -> Q4=2, Q5=2 (Q4 não > Q5 => retorno)
    expect(diagnose([1, 1, 1, 0, 0, 0]).resultKey).toBe('organizacao_retorno');
  });

  it('quando Organização vence, diferencia foco no convite (Q4 > Q5) de foco no retorno (Q4 <= Q5)', () => {
    // Oferta = 0, Roteiro = 0, Q4 = 2, Q5 = 1 => Organização = 1.5, Q4 > Q5 => convite
    const convite = diagnose([0, 2, 2, 0, 1, 3]);
    expect(convite.scores.organizacao).toBe(1.5);
    expect(convite.resultKey).toBe('organizacao_convite');
    expect(RESULTS[convite.resultKey].title).toBe('Comece pela lista de convidados');

    // Oferta = 0, Roteiro = 0, Q4 = 1, Q5 = 2 => Organização = 1.5, Q4 < Q5 => retorno
    const retornoMenor = diagnose([0, 2, 2, 1, 0, 3]);
    expect(retornoMenor.resultKey).toBe('organizacao_retorno');
    expect(RESULTS[retornoMenor.resultKey].title).toBe('Combine o próximo passo na saída');

    // Oferta = 0, Roteiro = 0, Q4 = 1, Q5 = 1 => Organização = 1.0, Q4 == Q5 => retorno
    const retornoIgual = diagnose([0, 2, 2, 1, 1, 3]);
    expect(retornoIgual.resultKey).toBe('organizacao_retorno');
  });

  it('desempata usando a preferência da pergunta 6 quando ela está entre os temas empatados', () => {
    // Empate triplo em 2: Oferta=2, Roteiro=2, Organização=(2+2)/2=2
    expect(diagnose([0, 0, 0, 0, 0, 0]).resultKey).toBe('oferta');
    expect(diagnose([0, 0, 0, 0, 0, 1]).resultKey).toBe('roteiro');
    expect(diagnose([0, 0, 0, 0, 0, 2]).resultKey).toBe('organizacao_retorno');

    // Empate em 1.0 entre Roteiro (1) e Organização ((2+0)/2 = 1), Oferta = 0
    // Q6 escolhe Organização (opção 2) e Q4(2) > Q5(0) => organizacao_convite
    expect(diagnose([0, 2, 1, 0, 2, 2]).resultKey).toBe('organizacao_convite');
  });

  it('usa a ordem oferta -> roteiro -> organização quando o empate persiste', () => {
    // Empate entre Oferta (2) e Roteiro (2), Organização (0), mas Q6 escolhe Organização (fora do empate)
    expect(diagnose([0, 0, 0, 2, 2, 2]).resultKey).toBe('oferta');

    // Empate entre Oferta (2) e Roteiro (2), e Q6 escolhe "Revisar o plano inteiro" (opção 3)
    expect(diagnose([0, 0, 0, 2, 2, 3]).resultKey).toBe('oferta');

    // Empate entre Roteiro (1) e Organização (1), Oferta (0), e Q6 escolhe Oferta (fora do empate)
    expect(diagnose([0, 2, 1, 1, 1, 0]).resultKey).toBe('roteiro');

    // Empate entre Roteiro (1) e Organização (1), Oferta (0), e Q6 escolhe "Revisar o plano inteiro"
    expect(diagnose([0, 2, 1, 0, 2, 3]).resultKey).toBe('roteiro');
  });
});

describe('condição comercial do convite', () => {
  it('exibe cortesia como padrão ou quando pago não tem valor confirmado', () => {
    expect(resolveTicketDisplay('cortesia', '')).toEqual({
      effectiveMode: 'cortesia',
      ticketLine: 'Participação cortesia para convidados',
      ctaLabel: 'Reservar meu ingresso',
    });

    expect(resolveTicketDisplay('pago', '')).toEqual({
      effectiveMode: 'cortesia',
      ticketLine: 'Participação cortesia para convidados',
      ctaLabel: 'Reservar meu ingresso',
    });
  });

  it('exibe linha e botão de ingresso pago quando modo=pago e valor confirmado', () => {
    expect(resolveTicketDisplay('pago', '197')).toEqual({
      effectiveMode: 'pago',
      ticketLine: 'Ingresso presencial · R$ 197',
      ctaLabel: 'Comprar meu ingresso',
      numericPrice: 197,
    });

    expect(resolveTicketDisplay('pago', 'R$ 297,00')).toEqual({
      effectiveMode: 'pago',
      ticketLine: 'Ingresso presencial · R$ 297,00',
      ctaLabel: 'Comprar meu ingresso',
      numericPrice: 297,
    });
  });
});
