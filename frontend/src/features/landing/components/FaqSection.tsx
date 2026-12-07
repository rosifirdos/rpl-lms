/**
 * features/landing/components/FaqSection.tsx
 *
 * FAQ ringkas halaman publik (id="faq"). Memakai elemen native
 * <details>/<summary> — aksesibel dan berfungsi tanpa state tambahan.
 * Section menjadi target anchor nav "FAQ" dan FAB bantuan.
 */

import { FAQ_ITEMS } from '../landingContent';
import { Reveal } from './Reveal';

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-label="Pertanyaan umum"
      className="mx-auto w-full max-w-3xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28"
    >
      <Reveal className="text-center">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-landing-text-muted">
          FAQ
        </p>
        <h2 className="mt-3 text-display-section text-landing-text">Pertanyaan Umum</h2>
      </Reveal>

      <div className="mt-8 flex flex-col gap-3">
        {FAQ_ITEMS.map((item, index) => (
          <Reveal key={item.question} delay={index * 70}>
            <details className="group rounded-2xl border border-landing-hairline bg-landing-surface transition-colors duration-200 hover:border-landing-forest/30">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 text-sm font-semibold text-landing-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[20px] text-landing-text-muted transition-transform duration-300 group-open:rotate-180"
                >
                  expand_more
                </span>
              </summary>
              <p className="motion-safe:group-open:animate-landing-fade-in px-5 pb-4 text-sm leading-relaxed text-landing-text-muted">
                {item.answer}
              </p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}