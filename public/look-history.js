import { escapeHtml } from './look-parts.js';

// "Түүх, утга учир": background researched from open sources, kept apart from the brand's own words.
function sourceLinks(sources) {
  if (sources.length === 0) return '';
  const links = sources.map((source) =>
    `<a class="ed-source" href="${escapeHtml(source.url)}" target="_blank" rel="noopener">${escapeHtml(source.title)} ↗</a>`).join('');
  return `<p class="ed-history-sources">${links}</p>`;
}

export function historySection(history) {
  if (history.length === 0) return '';
  const items = history.map((item) => `
    <li class="ed-history-item">
      <h3>${escapeHtml(item.heading)}</h3>
      <p>${escapeHtml(item.text)}</p>
      ${sourceLinks(item.sources)}
    </li>`).join('');
  return `
    <section class="ed-section ed-history">
      <h2>Түүх, утга учир</h2>
      <p class="ed-hint">Нээлттэй эх сурвалжаас судалж бичсэн ерөнхий мэдээлэл. Брэндийн тайлбар биш. Бэлгэдлийн тайлбар нь уламжлалт ойлголт.</p>
      <ol class="ed-history-list">${items}</ol>
    </section>`;
}
