// Full-screen zoom for an existing photograph: click toggles magnification, pointer position pans.
const ZOOM_SCALE = 2.4;

export function setupZoom({ trigger, imageUrl, title }) {
  const dialog = document.querySelector('[data-zoom]');
  const frame = dialog.querySelector('[data-zoom-frame]');
  const image = dialog.querySelector('[data-zoom-image]');
  image.src = imageUrl;
  image.alt = title;

  function setZoomed(isZoomed) {
    frame.classList.toggle('is-zoomed', isZoomed);
    image.style.transform = isZoomed ? `scale(${ZOOM_SCALE})` : '';
  }

  function panTo(clientX, clientY) {
    const bounds = frame.getBoundingClientRect();
    const x = ((clientX - bounds.left) / bounds.width) * 100;
    const y = ((clientY - bounds.top) / bounds.height) * 100;
    image.style.transformOrigin = `${x}% ${y}%`;
  }

  trigger.addEventListener('click', () => {
    setZoomed(false);
    dialog.showModal();
    frame.focus();
  });
  frame.addEventListener('click', (event) => {
    panTo(event.clientX, event.clientY);
    setZoomed(!frame.classList.contains('is-zoomed'));
  });
  frame.addEventListener('pointermove', (event) => {
    if (frame.classList.contains('is-zoomed')) panTo(event.clientX, event.clientY);
  });
  frame.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    image.style.transformOrigin = '50% 35%';
    setZoomed(!frame.classList.contains('is-zoomed'));
  });
  dialog.querySelector('[data-zoom-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
