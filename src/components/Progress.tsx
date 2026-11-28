interface Props {
  current: number;
  total: number;
  canGoBack: boolean;
  onBack: () => void;
}

export function Progress({ current, total, canGoBack, onBack }: Props) {
  const progressText = `${current} de ${total}`;

  return (
    <div className="progress">
      <div className="progress-top">
        {canGoBack ? (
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
        ) : (
          <span className="progress-spacer" aria-hidden="true" />
        )}
        <span className="progress-count">{progressText}</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label="Progresso"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={progressText}
      >
        <div className="progress-fill" style={{ width: `${(current / total) * 100}%` }} />
      </div>
    </div>
  );
}
