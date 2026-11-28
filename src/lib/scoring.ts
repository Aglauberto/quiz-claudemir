import { QUESTIONS, TOTAL_QUESTIONS } from '../data/questions';
import { Q1_RECALL_LINES, type ResultKey } from '../data/results';

/**
 * Regras internas do Quiz do Claudemir | Palestra Magnética 10K:
 * - Q1 (índice 0): lembra uma experiência real e gera a linha curta de retomada acima do diagnóstico.
 * - Q2 a Q5 (índices 1 a 4): 1ª opção = 2 pontos, 2ª = 1 ponto, 3ª = 0 pontos.
 *   - Oferta = nota da Q2
 *   - Roteiro = nota da Q3
 *   - Organização = média da Q4 e da Q5
 * - Tema vencedor: maior nota.
 *   - Empate: preferência da Q6 (índice 5) se estiver entre os temas empatados.
 *   - Se persistir (ex.: "Revisar o plano inteiro" ou tema fora do empate): ordem oferta -> roteiro -> organização.
 * - Se Organização vencer:
 *   - nota Q4 > nota Q5 -> "organizacao_convite"
 *   - demais casos (Q4 <= Q5) -> "organizacao_retorno"
 * - Se todas as notas forem zero -> "estrutura_montada".
 */

export const THEMES = ['oferta', 'roteiro', 'organizacao'] as const;
export type Theme = (typeof THEMES)[number];
export type Scores = Record<Theme, number>;

const Q6_PREFERENCE: readonly (Theme | null)[] = ['oferta', 'roteiro', 'organizacao', null];

export interface Diagnosis {
  resultKey: ResultKey;
  recallLine: string;
  scores: Scores;
  q4Points: number;
  q5Points: number;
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

/** Nas perguntas 2 a 5: 1ª opção (0) = 2 pts, 2ª (1) = 1 pt, 3ª (2) = 0 pts. */
export function optionPoints(optionIndex: number): number {
  if (optionIndex === 0) return 2;
  if (optionIndex === 1) return 1;
  return 0;
}

export function diagnose(answers: readonly number[]): Diagnosis {
  const oferta = optionPoints(answers[1]);
  const roteiro = optionPoints(answers[2]);
  const q4Points = optionPoints(answers[3]);
  const q5Points = optionPoints(answers[4]);
  const organizacao = (q4Points + q5Points) / 2;

  const scores: Scores = { oferta, roteiro, organizacao };
  const recallLine = Q1_RECALL_LINES[answers[0]] ?? Q1_RECALL_LINES[0];

  if (oferta === 0 && roteiro === 0 && organizacao === 0) {
    return {
      resultKey: 'estrutura_montada',
      recallLine,
      scores,
      q4Points,
      q5Points,
    };
  }

  const maxScore = Math.max(oferta, roteiro, organizacao);
  const tiedThemes = THEMES.filter((theme) => scores[theme] === maxScore);

  const q6Preference = Q6_PREFERENCE[answers[5]] ?? null;
  const winnerTheme: Theme =
    q6Preference !== null && tiedThemes.includes(q6Preference) ? q6Preference : tiedThemes[0];

  let resultKey: ResultKey;
  if (winnerTheme === 'oferta') {
    resultKey = 'oferta';
  } else if (winnerTheme === 'roteiro') {
    resultKey = 'roteiro';
  } else {
    resultKey = q4Points > q5Points ? 'organizacao_convite' : 'organizacao_retorno';
  }

  return {
    resultKey,
    recallLine,
    scores,
    q4Points,
    q5Points,
  };
}
