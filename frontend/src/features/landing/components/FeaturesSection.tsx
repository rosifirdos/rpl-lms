/**
 * features/landing/components/FeaturesSection.tsx
 *
 * Features section (design-landing-page-baru.md §5.4, id="fitur"):
 * - Header bar: badge hijau hutan "Fitur" + teks kecil di kanan.
 * - Pernyataan besar dengan sorotan hijau ("kejelasan akademik") dan teal
 *   ("manajemen kelas").
 * - Grid 4 kolom kartu fitur vertikal dengan watermark ikon halus.
 *
 * Responsif: 1 kolom mobile → 2 kolom tablet → 4 kolom desktop (design §6).
 */

import type { FeatureCard, FeatureTone } from '../landingContent';
import { FEATURE_CARDS } from '../landingContent';
import { Reveal } from './Reveal';
import { cn } from '../../../utils/cn';

/** Gaya per tone kartu fitur. */
const TONE_CLASSES: Record<
  FeatureTone,
  { card: string; title: string; body: string; watermark: string }
> = {
  visual: {
    card: 'border border-landing-hairline bg-landing-surface text-landing-text',
    title: 'text-landing-text',
    body: 'text-landing-text-muted',
    watermark: 'text-landing-lime-deep',
  },
  deep: {
    card: 'border border-transparent bg-landing-lime-deep text-landing-ink',
    title: 'text-landing-ink',
    body: 'text-landing-ink/80',
    watermark: 'text-landing-ink',
  },
  mid: {
    card: 'border border-transparent bg-landing-lime-mid text-landing-ink',
    title: 'text-landing-ink',
    body: 'text-landing-ink/80',
    watermark: 'text-landing-ink',
  },
  bright: {
    card: 'border border-transparent bg-landing-lime text-landing-ink',
    title: 'text-landing-ink',
    body: 'text-landing-ink/80',
    watermark: 'text-landing-ink',
  },
};

function FeatureCardItem({ card }: { card: FeatureCard }) {
  const tone = TONE_CLASSES[card.tone];

  return (
    <article
      className={cn(
        'relative flex h-full flex-col overflow-hidden rounded-3xl p-6 transition-all duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-xl lg:min-h-[20rem]',
        tone.card
      )}
    >
      {/* Watermark ikon halus di latar kartu. */}
      {card.watermark && (
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -bottom-6 -right-4 text-[7rem] leading-none opacity-10',
            tone.watermark
          )}
        >
          <span className="material-symbols-outlined text-[7rem]">{card.watermark}</span>
        </span>
      )}

      <span
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-2xl',
          card.tone === 'visual' ? 'bg-landing-lime text-landing-ink' : 'bg-white/20'
        )}
        aria-hidden="true"
      >
        <span className="material-symbols-outlined text-[24px]">{card.icon}</span>
      </span>

      <h3 className={cn('mt-5 text-lg font-semibold tracking-tight', tone.title)}>
        {card.title}
      </h3>
      <p className={cn('relative mt-auto pt-4 text-sm leading-relaxed', tone.body)}>
        {card.description}
      </p>
    </article>
  );
}

export function FeaturesSection() {
  return (
    <section
      id="fitur"
      aria-label="Fitur utama E-Learning Kampus"
      className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Header bar */}
      <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex w-fit items-center rounded-full bg-landing-forest px-4 py-1.5 text-[12px] font-medium text-white">
          Fitur
        </span>
        <p className="text-sm text-landing-text-muted">
          Semua yang Anda butuhkan, tanpa yang tidak perlu.
        </p>
      </Reveal>

      {/* Pernyataan besar */}
      <Reveal delay={80}>
        <h2 className="mt-6 max-w-4xl text-display-section text-landing-text">
          Satu platform untuk{' '}
          <span className="text-landing-forest-soft">kejelasan akademik</span> dan{' '}
          <span className="text-landing-teal">manajemen kelas</span> yang rapi.
        </h2>
      </Reveal>

      {/* Grid 4 kolom */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURE_CARDS.map((card, index) => (
          <Reveal key={card.title} delay={index * 90} className="h-full">
            <FeatureCardItem card={card} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
