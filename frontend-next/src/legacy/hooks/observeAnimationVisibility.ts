/**
 * Decorative animation visibility lifecycle. Invoke only in a mounted client effect.
 * Start before entering the viewport to avoid a visible startup hitch.
 * No animation settings, DOM visibility, or accessibility state are changed.
 */
export function observeAnimationVisibility(element: Element, onChange: (active: boolean) => void, rootMargin = '100px 0px') {
  let inRange = typeof IntersectionObserver === 'undefined';
  let previous: boolean | undefined;
  let disposed = false;
  const sync = () => {
    if (disposed) return;
    const active = inRange && !document.hidden;
    if (active === previous) return;
    previous = active;
    onChange(active);
  };
  const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(
    ([entry]) => {
      if (!entry || disposed) return;
      inRange = entry.isIntersecting;
      sync();
    },
    { rootMargin, threshold: 0 }
  );
  observer?.observe(element);
  document.addEventListener('visibilitychange', sync);
  sync();
  return () => {
    disposed = true;
    observer?.disconnect();
    document.removeEventListener('visibilitychange', sync);
  };
}
