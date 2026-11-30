import { describe, expect, it } from 'vitest';
import { buildTicketUrl, parseUtms, validateTicketUrl } from './checkout';

describe('URL do checkout (Kiwify), UTMs e fbclid', () => {
  it('extrai todas as chaves UTM e o fbclid da URL de entrada', () => {
    const utms = parseUtms(
      '?utm_source=ig&utm_medium=paid&utm_campaign=pm10k&utm_content=ad1&utm_term=palestrante&fbclid=IwAR123abc&foo=bar',
    );
    expect(utms).toEqual({
      utm_source: 'ig',
      utm_medium: 'paid',
      utm_campaign: 'pm10k',
      utm_content: 'ad1',
      utm_term: 'palestrante',
      fbclid: 'IwAR123abc',
    });
  });

  it('valida HTTPS real e bloqueia domínios fictícios em produção', () => {
    expect(validateTicketUrl('')).toBeNull();
    expect(validateTicketUrl('http://pay.kiwify.com.br/abc')).toBeNull();
    expect(validateTicketUrl('http://localhost:3000/evento', true)).toBe('http://localhost:3000/evento');
    expect(validateTicketUrl('https://exemplo.com.br/evento')).toBeNull();
    expect(validateTicketUrl('https://pay.kiwify.com.br/xyz123')).toBe('https://pay.kiwify.com.br/xyz123');
  });

  it('preserva UTMs e fbclid no redirecionamento para a Kiwify sem sobrescrever parâmetros existentes', () => {
    const finalUrl = buildTicketUrl('https://pay.kiwify.com.br/xyz123?utm_source=fixo&afid=99#checkout', {
      utm_source: 'ig',
      utm_campaign: 'quiz_pm10k',
      fbclid: 'IwZXh0bgNhZW0',
    });
    expect(finalUrl).toBe(
      'https://pay.kiwify.com.br/xyz123?utm_source=fixo&afid=99&utm_campaign=quiz_pm10k&fbclid=IwZXh0bgNhZW0#checkout',
    );
  });
});
