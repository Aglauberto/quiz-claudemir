import { INSIGHT_SCREEN } from '../data/questions';

interface Props {
  onBack: () => void;
  onContinue: () => void;
}

const TOTAL_PROFILES = 30;
const HIGHLIGHTED_PROFILES = new Set([3, 14, 21, 26]);

function SpeakerIcon({ active, delayIndex }: { active: boolean; delayIndex: number }) {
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
          {INSIGHT_SCREEN.titlePrefix}
          <span className="insight-title-accent">{INSIGHT_SCREEN.titleAccent}</span>
          {INSIGHT_SCREEN.titleSuffix}
        </h1>

        <div className="audience-visual" aria-hidden="true">
          <div className="audience-grid is-market-grid">
            {Array.from({ length: TOTAL_PROFILES }, (_, i) => {
              const isActive = HIGHLIGHTED_PROFILES.has(i);
              const delayIdx = isActive ? activeCounter++ : 0;
              return <SpeakerIcon key={i} active={isActive} delayIndex={delayIdx} />;
            })}
          </div>
          <div className="audience-legend">
            <span className="legend-item">
              <span className="legend-dot is-muted" />
              {INSIGHT_SCREEN.legendMuted}
            </span>
            <span className="legend-item is-active">
              <span className="legend-dot is-gold" />
              {INSIGHT_SCREEN.legendActive}
            </span>
          </div>
        </div>

        <p className="insight-body">
          Empresas, eventos e grupos buscam palestrantes o ano inteiro. Mesmo assim, bons
          profissionais ficam de fora — ou recebem <strong>apenas elogios</strong> — por não
          organizarem o que sabem em um{' '}
          <strong className="insight-highlight">formato que o mercado queira contratar</strong>.
        </p>

        <p className="insight-punchline">{INSIGHT_SCREEN.punchline}</p>

        <button type="button" className="btn btn-primary btn-insight" onClick={onContinue}>
          {INSIGHT_SCREEN.ctaLabel}
        </button>
      </section>
    </div>
  );
}
