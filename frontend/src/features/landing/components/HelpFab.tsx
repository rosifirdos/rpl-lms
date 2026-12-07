/**
 * features/landing/components/HelpFab.tsx
 *
 * Floating Action Button bantuan di pojok kanan bawah landing page:
 * latar lime dengan ikon hijau hutan, mengarah ke section FAQ (#faq) —
 * satu-satunya kanal bantuan yang benar-benar ada, tanpa tautan fiktif.
 */

export function HelpFab() {
  return (
    <a
      href="#faq"
      aria-label="Pusat bantuan (FAQ)"
      title="Pusat bantuan (FAQ)"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-landing-lime text-landing-ink shadow-xl transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
    >
      <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
        support_agent
      </span>
    </a>
  );
}