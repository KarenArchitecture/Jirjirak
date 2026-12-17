import { useCallback, useEffect, useRef } from 'react';

/** One pending timeout per interaction, with automatic unmount cleanup. */
export function useRestartableTimeout() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancel = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);
  const schedule = useCallback((callback: () => void, delay: number) => {
    cancel();
    timer.current = setTimeout(() => {
      timer.current = null;
      callback();
    }, delay);
  }, [cancel]);
  useEffect(() => cancel, [cancel]);
  return { schedule, cancel };
}
