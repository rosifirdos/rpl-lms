/**
 * features/landing/components/Reveal.tsx
 *
 * Pembungkus animasi "muncul saat digulir" untuk landing page. Elemen mulai
 * transparan + bergeser sedikit, lalu bergerak ke posisi akhir ketika masuk
 * viewport (IntersectionObserver). Tujuannya menghilangkan kesan kaku tanpa
 * menambah dependensi animasi baru.
 *
 * Perilaku penting:
 * - `prefers-reduced-motion: reduce` → elemen langsung tampil tanpa gerak
 *   (ditangani juga di index.css sebagai lapisan pengaman).
 * - Lingkungan tanpa IntersectionObserver (mis. jsdom saat unit test) →
 *   elemen langsung tampil agar konten tidak tersembunyi.
 * - Setiap elemen hanya dianimasikan sekali (`unobserve` setelah terlihat),
 *   sehingga menggulir naik-turun tidak memicu animasi berulang.
 *
 * Gaya transisi `landing-reveal` / `is-visible` didefinisikan di index.css.
 */

import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../../utils/cn';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'fade';

export interface RevealProps {
  children: ReactNode;
  /** Arah asal gerakan. `up` = naik dari bawah (default). */
  direction?: RevealDirection;
  /** Jeda transisi (ms) untuk efek bertahap antar item. */
  delay?: number;
  /** Ambang visibilitas IntersectionObserver (0–1). Default 0.15. */
  threshold?: number;
  className?: string;
  style?: CSSProperties;
}

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  threshold = 0.15,
  className,
  style,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    // Tanpa IntersectionObserver (jsdom/lingkungan lama): tampilkan langsung.
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    // Hormati preferensi pengguna yang mengurangi animasi.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div
      ref={ref}
      data-reveal={direction}
      className={cn('landing-reveal', visible && 'is-visible', className)}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}