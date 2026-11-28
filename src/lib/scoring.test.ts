import { describe, expect, it } from 'vitest';
import { SEQUENCE, clampReachablePos } from '../App';
import { resolveTicketDisplay } from '../data/invite';
import { INSIGHT_SCREEN, QUESTIONS } from '../data/questions';
import {
  FIRST_TIME_RESULTS,
  Q1_RECALL_LINES,
  RESULTS,
  resolveResultContent,
  type ResultKey,
} from '../data/results';
import {
  diagnose,
  isComplete,
  isValidAnswerForQuestion,
  optionPoints,
} from './scoring';

describe('sequência de telas e insight fora da contagem', () => {
  it('posiciona a tela de insight exatamente entre a pergunta 3 (q2) e a pergunta 4 (q3)', () => {
    expect(QUESTIONS).toHaveLength(6);
    expect(SEQUENCE).toEqual(['q0', 'q1', 'q2', 'insight', 'q3', 'q4', 'q5', 'result']);
    expect(INSIGHT_SCREEN.ctaLabel).toBe('Continuar');

    // Com Q1..Q3 respondidas (índices 0, 1, 2), permite alcançar 'insight' (pos 3) e 'q3' (pos 4), mas não 'q4' (pos 5)
    expect(clampReachablePos(3, [0, 1, 2, null, null, null])).toBe(3);
    expect(clampReachablePos(4, [0, 1, 2, null, null, null])).toBe(4);
    expect(clampReachablePos(5, [0, 1, 2, null, null, null])).toBe(4);
  });
});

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

  it('retoma as novas alternativas da pergunta 1 acima do diagnóstico', () => {
    expect(diagnose([0, 0, 2, 2, 2, 0]).recallLine).toBe(
      'Você fechou uma venda a partir de palestra, aula ou evento nos últimos 3 meses.',
    );
    expect(diagnose([1, 0, 2, 2, 2, 0]).recallLine).toBe(
      'Sua última venda a partir de palestra, aula ou evento foi há mais de 3 meses.',
    );
    expect(diagnose([2, 0, 2, 2, 2, 0]).recallLine).toBe(
      'Você já tentou vender em palestra, aula ou evento, mas ainda não fechou.',
    );
    expect(diagnose([3, 0, 2, 2, 2, 0]).recallLine).toBe(
      'Você ainda não usou palestras, aulas ou eventos para vender.',
    );
    expect(Q1_RECALL_LINES).toHaveLength(4);
  });

  it('entrega orientação para começar sem referência a palestra anterior quando Q1 = "Nunca usei esse formato para vender"', () => {
    const dFirst = diagnose([3, 2, 2, 2, 2, 3]);
    expect(dFirst.isFirstTime).toBe(true);
    expect(dFirst.recallLine).not.toMatch(/última palestra|palestra anterior/i);

    const allKeys: ResultKey[] = [
      'oferta',
      'roteiro',
      'organizacao_convite',
      'organizacao_retorno',
      'estrutura_montada',
    ];
    for (const key of allKeys) {
      const content = resolveResultContent(key, true);
      expect(content).toBe(FIRST_TIME_RESULTS[key]);
      expect(`${content.title} ${content.phrase}`).not.toMatch(
        /última palestra|próxima palestra|edição seguinte|já funciona/i,
      );
    }

    // Para quem já usou ou tentou (Q1 = 0, 1 ou 2), mantém o diagnóstico padrão
    const dExperienced = diagnose([0, 2, 2, 2, 2, 3]);
    expect(dExperienced.isFirstTime).toBe(false);
    expect(resolveResultContent(dExperienced.resultKey, dExperienced.isFirstTime)).toBe(
      RESULTS.estrutura_montada,
    );
  });

  it('exibe "Estrutura montada" quando todas as notas (Q2..Q5) forem zero', () => {
    const res = diagnose([0, 2, 2, 2, 2, 0]);
    expect(res.scores).toEqual({ oferta: 0, roteiro: 0, organizacao: 0 });
    expect(res.resultKey).toBe('estrutura_montada');
  });

  it('escolhe o tema com maior nota isolada (Oferta, Roteiro ou Organização)', () => {
    expect(diagnose([1, 0, 1, 1, 2, 2]).resultKey).toBe('oferta');
    expect(diagnose([1, 1, 0, 0, 1, 0]).resultKey).toBe('roteiro');
    expect(diagnose([1, 1, 1, 0, 0, 0]).resultKey).toBe('organizacao_retorno');
  });

  it('quando Organização vence, diferencia foco no convite (Q4 > Q5) de foco no retorno (Q4 <= Q5)', () => {
    const convite = diagnose([0, 2, 2, 0, 1, 3]);
    expect(convite.scores.organizacao).toBe(1.5);
    expect(convite.resultKey).toBe('organizacao_convite');

    const retornoMenor = diagnose([0, 2, 2, 1, 0, 3]);
    expect(retornoMenor.resultKey).toBe('organizacao_retorno');

    const retornoIgual = diagnose([0, 2, 2, 1, 1, 3]);
    expect(retornoIgual.resultKey).toBe('organizacao_retorno');
  });

  it('desempata usando a preferência da pergunta 6 quando ela está entre os temas empatados', () => {
    expect(diagnose([0, 0, 0, 0, 0, 0]).resultKey).toBe('oferta');
    expect(diagnose([0, 0, 0, 0, 0, 1]).resultKey).toBe('roteiro');
    expect(diagnose([0, 0, 0, 0, 0, 2]).resultKey).toBe('organizacao_retorno');
    expect(diagnose([0, 2, 1, 0, 2, 2]).resultKey).toBe('organizacao_convite');
  });

  it('usa a ordem oferta -> roteiro -> organização quando o empate persiste', () => {
    expect(diagnose([0, 0, 0, 2, 2, 2]).resultKey).toBe('oferta');
    expect(diagnose([0, 0, 0, 2, 2, 3]).resultKey).toBe('oferta');
    expect(diagnose([0, 2, 1, 1, 1, 0]).resultKey).toBe('roteiro');
    expect(diagnose([0, 2, 1, 0, 2, 3]).resultKey).toBe('roteiro');
  });
});

describe('condição comercial do convite', () => {
  it('exibe cortesia como padrão ou quando pago não tem valor confirmado', () => {
    expect(resolveTicketDisplay('cortesia', '')).toEqual({
      effectiveMode: 'cortesia',
      ticketLine: 'Participação cortesia para convidados',
      ctaLabel: 'Reservar meu ingresso cortesia →',
      secondaryCtaLabel: 'Reservar meu ingresso cortesia',
    });

    expect(resolveTicketDisplay('pago', '')).toEqual({
      effectiveMode: 'cortesia',
      ticketLine: 'Participação cortesia para convidados',
      ctaLabel: 'Reservar meu ingresso cortesia →',
      secondaryCtaLabel: 'Reservar meu ingresso cortesia',
    });
  });

  it('exibe linha e botão de ingresso pago quando modo=pago e valor confirmado', () => {
    expect(resolveTicketDisplay('pago', '197')).toEqual({
      effectiveMode: 'pago',
      ticketLine: 'Ingresso presencial · R$ 197',
      ctaLabel: 'Comprar meu ingresso →',
      secondaryCtaLabel: 'Comprar meu ingresso',
      numericPrice: 197,
    });

    expect(resolveTicketDisplay('pago', 'R$ 297,00')).toEqual({
      effectiveMode: 'pago',
      ticketLine: 'Ingresso presencial · R$ 297,00',
      ctaLabel: 'Comprar meu ingresso →',
      secondaryCtaLabel: 'Comprar meu ingresso',
      numericPrice: 297,
    });
  });
});
