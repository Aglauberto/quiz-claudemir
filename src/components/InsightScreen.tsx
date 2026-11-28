import { INSIGHT_SCREEN } from '../data/questions';

interface Props {
  onBack: () => void;
  onContinue: () => void;
}

const TOTAL_AUDIENCE = 40;
const HIGHLIGHTED_SEATS = new Set([3, 17, 22, 35]);

function PersonIcon({ active, delayIndex }: { active: boolean; delayIndex: number }) {
  return (
    <span
      className={`audience-person${active ? ' is-active' : ''}`}
      style={active ? { animationDelay: `${delayIndex * 90 + 120}ms` } : undefined}
    >
      <svg viewBox="0 0 20 22" fill="none" aria-hidden="true">
        <circle cx="10" cy="6.5" r="4" fill="currentColor" />
        <path
          d="M3.2 19.2C3.2 15.5 6.1 13 10 13C13.9 13 16.8 15.5 16.8 19.2C16.8 20.1 16.1 20.8 15.2 20.8H4.8C3.9 20.8 3.2 20.1 3.2 19.2Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

export function InsightScreen({ onBack, onContinue }: Props) {
  let activeCounter = 0;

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
          E se o problema começar <span className="insight-title-accent">antes da palestra?</span>
        </h1>

        <div className="audience-visual" aria-hidden="true">
          <div className="audience-stage" />
          <div className="audience-grid">
            {Array.from({ length: TOTAL_AUDIENCE }, (_, i) => {
              const isActive = HIGHLIGHTED_SEATS.has(i);
              const delayIdx = isActive ? activeCounter++ : 0;
              return <PersonIcon key={i} active={isActive} delayIndex={delayIdx} />;
            })}
          </div>
        </div>

        <p className="insight-body">
          Imagine uma sala com <strong>40 pessoas</strong>.{' '}
          <strong className="insight-highlight">Só 4 vivem o problema</strong> que seu serviço resolve.
          Mesmo que as 40 gostem da palestra, sua oferta faz sentido para poucas delas.
        </p>

        <p className="insight-punchline">
          A venda começa na escolha de quem você convida.
        </p>

        <button type="button" className="btn btn-primary btn-insight" onClick={onContinue}>
          {INSIGHT_SCREEN.ctaLabel}
        </button>
      </section>
    </div>
  );
}
