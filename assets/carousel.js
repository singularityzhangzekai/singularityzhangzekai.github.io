document.querySelectorAll('.hero-gallery').forEach(gallery => {
  const slides = [...gallery.querySelectorAll('.hero-slide')];
  const controls = gallery.querySelector('.carousel-controls');
  const choices = [...controls.querySelectorAll('.slide-choice')];
  const playback = controls.querySelector('.playback');
  const symbol = playback.querySelector('.playback-symbol');
  const scope = gallery.closest('.hero') || gallery;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !reducedMotion.matches;
  let userChosePlayback = false;
  let hovered = matchMedia('(hover: hover)').matches && scope.matches(':hover');
  let focused = scope.contains(document.activeElement);
  let index = 0;
  let timer;
  let startTouch = null;

  function schedule() {
    clearTimeout(timer);
    if (enabled && !hovered && !focused && !document.hidden) {
      timer = setTimeout(() => show(index + 1), 6500);
    }
  }

  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      slide.hidden = position !== index;
      choices[position].setAttribute('aria-pressed', String(position === index));
    });
    schedule();
  }

  function updatePlayback() {
    const label = enabled ? playback.dataset.pauseLabel : playback.dataset.playLabel;
    playback.setAttribute('aria-label', label);
    playback.title = label;
    playback.dataset.playing = String(enabled);
    symbol.textContent = enabled ? 'Ⅱ' : '▶';
    schedule();
  }

  playback.addEventListener('click', () => {
    userChosePlayback = true;
    enabled = !enabled;
    updatePlayback();
  });
  choices.forEach((choice, i) => choice.addEventListener('click', () => show(i)));
  controls.addEventListener('keydown', event => {
    const offsets = { ArrowLeft: -1, ArrowRight: 1 };
    if (!Object.hasOwn(offsets, event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    show(index + offsets[event.key]);
    choices[index].focus({ preventScroll: true });
  });

  scope.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    hovered = true;
    schedule();
  });
  scope.addEventListener('pointerleave', () => {
    hovered = false;
    schedule();
  });
  scope.addEventListener('focusin', () => {
    focused = true;
    schedule();
  });
  scope.addEventListener('focusout', event => {
    focused = scope.contains(event.relatedTarget);
    schedule();
  });
  scope.addEventListener('touchstart', event => {
    const isControl = event.target.closest('a, button, input, textarea, select');
    startTouch = event.touches.length === 1 && !isControl ? event.changedTouches[0] : null;
  }, { passive: true });
  scope.addEventListener('touchcancel', () => { startTouch = null; }, { passive: true });
  scope.addEventListener('touchend', event => {
    if (!startTouch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - startTouch.clientX;
    const dy = end.clientY - startTouch.clientY;
    const sameTouch = end.identifier === startTouch.identifier;
    startTouch = null;
    if (sameTouch && Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      show(index + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches || !userChosePlayback) enabled = !reducedMotion.matches;
    updatePlayback();
  });
  controls.hidden = false;
  updatePlayback();
});
