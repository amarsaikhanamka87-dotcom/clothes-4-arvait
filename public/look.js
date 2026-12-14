import { renderSiteChrome, setupMotion } from './chrome.js';
import { assetUrl } from './render.js';
import { setupBag, addToBag } from './bag.js';
import { setupZoom } from './zoom.js';
import { setupArrowNavigation } from './look-parts.js';
import { renderEditorialLook } from './look-editorial.js';
import { setupTilt } from './tilt.js';
import { setupSpin } from './spin.js';

const page = document.querySelector('[data-look-page]');

function renderLook(data) {
  const { look, previous, next } = data;
  document.title = `${look.title} — Дөрвөн Арвайт`;
  renderEditorialLook(page, data);

  page.querySelector('[data-add-look]').addEventListener('click', () => addToBag(look));
  setupZoom({ trigger: page.querySelector('[data-zoom-open]'), imageUrl: assetUrl(look.image), title: look.title });
  const tiltStage = page.querySelector('[data-tilt-stage]');
  if (tiltStage) setupTilt(tiltStage);
  const spinStage = page.querySelector('[data-spin-stage]');
  if (spinStage) setupSpin(spinStage, data.story.presentation.spin);
  setupMotion();
  setupArrowNavigation(previous, next);
}

async function start() {
  renderSiteChrome();
  setupBag();
  const lookId = window.location.pathname.split('/').filter(Boolean).pop();
  try {
    const response = await fetch(`/api/looks/${encodeURIComponent(lookId)}`);
    if (response.status === 404) {
      page.innerHTML = '<p class="look-status">Ийм дээл олдсонгүй. <a href="/#collection">Цуглуулга руу буцах</a></p>';
      return;
    }
    if (!response.ok) throw new Error('look request failed');
    renderLook(await response.json());
  } catch {
    page.innerHTML = '<p class="look-status">Мэдээлэл ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>';
  }
}

start();
