import { describe, expect, it } from 'vitest';
import { SEQUENCE, clampReachablePos } from '../App';
import { INVITE, resolveTicketDisplay } from '../data/invite';
import { INSIGHT_SCREEN, INTRO_SCREEN, QUESTIONS } from '../data/questions';
import { Q1_RECALL_LINES, RESULTS, resolveResultContent } from '../data/results';
import { diagnose, isComplete, isValidAnswerForQuestion } from './scoring';

describe('sequência de telas (Abertura + 4 perguntas + Insight no meio)', () => {
  it('posiciona abertura no início, insight entre Q2 e Q3 (fora da contagem) e botão na Q4', () => {
    expect(QUESTIONS).toHaveLength(4);
    expect(SEQUENCE).toEqual(['intro', 'q0', 'q1', 'insight', 'q2', 'q3', 'result']);
    expect(INTRO_SCREEN.title).toBe(
      'O que falta para você transformar seu conhecimento em palestras que geram renda?',
    );
    expect(INSIGHT_SCREEN.ctaLabel).toBe('Continuar');
    expect(QUESTIONS[3].submitLabel).toBe('Ver meu resultado');

    // Com Q1 e Q2 respondidas (índices 0 e 1), alcança 'insight' (pos 3) e 'q2' (pos 4), mas não 'q3' (pos 5)
    expect(clampReachablePos(3, [0, 1, null, null])).toBe(3);
    expect(clampReachablePos(4, [0, 1, null, null])).toBe(4);
    expect(clampReachablePos(5, [0, 1, null, null])).toBe(4);
  });
});

describe('pontuação e diagnóstico das 4 perguntas', () => {
  it('valida as 4 opções em cada uma das 4 perguntas', () => {
    expect(isValidAnswerForQuestion(0, 3)).toBe(true);
    expect(isValidAnswerForQuestion(0, 4)).toBe(false);
    expect(isValidAnswerForQuestion(3, 3)).toBe(true);
    expect(isValidAnswerForQuestion(4, 0)).toBe(false);
    expect(isComplete([0, 1, 2, 3])).toBe(true);
    expect(isComplete([0, 1, 2, null])).toBe(false);
  });

  it('retoma corretamente o momento marcado na Pergunta 1', () => {
    expect(Q1_RECALL_LINES).toHaveLength(4);
    expect(diagnose([0, 0, 0, 0]).recallLine).toBe(
      'Você quer começar no palco, mas ainda não fez sua primeira palestra.',
    );
    expect(diagnose([1, 1, 1, 1]).recallLine).toBe(
      'Você já palestrou, mas ainda não foi pago por isso.',
    );
    expect(diagnose([2, 2, 2, 2]).recallLine).toBe(
      'Você já recebe para palestrar, mas busca contratações mais frequentes.',
    );
    expect(diagnose([3, 3, 3, 3]).recallLine).toBe(
      'Você já tem contratações e quer ampliar os resultados das suas palestras.',
    );
  });

  it('classifica cada um dos 4 desafios predominantes', () => {
    expect(diagnose([0, 0, 0, 1]).resultKey).toBe('estrutura');
    expect(diagnose([0, 1, 1, 3]).resultKey).toBe('oportunidades');
    expect(diagnose([1, 2, 2, 0]).resultKey).toBe('valorizacao');
    expect(diagnose([2, 3, 3, 1]).resultKey).toBe('conversao');

    for (const key of ['estrutura', 'oportunidades', 'valorizacao', 'conversao'] as const) {
      expect(resolveResultContent(key)).toBe(RESULTS[key]);
    }
  });

  it('desempata priorizando a maior dificuldade declarada na Q2 e depois o objetivo da Q4', () => {
    // 4 opções distintas: Q1=0 (+1), Q2=1 (+2), Q3=2 (+2), Q4=3 (+2) -> empate em 2 entre 1, 2 e 3 => Q2 vence ('oportunidades')
    expect(diagnose([0, 1, 2, 3]).resultKey).toBe('oportunidades');

    // Empate em 3 pontos entre Q1+Q3 (0: 1+2=3) e Q4? Não, Q4 sozinha tem 2.
    // Empate em 2 pontos entre Q2=3 (+2) e Q4=2 (+2) quando Q1=0 (+1) e Q3=0 (+2) -> 0 tem 3 pts e vence ('estrutura')
    expect(diagnose([0, 3, 0, 2]).resultKey).toBe('estrutura');
  });
});

describe('oferta do workshop por R$ 67', () => {
  it('exibe os textos do novo convite e Ingresso: R$ 67 por padrão', () => {
    expect(INVITE.headline).toBe('Seu próximo passo para ganhar dinheiro com palestras.');
    expect(INVITE.dateTime).toBe('12/12/2026 · 8h às 12h');
    expect(INVITE.pillars).toHaveLength(3);

    expect(resolveTicketDisplay('pago', '67')).toEqual({
      effectiveMode: 'pago',
      ticketLine: 'Ingresso: R$ 67',
      ctaLabel: 'Garantir meu ingresso por R$ 67',
      secondaryCtaLabel: 'Garantir meu ingresso por R$ 67',
      numericPrice: 67,
    });

    expect(resolveTicketDisplay('pago', '')).toEqual({
      effectiveMode: 'pago',
      ticketLine: 'Ingresso: R$ 67',
      ctaLabel: 'Garantir meu ingresso por R$ 67',
      secondaryCtaLabel: 'Garantir meu ingresso por R$ 67',
      numericPrice: 67,
    });
  });

  it('suporta modo cortesia caso configurado via variável de ambiente', () => {
    expect(resolveTicketDisplay('cortesia', '')).toEqual({
      effectiveMode: 'cortesia',
      ctaLabel: 'Reservar meu ingresso',
      secondaryCtaLabel: 'Reservar meu ingresso',
    });
  });
});
