import { useCallback, useEffect, useRef, useState } from 'react';

const TRANSITION_MS = 180;

/** Adds a shared Escape and exit-transition lifecycle to a modal. */
export function useModalDismiss(isOpen: boolean, onClose: () => void) {
  const [isClosing, setIsClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const requestClose = useCallback(() => {
    if (!isOpen || isClosing) return;
    setIsClosing(true);
    timer.current = setTimeout(() => {
      setIsClosing(false);
      closeRef.current();
    }, TRANSITION_MS);
  }, [isClosing, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, requestClose]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return { isClosing, requestClose };
}
