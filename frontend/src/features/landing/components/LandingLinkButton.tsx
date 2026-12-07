/**
 * features/landing/components/LandingLinkButton.tsx
 *
 * Tautan bergaya tombol untuk landing page. Memakai <Link> untuk rute
 * internal dan <a> untuk anchor in-page agar semantik HTML tetap benar.
 *
 * Varian mengikuti design-landing-page-baru.md §4:
 * - `primary` — pill lime penuh (CTA utama, teks gelap #111827).
 * - `dark`    — pill hijau hutan (aksi sekunder di atas kanvas terang).
 * - `ghost`   — pill outline tipis (aksi tersier).
 * Semua varian menjaga target sentuh minimal 44px.
 */

import type { ReactNode, MouseEventHandler } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../../utils/cn';

export type LandingLinkVariant = 'primary' | 'dark' | 'ghost';

const variantClasses: Record<LandingLinkVariant, string> = {
  primary: 'bg-landing-lime text-landing-ink hover:bg-landing-lime-mid shadow-sm',
  dark: 'bg-landing-forest text-white hover:bg-landing-forest-soft shadow-sm',
  ghost: 'border border-landing-hairline text-landing-text hover:bg-landing-text/5',
};

export interface LandingLinkButtonProps {
  /** Rute internal — memakai <Link> React Router. */
  to?: string;
  /** Anchor in-page (mis. "#fitur") — memakai <a>. */
  href?: string;
  variant?: LandingLinkVariant;
  icon?: ReactNode;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  className?: string;
  children: ReactNode;
}

export function LandingLinkButton({
  to,
  href,
  variant = 'primary',
  icon,
  onClick,
  className,
  children,
}: LandingLinkButtonProps) {
  const classes = cn(
    'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-200',
    'motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest',
    variantClasses[variant],
    className
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes}>
        {icon}
        {children}
      </Link>
    );
  }

  return (
    <a href={href} onClick={onClick} className={classes}>
      {icon}
      {children}
    </a>
  );
}
