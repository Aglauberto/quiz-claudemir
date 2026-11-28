import { describe, expect, it } from 'vitest';
import {
  buildTicketUrl,
  hasRegistrationConfirmationSignal,
  parseUtms,
  validateTicketUrl,
} from './checkout';

describe('URL da plataforma, UTMs e retorno de inscrição', () => {
  it('extrai apenas as chaves UTM esperadas', () => {
    const utms = parseUtms('?utm_source=ig&utm_medium=paid&utm_campaign=pm10k&foo=bar');
    expect(utms).toEqual({
      utm_source: 'ig',
      utm_medium: 'paid',
      utm_campaign: 'pm10k',
    });
  });

  it('valida HTTPS real e bloqueia domínios fictícios em produção', () => {
    expect(validateTicketUrl('')).toBeNull();
    expect(validateTicketUrl('http://plat.com/evento')).toBeNull();
    expect(validateTicketUrl('http://localhost:3000/evento', true)).toBe('http://localhost:3000/evento');
    expect(validateTicketUrl('https://exemplo.com.br/evento')).toBeNull();
    expect(validateTicketUrl('https://plataforma.app/pm10k')).toBe('https://plataforma.app/pm10k');
  });

  it('anexa UTMs sem sobrescrever parâmetros existentes e preserva hash', () => {
    const finalUrl = buildTicketUrl('https://plataforma.app/pm10k?utm_source=fixo&lote=1#form', {
      utm_source: 'ig',
      utm_campaign: 'quiz',
    });
    expect(finalUrl).toBe('https://plataforma.app/pm10k?utm_source=fixo&lote=1&utm_campaign=quiz#form');
  });

  it('detecta sinal de inscrição concluída na URL de retorno', () => {
    expect(hasRegistrationConfirmationSignal('?inscricao=confirmada')).toBe(true);
    expect(hasRegistrationConfirmationSignal('?registration=complete')).toBe(true);
    expect(hasRegistrationConfirmationSignal('', '#inscricao-confirmada')).toBe(true);
    expect(hasRegistrationConfirmationSignal('?utm_source=ig')).toBe(false);
  });
});
