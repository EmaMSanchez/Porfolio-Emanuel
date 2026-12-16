export function initReel(portal: HTMLElement) {
  const slides = [...portal.querySelectorAll('picture')];
  const link = portal.querySelector<HTMLAnchorElement>('.reel-link')!;
  const name = link.querySelector('span')!;
  const counter = portal.querySelector('.reel-counter b')!;
  const toggle = portal.querySelector<HTMLButtonElement>('.reel-toggle')!;
  const pauseLabel = toggle.getAttribute('aria-label')!;
  let current = 0;
  let visible = false;
  let paused = false;
  let timer: number | undefined;

  function schedule() {
    window.clearTimeout(timer);
    if (portal.inert || !visible || paused || document.hidden) return;
    timer = window.setTimeout(() => move(1), 4000);
  }

  function move(step: number) {
    current = (current + step + slides.length) % slides.length;
    // Recycle the far slide offscreen instead of animating it across the centre.
    const half = Math.floor(slides.length / 2);
    slides.forEach((slide, i) => {
      const offset = (i - current + half + slides.length) % slides.length - half;
      const previous = Number(slide.style.getPropertyValue('--offset'));
      slide.toggleAttribute('data-wrap', !step || Math.abs(previous - offset) > 1);
      slide.toggleAttribute('data-current', offset === 0);
      slide.style.setProperty('--offset', String(offset));
    });
    link.href = slides[current].dataset.href!;
    name.textContent = slides[current].dataset.name!;
    counter.textContent = String(current + 1).padStart(2, '0');
    schedule();
  }

  function pause(value: boolean) {
    paused = value;
    toggle.classList.toggle('paused', value);
    toggle.setAttribute('aria-label', value ? toggle.dataset.play! : pauseLabel);
    link.setAttribute('aria-live', value ? 'polite' : 'off');
    schedule();
  }

  portal.querySelector('.reel-prev')!.addEventListener('click', () => move(-1));
  portal.querySelector('.reel-next')!.addEventListener('click', () => move(1));
  toggle.addEventListener('click', () => pause(!paused));
  portal.addEventListener('focusin', event => {
    if (event.target instanceof Element && event.target.matches(':focus-visible')) pause(true);
  });
  portal.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    pause(true);
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });

  let start: Touch | undefined;
  function horizontalDistance(event: TouchEvent) {
    if (!start) return 0;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    return Math.abs(dx) > Math.abs(dy) ? dx : 0;
  }
  portal.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : undefined;
    window.clearTimeout(timer);
  }, { passive: true });
  // Keep vertical scrolling native, but stop a horizontal fling from swallowing the next tap.
  portal.addEventListener('touchmove', event => {
    if (event.cancelable && Math.abs(horizontalDistance(event)) > 8) event.preventDefault();
  }, { passive: false });
  portal.addEventListener('touchend', event => {
    const dx = horizontalDistance(event);
    start = undefined;
    if (Math.abs(dx) > 40) {
      if (event.cancelable) event.preventDefault();
      move(dx < 0 ? 1 : -1);
    } else schedule();
  });
  portal.addEventListener('touchcancel', () => {
    start = undefined;
    schedule();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .5;
    schedule();
  }, { threshold: .5 }).observe(portal);
  document.addEventListener('visibilitychange', schedule);
  move(0);

  return (open: boolean) => {
    if (portal.inert === !open) return;
    portal.inert = !open;
    // Once visible, prepare even the offscreen covers for rapid manual navigation.
    if (open) portal.querySelectorAll('img').forEach(img => img.loading = 'eager');
    schedule();
  };
}
