import { useEffect, useState } from 'react';

/** Vira true quando `pending` dura mais que `delay` milissegundos. */
export function useSlow(pending, delay = 3000) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!pending) return undefined;
    const timer = setTimeout(() => setSlow(true), delay);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [pending, delay]);
  return slow;
}
