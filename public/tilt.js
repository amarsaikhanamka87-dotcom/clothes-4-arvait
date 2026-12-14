// 2.5D presentation: the original photograph turns as one rigid plane, so no pixel is stretched or invented.
const AUTO_ANGLE = 4;
const AUTO_PERIOD_MS = 12000;
const DRAG_ANGLE = 10;
const DRAG_DISTANCE_PX = 220;
const RESUME_DELAY_MS = 1800;
const CLICK_TOLERANCE_PX = 6;
const EASING = 0.08;

export function setupTilt(stage) {
  const plane = stage.querySelector('[data-tilt-plane]');
  if (!plane || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  stage.classList.add('is-tilting');
  let current = 0;
  let target = 0;
  let drag = null;
  let resumeAt = 0;
  let wasDragged = false;

  function frame(time) {
    if (!drag && time > resumeAt) target = Math.sin((time / AUTO_PERIOD_MS) * Math.PI * 2) * AUTO_ANGLE;
    current += (target - current) * EASING;
    plane.style.transform = `rotateY(${current.toFixed(2)}deg) rotateX(${(Math.abs(current) * 0.12).toFixed(2)}deg)`;
    stage.style.setProperty('--sheen-x', `${50 + current * 4}%`);
    requestAnimationFrame(frame);
  }

  stage.addEventListener('pointerdown', (event) => {
    drag = { startX: event.clientX, startAngle: current };
    wasDragged = false;
  });
  stage.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > CLICK_TOLERANCE_PX) wasDragged = true;
    const angle = drag.startAngle + (distance / DRAG_DISTANCE_PX) * DRAG_ANGLE;
    target = Math.max(-DRAG_ANGLE, Math.min(DRAG_ANGLE, angle));
  });
  const release = () => {
    if (!drag) return;
    drag = null;
    target = 0;
    resumeAt = performance.now() + RESUME_DELAY_MS;
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('pointerleave', release);
  // A drag must not open the zoom dialog; a plain click still does.
  stage.addEventListener('click', (event) => {
    if (!wasDragged) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    wasDragged = false;
  }, true);

  requestAnimationFrame(frame);
}
