import { Component, type ReactNode } from 'react';

const STORAGE_KEYS = ['pm10k_quiz_state_v3', 'pm10k_quiz_state_v2', 'pm10k_quiz_state_v1'];

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  private reset = () => {
    try {
      STORAGE_KEYS.forEach((k) => window.sessionStorage.removeItem(k));
    } catch {
      /* ignora */
    }
    window.location.reload();
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="error-page">
        <h1>Não foi possível carregar o quiz.</h1>
        <button type="button" className="btn btn-primary" onClick={this.reset}>
          Recomeçar
        </button>
      </main>
    );
  }
}
