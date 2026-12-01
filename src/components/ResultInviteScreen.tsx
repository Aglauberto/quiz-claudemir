import { useEffect, useState, type MouseEvent } from 'react';
import { INVITE, type InvitePillar } from '../data/invite';
import { resolveResultContent } from '../data/results';
import { buildTicketUrl } from '../lib/checkout';
import { config } from '../lib/config';
import type { Diagnosis } from '../lib/scoring';
import { CONSENT_CHANGED_EVENT, track } from '../lib/tracking';
import { getUtms } from '../lib/utm';

interface Props {
  diagnosis: Diagnosis;
  onBack: () => void;
}

function PillarIcon({ kind }: { kind: InvitePillar['key'] }) {
  if (kind === 'palestra') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="pillar-icon">
        <rect x="4" y="2.75" width="12" height="14.5" rx="2.2" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M7 7H13M7 10.25H13M7 13.5H10.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'oferta') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="pillar-icon">
        <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="10" cy="10" r="1.2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="pillar-icon">
      <circle cx="7.5" cy="7" r="2.6" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M3.2 15.6C3.2 13.3 5.1 11.75 7.5 11.75C9.9 11.75 11.8 13.3 11.8 15.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="13.5" cy="7.8" r="2.1" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12.8 11.9C14.8 12.1 16.5 13.45 16.8 15.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FormattedParagraph({ text }: { text: string }) {
  const tokens = text.split(/(\*\*[^*]+\*\*|==[^=]+==)/g);
  return (
    <p className="result-phrase">
      {tokens.map((token, idx) => {
        if (token.startsWith('**') && token.endsWith('**')) {
          return (
            <strong key={idx} className="result-bold">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith('==') && token.endsWith('==')) {
          return (
            <strong key={idx} className="result-accent">
              {token.slice(2, -2)}
            </strong>
          );
        }
        return token;
      })}
    </p>
  );
}

function CertificateSealIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="9.5" r="5.75" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M9.6 9.6L11.2 11.2L14.6 7.8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.8 14.3L7.2 20.5L12 18.2L16.8 20.5L15.2 14.3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ResultInviteScreen({ diagnosis, onBack }: Props) {
  const [, setConsentTick] = useState(0);

  useEffect(() => {
    const onConsentChange = () => setConsentTick((n) => n + 1);
    window.addEventListener(CONSENT_CHANGED_EVENT, onConsentChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onConsentChange);
  }, []);

  const result = resolveResultContent(diagnosis.resultKey);
  const ticketHref = config.ticketUrl ? buildTicketUrl(config.ticketUrl, getUtms()) : null;

  // Evento 3: CheckoutClick — disparado quando o visitante clica no botão rumo ao checkout da Kiwify.
  const handleTicketClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!ticketHref) {
      e.preventDefault();
      return;
    }
    track('CheckoutClick', undefined, { once: 'checkout_click', scope: 'session' });
  };

  const pendingTitle = ticketHref
    ? undefined
    : 'Configure VITE_TICKET_URL no .env antes de publicar';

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
        <div className="result-paragraphs">
          {result.paragraphs.map((paragraph) => (
            <FormattedParagraph key={paragraph} text={paragraph} />
          ))}
        </div>
      </section>

      <section id="convite" className="invite-card" aria-labelledby="invite-heading">
        <h2 id="invite-heading" className="invite-headline">
          {INVITE.headline}
        </h2>
        <p className="invite-subtitle">{INVITE.title}</p>
        <p className="invite-desc">{INVITE.description}</p>

        <ul className="invite-pillars">
          {INVITE.pillars.map((pillar) => (
            <li key={pillar.key} className="invite-pillar-item">
              <span className="invite-pillar-icon-wrap" aria-hidden="true">
                <PillarIcon kind={pillar.key} />
              </span>
              <span className="invite-pillar-copy">
                <strong>{pillar.label}</strong> {pillar.text}
              </span>
            </li>
          ))}
        </ul>

        <div className="certificate-banner">
          <div className="certificate-icon-badge" aria-hidden="true">
            <CertificateSealIcon className="certificate-seal-svg" />
          </div>
          <div className="certificate-copy">
            <span className="certificate-eyebrow">{INVITE.certificate.badge}</span>
            <h3 className="certificate-title">{INVITE.certificate.title}</h3>
            <p className="certificate-desc">{INVITE.certificate.description}</p>
          </div>
        </div>

        <div className="invite-meta">
          <div className="invite-meta-row">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="invite-meta-icon">
              <rect x="3" y="4.2" width="14" height="13" rx="2.2" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M6.5 2.6V5.6M13.5 2.6V5.6M3 8.2H17"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span>{INVITE.dateTime}</span>
          </div>

          <div className="invite-meta-row">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="invite-meta-icon">
              <path
                d="M10 17.4C10 17.4 15.4 12.6 15.4 8.3C15.4 5.32 12.98 2.9 10 2.9C7.02 2.9 4.6 5.32 4.6 8.3C4.6 12.6 10 17.4 10 17.4Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="8.2" r="2" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <span>{INVITE.location}</span>
          </div>
        </div>

        {config.ticket.ticketLine && <p className="invite-price">{config.ticket.ticketLine}</p>}

        <a
          className="btn btn-cta btn-cta-sheen"
          href={ticketHref ?? '#convite'}
          aria-disabled={!ticketHref || undefined}
          title={pendingTitle}
          onClick={handleTicketClick}
        >
          <span className="btn-cta-label">{config.ticket.ctaLabel}</span>
        </a>
      </section>

      <section className="speaker-card" aria-labelledby="speaker-heading">
        <div className="speaker-layout">
          <div className="speaker-photo-wrap">
            <img
              src={INVITE.speaker.photoUrl}
              alt={INVITE.speaker.photoAlt}
              className="speaker-photo"
              loading="lazy"
            />
          </div>

          <div className="speaker-content">
            <h2 id="speaker-heading" className="speaker-title">
              {INVITE.speaker.heading}
            </h2>
            <p className="speaker-bio">{INVITE.speaker.bio}</p>
          </div>
        </div>

        <div className="speaker-certificate-note">
          <CertificateSealIcon className="speaker-certificate-icon" />
          <span>{INVITE.certificate.speakerNote}</span>
        </div>

        <a
          className="btn btn-primary btn-speaker-cta"
          href={ticketHref ?? '#convite'}
          aria-disabled={!ticketHref || undefined}
          title={pendingTitle}
          onClick={handleTicketClick}
        >
          {config.ticket.secondaryCtaLabel}
        </a>
      </section>
    </div>
  );
}
