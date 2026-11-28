import { INSIGHT_SCREEN } from '../data/questions';

interface Props {
  onBack: () => void;
  onContinue: () => void;
}

export function InsightScreen({ onBack, onContinue }: Props) {
  return (
    <div className="insight-page">
      <div className="insight-topbar">
        <button type="button" className="back-btn" onClick={onBack}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="back-icon"
          >
            <path
              d="M10 3.5L5.5 8L10 12.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Voltar</span>
        </button>
      </div>

      <section className="insight-card" aria-labelledby="insight-heading">
        <h1 id="insight-heading" className="insight-title" tabIndex={-1} data-screen-heading>
          {INSIGHT_SCREEN.title}
        </h1>
        <p className="insight-body">{INSIGHT_SCREEN.body}</p>
        <button type="button" className="btn btn-primary btn-insight" onClick={onContinue}>
          {INSIGHT_SCREEN.ctaLabel}
        </button>
      </section>
    </div>
  );
}
