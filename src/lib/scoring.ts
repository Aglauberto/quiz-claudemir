import { QUESTIONS, TOTAL_QUESTIONS } from '../data/questions';
import { Q1_RECALL_LINES, type ResultKey } from '../data/results';

/**
 * Regras de diagnóstico (4 perguntas com 4 alternativas simétricas cada):
 * - Eixos de desafio:
 *   0 = 'estrutura'     (começar / organizar o conhecimento em palestra contratável)
 *   1 = 'oportunidades' (ser conhecido / encontrar contratantes e oportunidades)
 *   2 = 'valorizacao'   (cobrar bem / sair só dos elogios / ter frequência e renda)
 *   3 = 'conversao'     (vender treinamentos, mentorias ou consultorias pelo palco)
 * - Pesos:
 *   - Q2 (maior dificuldade hoje), Q3 (maior incômodo hoje) e Q4 (resultado mais desejado): +2 pontos cada
 *   - Q1 (momento atual com as palestras): +1 ponto de contexto e linha de retomada
 * - Desempate: eixo da Q2 (maior dificuldade) -> eixo da Q4 (objetivo principal) -> eixo da Q3 -> ordem padrão.
 */

export const AXES: readonly ResultKey[] = ['estrutura', 'oportunidades', 'valorizacao', 'conversao'];
export type Scores = Record<ResultKey, number>;

export interface Diagnosis {
  resultKey: ResultKey;
  recallLine: string;
  scores: Scores;
}

export function isValidAnswerForQuestion(questionIndex: number, value: unknown): value is number {
  const q = QUESTIONS[questionIndex];
  if (!q || !Number.isInteger(value)) return false;
  const idx = value as number;
  return idx >= 0 && idx < q.options.length;
}

export function isComplete(answers: readonly (number | null)[]): answers is number[] {
  return (
    answers.length === TOTAL_QUESTIONS &&
    answers.every((val, qi) => isValidAnswerForQuestion(qi, val))
  );
}

export function diagnose(answers: readonly number[]): Diagnosis {
  const scores: Scores = {
    estrutura: 0,
    oportunidades: 0,
    valorizacao: 0,
    conversao: 0,
  };

  const q1Axis = AXES[answers[0]] ?? 'estrutura';
  const q2Axis = AXES[answers[1]] ?? 'estrutura';
  const q3Axis = AXES[answers[2]] ?? 'estrutura';
  const q4Axis = AXES[answers[3]] ?? 'estrutura';

  scores[q1Axis] += 1;
  scores[q2Axis] += 2;
  scores[q3Axis] += 2;
  scores[q4Axis] += 2;

  const tiePriority = (axis: ResultKey): number => {
    if (axis === q2Axis) return 0;
    if (axis === q4Axis) return 1;
    if (axis === q3Axis) return 2;
    return 3 + AXES.indexOf(axis);
  };

  const ranking = [...AXES].sort(
    (a, b) => scores[b] - scores[a] || tiePriority(a) - tiePriority(b),
  );

  return {
    resultKey: ranking[0],
    recallLine: Q1_RECALL_LINES[answers[0]] ?? Q1_RECALL_LINES[0],
    scores,
  };
}
