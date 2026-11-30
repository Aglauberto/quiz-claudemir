import { INTRO_SCREEN } from '../data/questions';

interface Props {
  onStart: () => void;
}

export function IntroScreen({ onStart }: Props) {
  const { title, titleAccent, subtitle, ctaLabel } = INTRO_SCREEN;
  const accentIdx = title.indexOf(titleAccent);

  return (
    <section className="intro-screen" aria-labelledby="intro-heading">
      <div className="intro-card">
        <h1 id="intro-heading" className="intro-title" tabIndex={-1} data-screen-heading>
          {accentIdx >= 0 ? (
            <>
              {title.slice(0, accentIdx)}
              <span className="intro-title-accent">{titleAccent}</span>
              {title.slice(accentIdx + titleAccent.length)}
            </>
          ) : (
            title
          )}
        </h1>

        <p className="intro-subtitle">{subtitle}</p>

        <button type="button" className="btn btn-primary btn-intro-start" onClick={onStart}>
          {ctaLabel}
        </button>
      </div>
    </section>
  );
}
