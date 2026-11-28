import { config } from '../lib/config';

export function Header() {
  if (!config.logoUrl) return null;

  return (
    <header className="site-header">
      <img src={config.logoUrl} alt="Palestra Magnética 10K" className="logo" />
    </header>
  );
}
