import { useRef, type KeyboardEvent } from 'react';
import type { Question } from '../data/questions';

interface Props {
  question: Question;
  value: number | null;
  onChoose: (index: number) => void;
}

export function QuestionScreen({ question, value, onChoose }: Props) {
  const headingId = `${question.id}-heading`;
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = question.options.length;
    let nextIndex: number | null = null;

    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + count) % count;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      optionRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section className="question" aria-labelledby={headingId}>
      {question.insightAbove && (
        <aside className="insight-box" aria-label="Contexto">
          <p>{question.insightAbove}</p>
        </aside>
      )}

      <h1 id={headingId} className="question-title" tabIndex={-1} data-screen-heading>
        {question.title}
      </h1>

      <div className="options" role="radiogroup" aria-labelledby={headingId}>
        {question.options.map((option, i) => {
          const isSelected = value === i;
          return (
            <button
              key={option}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`option${isSelected ? ' is-selected' : ''}`}
              onClick={() => onChoose(i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
            >
              <span className="option-indicator" aria-hidden="true">
                <svg viewBox="0 0 12 12" fill="none" className="option-check">
                  <path
                    d="M2.5 6.2L5 8.7L9.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="option-text">{option}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
