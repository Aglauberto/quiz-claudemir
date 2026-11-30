import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConsentBanner } from './components/ConsentBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { InsightScreen } from './components/InsightScreen';
import { IntroScreen } from './components/IntroScreen';
import { Progress } from './components/Progress';
import { QuestionScreen } from './components/QuestionScreen';
import { ResultInviteScreen } from './components/ResultInviteScreen';
import { INVITE } from './data/invite';
import { QUESTIONS, TOTAL_QUESTIONS } from './data/questions';
import { hasRegistrationConfirmationSignal } from './lib/checkout';
import { config } from './lib/config';
import { diagnose, isComplete, isValidAnswerForQuestion } from './lib/scoring';
import { loadSession, saveSession } from './lib/storage';
import { track } from './lib/tracking';

/**
 * Fluxo do quiz (4 perguntas + tela de insight no meio):
 * Abertura ('intro') -> Q1 -> Q2 -> Insight (fora da contagem) -> Q3 -> Q4 (botão Ver meu resultado) -> Resultado + Oferta.
 */
export const SEQUENCE = ['intro', 'q0', 'q1', 'insight', 'q2', 'q3', 'result'] as const;
type Step = (typeof SEQUENCE)[number];

const STATE_KEY = 'pm10k_quiz_state_v3';
const AUTO_ADVANCE_MS = 190;

interface QuizState {
  pos: number;
  answers: (number | null)[];
}

const emptyState = (): QuizState => ({
  pos: 0,
  answers: Array(TOTAL_QUESTIONS).fill(null),
});

const questionIndex = (step: Step): number | null =>
  step.startsWith('q') ? Number(step.slice(1)) : null;

export function clampReachablePos(targetPos: number, answers: readonly (number | null)[]): number {
  let pos = Number.isInteger(targetPos)
    ? Math.min(Math.max(targetPos, 0), SEQUENCE.length - 1)
    : 0;
  for (let p = 0; p < pos; p++) {
    const qi = questionIndex(SEQUENCE[p]);
    if (qi !== null && answers[qi] === null) {
      pos = p;
      break;
    }
  }
  return pos;
}

function restoreState(): QuizState {
  const saved = loadSession<QuizState>(STATE_KEY);
  if (!saved || !Array.isArray(saved.answers) || saved.answers.length !== TOTAL_QUESTIONS) {
    return emptyState();
  }
  const answers = saved.answers.map((v, qi) => (isValidAnswerForQuestion(qi, v) ? v : null));
  const pos = clampReachablePos(saved.pos, answers);
  return { pos, answers };
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  } catch {
    return false;
  }
}

void ErrorBoundary;

export default function App() {
  const [state, setState] = useState<QuizState>(restoreState);
  const step = SEQUENCE[state.pos];
  const qi = questionIndex(step);
  const prevPos = useRef(state.pos);
  const advanceTimerRef = useRef<number | null>(null);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearAdvanceTimer(), [clearAdvanceTimer]);

  const diagnosis = useMemo(
    () => (isComplete(state.answers) ? diagnose(state.answers) : null),
    [state.answers],
  );

  useEffect(() => saveSession(STATE_KEY, state), [state]);

  // Rastreamento inicial e eventual confirmação de inscrição vinda da plataforma.
  useEffect(() => {
    track('PageView', undefined, { once: 'pageview', scope: 'page' });
    if (hasRegistrationConfirmationSignal(window.location.search, window.location.hash)) {
      track(
        'RegistrationComplete',
        { content_name: INVITE.title, ticket_mode: config.ticket.effectiveMode },
        { once: 'registration_complete' },
      );
    }
  }, []);

  // Sincroniza histórico do navegador para permitir o botão físico/gesto de Voltar no celular.
  useEffect(() => {
    try {
      window.history.replaceState({ quizPos: state.pos }, '');
    } catch {
      /* ignora */
    }
    const onPopState = (e: PopStateEvent) => {
      const targetPos = typeof e.state?.quizPos === 'number' ? e.state.quizPos : null;
      if (targetPos === null) return;
      clearAdvanceTimer();
      setState((s) => ({ ...s, pos: clampReachablePos(targetPos, s.answers) }));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearAdvanceTimer]);

  // Ao trocar de tela: rola para o topo e foca no título para leitores de tela.
  useEffect(() => {
    if (prevPos.current === state.pos) return;
    prevPos.current = state.pos;
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true }),
    );
  }, [state.pos]);

  useEffect(() => {
    if (step === 'insight') {
      track('QuizMidpoint', undefined, { once: 'midpoint' });
    }
    if (step === 'result' && diagnosis) {
      track(
        'QuizResultViewed',
        config.sendResultTheme ? { result_key: diagnosis.resultKey } : undefined,
        { once: 'result' },
      );
    }
  }, [step, diagnosis]);

  const startQuiz = useCallback(() => {
    clearAdvanceTimer();
    track('QuizStart', { content_name: 'Quiz Palestra Magnetica 10K' }, { once: 'start' });
    setState((s) => {
      const nextPos = 1;
      try {
        window.history.pushState({ quizPos: nextPos }, '');
      } catch {
        /* ignora */
      }
      return { ...s, pos: nextPos };
    });
  }, [clearAdvanceTimer]);

  const goBack = useCallback(() => {
    clearAdvanceTimer();
    setState((s) => {
      const nextPos = Math.max(s.pos - 1, 0);
      try {
        window.history.replaceState({ quizPos: nextPos }, '');
      } catch {
        /* ignora */
      }
      return { ...s, pos: nextPos };
    });
  }, [clearAdvanceTimer]);

  const advanceStep = useCallback(() => {
    clearAdvanceTimer();
    setState((s) => {
      const nextPos = clampReachablePos(s.pos + 1, s.answers);
      try {
        window.history.pushState({ quizPos: nextPos }, '');
      } catch {
        /* ignora */
      }
      return { ...s, pos: nextPos };
    });
  }, [clearAdvanceTimer]);

  const submitQuestion = useCallback(() => {
    if (qi === null) return;
    if (state.answers[qi] === null) return;
    track('QuizQuestionAnswered', { question_number: qi + 1 }, { once: `q${qi + 1}` });
    if (qi === TOTAL_QUESTIONS - 1) {
      track('QuizComplete', undefined, { once: 'complete' });
    }
    advanceStep();
  }, [qi, state.answers, advanceStep]);

  const chooseOption = useCallback(
    (optionIdx: number) => {
      if (qi === null) return;
      clearAdvanceTimer();

      const currentQuestion = QUESTIONS[qi];
      const requiresExplicitSubmit = Boolean(currentQuestion.submitLabel);

      setState((s) => {
        const answers = [...s.answers];
        answers[qi] = optionIdx;
        return { ...s, answers };
      });

      if (requiresExplicitSubmit) {
        return;
      }

      track('QuizQuestionAnswered', { question_number: qi + 1 }, { once: `q${qi + 1}` });
      if (qi === TOTAL_QUESTIONS - 1) {
        track('QuizComplete', undefined, { once: 'complete' });
      }

      const advance = () => {
        advanceTimerRef.current = null;
        setState((s) => {
          const nextPos = clampReachablePos(s.pos + 1, s.answers);
          try {
            window.history.pushState({ quizPos: nextPos }, '');
          } catch {
            /* ignora */
          }
          return { ...s, pos: nextPos };
        });
      };

      const delay = prefersReducedMotion() ? 0 : AUTO_ADVANCE_MS;
      if (delay === 0) {
        advance();
      } else {
        advanceTimerRef.current = window.setTimeout(advance, delay);
      }
    },
    [qi, clearAdvanceTimer],
  );

  let screen;
  if (step === 'intro') {
    screen = <IntroScreen onStart={startQuiz} />;
  } else if (qi !== null) {
    screen = (
      <QuestionScreen
        question={QUESTIONS[qi]}
        value={state.answers[qi]}
        onChoose={chooseOption}
        onSubmit={submitQuestion}
      />
    );
  } else if (step === 'insight') {
    screen = <InsightScreen onBack={goBack} onContinue={advanceStep} />;
  } else if (diagnosis) {
    screen = <ResultInviteScreen diagnosis={diagnosis} onBack={goBack} />;
  } else {
    screen = <IntroScreen onStart={startQuiz} />;
  }

  return (
    <>
      <Header />
      <main className={step === 'result' ? 'is-result' : undefined}>
        {qi !== null && (
          <Progress
            current={qi + 1}
            total={TOTAL_QUESTIONS}
            canGoBack={state.pos > 0}
            onBack={goBack}
          />
        )}
        <div key={step} className="screen">
          {screen}
        </div>
      </main>
      <Footer />
      <ConsentBanner />
    </>
  );
}
