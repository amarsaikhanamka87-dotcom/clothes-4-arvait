import { assetUrl } from './render.js';

// Markup shared by both detail-page layouts.
export function escapeHtml(text) {
  const element = document.createElement('span');
  element.textContent = text;
  return element.innerHTML;
}

function pagerLink(look, label, direction) {
  return `
    <a class="pager-link pager-${direction}" href="/looks/${look.id}">
      <span class="pager-thumb"><img src="${assetUrl(look.image)}" alt="" loading="lazy"></span>
      <span class="pager-text"><small>${label}</small>${escapeHtml(look.title)}</span>
    </a>`;
}

function relatedItem(look) {
  return `
    <a class="related-item reveal" href="/looks/${look.id}">
      <span class="related-media"><img src="${assetUrl(look.image)}" alt="${escapeHtml(look.title)}" loading="lazy"></span>
      <span class="related-name">${escapeHtml(look.title)}</span>
      <span class="related-category">${escapeHtml(look.category)}</span>
    </a>`;
}

export function pagerAndRelated({ previous, next, related }) {
  return `
    <nav class="look-pager" aria-label="Өмнөх, дараах дээл">
      ${pagerLink(previous, '← Өмнөх', 'previous')}
      <a class="pager-all" href="/#collection">Бүх цуглуулга</a>
      ${pagerLink(next, 'Дараах →', 'next')}
    </nav>

    <section class="look-related">
      <div class="ornament-divider"><img src="/images/logo.jpg" alt=""></div>
      <h2>Цуглуулгаас</h2>
      <div class="related-grid">${related.map(relatedItem).join('')}</div>
    </section>`;
}

export function setupArrowNavigation(previous, next) {
  document.addEventListener('keydown', (event) => {
    if (document.querySelector('[data-zoom]').open || event.target.closest('input, textarea')) return;
    if (event.key === 'ArrowLeft') window.location.href = `/looks/${previous.id}`;
    if (event.key === 'ArrowRight') window.location.href = `/looks/${next.id}`;
  });
}
