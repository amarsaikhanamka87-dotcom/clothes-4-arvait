// Backdrop behind the runway: a blue ground and the Дөрвөн Арвайт emblem on its own layer.
// Scrolling through the runway slides the layers at different speeds and turns the emblem;
// the pointer tilts them slightly.
function layer(depth, className, content) {
  return `<div class="scene-layer ${className}" data-depth="${depth}">${content}</div>`;
}

function sceneMarkup() {
  return `
    ${layer(0.2, 'scene-ground', '<div class="scene-frame"></div>')}
    ${layer(0.5, 'scene-seal-layer', '<div class="scene-seal"><img src="/images/logo-emblem.png" alt=""></div>')}
    <div class="scene-shade"></div>`;
}

export function setupRunwayScene({ stage, section }) {
  const scene = document.createElement('div');
  scene.className = 'stage-scene';
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML = sceneMarkup();
  stage.prepend(scene);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const layers = [...scene.querySelectorAll('[data-depth]')].map((element) => ({ element, depth: Number(element.dataset.depth) }));
  const seal = scene.querySelector('.scene-seal');
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0, progress: 0 };
  let visible = false;
  let frame = 0;

  function scrollProgress() {
    const rect = section.getBoundingClientRect();
    const range = rect.height - window.innerHeight;
    return range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
  }

  function tick() {
    eased.x += (pointer.x - eased.x) * 0.06;
    eased.y += (pointer.y - eased.y) * 0.06;
    eased.progress += (scrollProgress() - eased.progress) * 0.12;
    const travel = eased.progress - 0.5;
    layers.forEach(({ element, depth }) => {
      const x = -travel * depth * 260 + eased.x * depth * 22;
      const y = -travel * depth * 40 + eased.y * depth * 14;
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
    seal.style.setProperty('--turn', `${(eased.progress * 120).toFixed(2)}deg`);
    frame = visible ? requestAnimationFrame(tick) : 0;
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scene.classList.toggle('is-playing', visible);
    if (visible && !frame) frame = requestAnimationFrame(tick);
  }).observe(stage);

  stage.addEventListener('pointermove', (event) => {
    const rect = stage.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  stage.addEventListener('pointerleave', () => { pointer.x = 0; pointer.y = 0; });
}
