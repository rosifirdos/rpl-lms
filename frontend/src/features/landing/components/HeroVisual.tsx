/**
 * features/landing/components/HeroVisual.tsx
 *
 * Visual showcase hero (design-landing-page-baru.md §5.2):
 * - Lingkaran orbital konsentris tipis sebagai bingkai.
 * - Kartu utama (gradasi lime) + kartu sekunder (gradasi teal) bertumpuk.
 * - Widget statistik putih mengambang (bar chart mini) di kiri-atas.
 * - Badge kaca (glassmorphism) kehadiran di kanan-bawah.
 * - Ikon pada garis orbit di sisi kanan.
 *
 * Seluruh konten kartu bersifat ilustratif (data demo), bukan data pengguna
 * nyata. Region diberi label agar dapat diuji dan dibaca pembaca layar.
 */

import {
  HERO_ATTENDANCE,
  HERO_PRIMARY_CARD,
  HERO_SECONDARY_CARD,
  HERO_STAT_WIDGET,
} from '../landingContent';

/** Logo dual-circle putih di kartu utama (dekoratif). */
function DualCircle() {
  return (
    <span aria-hidden="true" className="flex items-center">
      <span className="h-5 w-5 rounded-full bg-landing-ink/80" />
      <span className="-ml-2 h-5 w-5 rounded-full bg-landing-ink/40" />
    </span>
  );
}

export function HeroVisual() {
  return (
    <section
      aria-label="Pratinjau antarmuka E-Learning Kampus"
      className="relative mx-auto w-full max-w-[26rem] animate-landing-scale-in px-2 py-6 [animation-delay:150ms] lg:px-0"
    >
      {/* Lingkaran orbital konsentris — dekoratif, bernapas pelan. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="absolute h-[20rem] w-[20rem] rounded-full border border-landing-lime/40 motion-safe:animate-landing-orbital sm:h-[24rem] sm:w-[24rem]" />
        <span className="absolute h-[15rem] w-[15rem] rounded-full border border-landing-lime/30 motion-safe:animate-landing-orbital [animation-delay:1.5s]" />
        <span className="absolute h-[10rem] w-[10rem] rounded-full border border-landing-lime/20 motion-safe:animate-landing-orbital [animation-delay:3s]" />
      </div>

      <div className="relative flex flex-col gap-4">
        {/* Kartu utama — gradasi lime (Kartu Mahasiswa). */}
        <article className="relative z-10 -rotate-3 rounded-3xl bg-gradient-to-br from-landing-lime-mid to-landing-lime-bright p-5 text-landing-ink shadow-xl shadow-landing-lime/20 transition-transform duration-500 motion-safe:hover:-rotate-2 motion-safe:hover:scale-[1.015]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-landing-ink/80">
              {HERO_PRIMARY_CARD.brand}
            </span>
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              contactless
            </span>
          </div>

          <p className="mt-6 font-landing-mono text-lg tracking-[0.14em] text-landing-ink">
            {HERO_PRIMARY_CARD.number}
          </p>

          <div className="mt-5 flex items-end justify-between">
            <span className="flex flex-col">
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-landing-ink/60">
                {HERO_PRIMARY_CARD.metaLabel}
              </span>
              <span className="text-sm font-semibold text-landing-ink">
                {HERO_PRIMARY_CARD.holder}
              </span>
            </span>
            <span className="flex flex-col items-end">
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-landing-ink/60">
                {HERO_PRIMARY_CARD.validLabel}
              </span>
              <span className="text-sm font-semibold text-landing-ink">
                {HERO_PRIMARY_CARD.validValue}
              </span>
            </span>
            <DualCircle />
          </div>
        </article>

        {/* Kartu sekunder — gradasi teal (Kartu Dosen), bertumpuk. */}
        <article className="relative z-0 -mt-6 ml-auto w-[88%] rotate-3 rounded-3xl bg-gradient-to-br from-landing-teal to-landing-teal-deep p-5 text-white shadow-xl shadow-landing-teal/20 transition-transform duration-500 motion-safe:hover:rotate-2 motion-safe:hover:scale-[1.015]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/80">
              {HERO_SECONDARY_CARD.brand}
            </span>
            <span className="text-sm font-bold italic tracking-tight text-white/90">
              {HERO_SECONDARY_CARD.network}
            </span>
          </div>

          {/* Chip EMV */}
          <span
            aria-hidden="true"
            className="mt-4 block h-6 w-9 rounded-md bg-gradient-to-br from-landing-lime-bright to-landing-lime-mid"
          />

          <p className="mt-3 font-landing-mono text-base tracking-[0.12em] text-white">
            {HERO_SECONDARY_CARD.number}
          </p>

          <div className="mt-4 flex items-end justify-between">
            <span className="flex flex-col">
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-white/60">
                {HERO_SECONDARY_CARD.metaLabel}
              </span>
              <span className="text-sm font-semibold text-white">
                {HERO_SECONDARY_CARD.holder}
              </span>
            </span>
            <span className="font-landing-mono text-xs text-white/80">
              {HERO_SECONDARY_CARD.validValue}
            </span>
          </div>
        </article>
      </div>

      {/* Widget statistik putih mengambang (kiri-atas). */}
      <div className="absolute -left-3 -top-5 z-20 w-36 rounded-2xl border border-landing-hairline bg-landing-surface p-3 shadow-xl motion-safe:animate-landing-float sm:-left-7">
        <p className="text-[11px] font-semibold text-landing-text">{HERO_STAT_WIDGET.title}</p>
        <div className="mt-2 flex h-12 items-end gap-1" aria-hidden="true">
          {HERO_STAT_WIDGET.bars.map((bar, index) => (
            <span
              key={index}
              className="w-full rounded-sm bg-landing-lime-deep/70"
              style={{ height: `${bar}%` }}
            />
          ))}
        </div>
        <dl className="mt-2 flex items-center justify-between">
          {HERO_STAT_WIDGET.items.map((item) => (
            <div key={item.label} className="flex flex-col">
              <dt className="text-[10px] text-landing-text-muted">{item.label}</dt>
              <dd className="text-sm font-bold tabular-nums text-landing-text">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Badge kaca kehadiran mengambang (kanan-bawah). */}
      <div className="absolute -right-1 bottom-4 z-20 flex items-center gap-2 rounded-full border border-white/50 bg-landing-surface/70 px-3 py-2 shadow-lg backdrop-blur-md motion-safe:animate-landing-float [animation-delay:2.4s] sm:-right-4">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-landing-forest text-white" aria-hidden="true">
          <span className="material-symbols-outlined text-[16px]">trending_up</span>
        </span>
        <span className="flex flex-col leading-none">
          <span className="text-[10px] font-medium text-landing-text-muted">
            {HERO_ATTENDANCE.label}
          </span>
          <span className="text-sm font-bold tabular-nums text-landing-text">
            {HERO_ATTENDANCE.value}
          </span>
        </span>
      </div>

      {/* Ikon pada garis orbit (kanan). */}
      <span
        aria-hidden="true"
        className="absolute right-2 top-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-landing-forest text-landing-lime shadow-lg motion-safe:animate-landing-float [animation-delay:1.2s]"
      >
        <span className="material-symbols-outlined text-[22px]">school</span>
      </span>
    </section>
  );
}
