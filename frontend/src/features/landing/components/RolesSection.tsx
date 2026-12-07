/**
 * features/landing/components/RolesSection.tsx
 *
 * Section peran (target anchor nav "Peran", id="peran"): Admin, Dosen, dan
 * Mahasiswa — menjelaskan kemampuan inti tiap peran dalam sistem LMS.
 *
 * Responsif: 1 kolom mobile → 3 kolom desktop.
 */

import type { RoleCard } from '../landingContent';
import { ROLE_CARDS } from '../landingContent';
import { Reveal } from './Reveal';

const TONE_CLASSES: Record<RoleCard['tone'], { card: string; badge: string; body: string }> = {
  forest: {
    card: 'bg-landing-forest text-white',
    badge: 'bg-white/15 text-white',
    body: 'text-white/85',
  },
  teal: {
    card: 'bg-landing-teal text-white',
    badge: 'bg-white/15 text-white',
    body: 'text-white/85',
  },
  lime: {
    card: 'bg-landing-lime text-landing-ink',
    badge: 'bg-landing-ink/10 text-landing-ink',
    body: 'text-landing-ink/80',
  },
};

export function RolesSection() {
  return (
    <section
      id="peran"
      aria-label="Peran dalam sistem"
      className="mx-auto w-full max-w-[1200px] px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20"
    >
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-landing-text-muted">
          Peran
        </p>
        <h2 className="mt-3 text-display-section text-landing-text">
          Satu Sistem, Tiga Peran
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-landing-text-muted sm:text-base">
          Admin, Dosen, dan Mahasiswa bekerja dalam satu alur yang jelas dan
          saling terhubung.
        </p>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {ROLE_CARDS.map((role, index) => {
          const tone = TONE_CLASSES[role.tone];
          return (
            <Reveal key={role.badge} delay={index * 110} className="h-full">
              <article
                className={`flex h-full flex-col rounded-3xl p-6 transition-all duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-xl ${tone.card}`}
              >
                <span
                  className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${tone.badge}`}
                >
                  {role.badge}
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">{role.title}</h3>
                <p className={`mt-1 text-sm leading-relaxed ${tone.body}`}>{role.description}</p>
                <ul className="mt-5 flex flex-col gap-2">
                  {role.points.map((point) => (
                    <li key={point} className={`flex items-start gap-2 text-sm ${tone.body}`}>
                      <span
                        className="material-symbols-outlined mt-0.5 text-[16px]"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
