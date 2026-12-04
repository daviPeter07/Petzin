import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhatsAppPhone } from '@/components/whatsapp/whatsapp-phone';

describe('WhatsAppPhone', () => {
  it('abre a conversa no WhatsApp com o número do tutor', () => {
    render(<WhatsAppPhone phone="92991234567" />);
    const link = screen.getByRole('link', { name: /\(92\) 99123-4567/ });
    expect(link).toHaveAttribute('href', 'https://wa.me/5592991234567');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('número que não serve para WhatsApp fica só como texto', () => {
    render(<WhatsAppPhone phone="123" />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
