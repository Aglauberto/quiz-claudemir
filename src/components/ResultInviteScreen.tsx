import { INVITE } from '../data/invite';
import { resolveResultContent } from '../data/results';
import { buildTicketUrl } from '../lib/checkout';
import { config } from '../lib/config';
import type { Diagnosis } from '../lib/scoring';
import { track } from '../lib/tracking';
import { getUtms } from '../lib/utm';

interface Props {
  diagnosis: Diagnosis;
  onBack: () => void;
}

export function ResultInviteScreen({ diagnosis, onBack }: Props) {
  const result = resolveResultContent(diagnosis.resultKey, diagnosis.isFirstTime);
  const ticketHref = config.ticketUrl ? buildTicketUrl(config.ticketUrl, getUtms()) : null;

  const handleTicketClick = () => {
    const params: Record<string, string | number> = {
      content_name: INVITE.title,
      ticket_mode: config.ticket.effectiveMode,
    };
    if (config.ticket.numericPrice !== undefined) {
      params.value = config.ticket.numericPrice;
      params.currency = 'BRL';
    }
    track('TicketClick', params);
  };

  return (
    <div className="result-page">
      <div className="result-topbar">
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

      <section className="diagnosis-card" aria-labelledby="result-heading">
        <p className="recall-line">{diagnosis.recallLine}</p>
        <h1 id="result-heading" className="result-title" tabIndex={-1} data-screen-heading>
          {result.title}
        </h1>
        <p className="result-phrase">{result.phrase}</p>
      </section>

      <section className="invite-card" aria-labelledby="invite-heading">
        <h2 id="invite-heading" className="invite-title">
          {INVITE.title}
        </h2>
        <p className="invite-desc">{INVITE.description}</p>

        <div className="invite-meta">
          <p className="invite-datetime">{INVITE.dateTime}</p>
          <p className="invite-location">{INVITE.location}</p>
        </div>

        <p className="invite-ticket">{config.ticket.ticketLine}</p>

        {ticketHref ? (
          <a className="btn btn-cta" href={ticketHref} onClick={handleTicketClick}>
            {config.ticket.ctaLabel}
          </a>
        ) : (
          <button
            type="button"
            className="btn btn-cta"
            disabled
            title="Preencha VITE_TICKET_URL antes de publicar"
          >
            {config.ticket.ctaLabel}
          </button>
        )}
      </section>
    </div>
  );
}
