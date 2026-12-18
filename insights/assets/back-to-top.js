(() => {
  const button = document.querySelector('[data-back-to-top]');
  if (!button) return;
  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const updateVisibility = () => {
    button.classList.toggle('is-visible', window.scrollY > 520);
  };

  window.addEventListener('scroll', updateVisibility, { passive: true });
  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    document.querySelector('.logo')?.focus({ preventScroll: true });
  });
  updateVisibility();
})();
