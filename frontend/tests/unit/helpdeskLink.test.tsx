/**
 * tests/unit/helpdeskLink.test.tsx
 *
 * Memastikan tautan helpdesk tidak lagi menunjuk ke domain placeholder.
 * Saat `VITE_HELPDESK_URL` belum dikonfigurasi, komponen harus membuka dialog
 * bantuan in-app yang menampilkan kanal kontak resmi.
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import HelpdeskLink from '@/features/helpdesk/HelpdeskLink';

describe('HelpdeskLink', () => {
  it('membuka dialog bantuan in-app ketika portal eksternal belum dikonfigurasi', async () => {
    const user = userEvent.setup();
    render(<HelpdeskLink className="link">IT Helpdesk Kampus</HelpdeskLink>);

    const trigger = screen.getByRole('button', { name: 'IT Helpdesk Kampus' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');

    await user.click(trigger);

    expect(screen.getByRole('dialog', { name: 'Hubungi IT Kampus' })).toBeInTheDocument();
    expect(screen.getByText('Unit IT Kampus, Gedung B Lantai 2')).toBeInTheDocument();
    expect(screen.getByText('Senin–Jumat, 08.00–16.00 WIB')).toBeInTheDocument();
    // Tidak ada tautan eksternal ke domain mati saat env belum diisi.
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});