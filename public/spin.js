// True 360 viewer. Runs only with real turntable frames listed in look-details.json (presentation.spin).
const AUTO_FRAMES_PER_SECOND = 6;
const DRAG_PX_PER_FRAME = 9;
const RESUME_DELAY_MS = 2500;

export function frameUrls(spin) {
  return Array.from({ length: spin.count }, (_, index) => `/${spin.pattern.replace('{n}', String(index + 1).padStart(2, '0'))}`);
}

export function setupSpin(stage, spin) {
  const image = stage.querySelector('[data-spin-image]');
  const urls = frameUrls(spin);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let drag = null;
  let resumeAt = 0;
  let lastStep = 0;

  urls.forEach((url) => { new Image().src = url; });

  function show(nextIndex) {
    index = (nextIndex + urls.length) % urls.length;
    image.src = urls[index];
  }

  function tick(time) {
    const isAuto = !reduceMotion && !drag && time > resumeAt;
    if (isAuto && time - lastStep > 1000 / AUTO_FRAMES_PER_SECOND) {
      show(index + 1);
      lastStep = time;
    }
    requestAnimationFrame(tick);
  }

  stage.addEventListener('pointerdown', (event) => {
    drag = { startX: event.clientX, startIndex: index };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', (event) => {
    if (!drag) return;
    show(drag.startIndex - Math.round((event.clientX - drag.startX) / DRAG_PX_PER_FRAME));
  });
  const release = () => {
    drag = null;
    resumeAt = performance.now() + RESUME_DELAY_MS;
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    resumeAt = performance.now() + RESUME_DELAY_MS;
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  });

  requestAnimationFrame(tick);
}
