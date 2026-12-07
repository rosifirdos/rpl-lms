/**
 * hooks/useDebouncedValue.ts
 *
 * Menunda propagasi nilai (mis. input pencarian) selama `delay` milidetik.
 * Dipakai pencarian global agar satu request dikirim setelah pengguna berhenti
 * mengetik, bukan pada setiap ketukan tombol.
 */

import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}