import { assetUrl } from './render.js';
import { escapeHtml } from './look-parts.js';
import { addToBag } from './bag.js';
import { COLORS } from './finder-options.js';

const COLOR_LABELS = Object.fromEntries(COLORS);

function swatches(colors) {
  return colors.map((color) => `<span class="finder-swatch"><i class="swatch swatch-${color}"></i>${COLOR_LABELS[color] ?? color}</span>`).join('');
}

function readingCard(reading) {
  const kind = [...reading.ownColors, ...reading.motherColors];
  return `
    <article class="finder-reading">
      <p class="finder-reading-label">${escapeHtml(reading.label)} · ${reading.year} он</p>
      <h3>${reading.title} жил <small>${reading.colorTitle}</small></h3>
      <dl>
        <div><dt>Сүүдэр нас</dt><dd>${reading.shadowAge}</dd></div>
        <div><dt>Тохирох өнгө</dt><dd>${swatches(kind)}<small>Өөрийн ба тэтгэх (${reading.motherName}) махбод</small></dd></div>
        <div><dt>Харш өнгө</dt><dd>${swatches(reading.harshColors)}<small>Дарах (${reading.enemyName}) махбод</small></dd></div>
      </dl>
    </article>`;
}

export function renderReadings(container, readings, lunarYear) {
  if (readings.length === 0) {
    container.innerHTML = '<p class="finder-empty">Төрсөн оноо оруулбал жил, сүүдэр нас, тохирох болон харш өнгийг тань гаргана.</p>';
    return;
  }
  container.innerHTML = `
    <div class="finder-readings">${readings.map(readingCard).join('')}</div>
    <p class="finder-hint">Сүүдэр насыг ${lunarYear} оны цагаан сараас эхэлсэн жилээр тооцов. Цагаан сарын өдрөөс хамаарч нэг жилийн зөрүү гарч болно.</p>`;
}

function badges(notes) {
  return notes.map((note) => `<span class="finder-badge ${note === 'Харш өнгө' ? 'is-harsh' : ''}">${note}</span>`).join('');
}

function lookCard({ look, notes }) {
  const card = document.createElement('article');
  card.className = 'finder-card';
  card.innerHTML = `
    <a class="finder-card-media" href="/looks/${look.id}"><img src="${assetUrl(look.image)}" alt="${escapeHtml(look.title)}" loading="lazy"></a>
    <div class="finder-card-body">
      <p class="finder-card-meta"><i class="swatch swatch-${look.color}"></i>${COLOR_LABELS[look.color] ?? ''} · ${escapeHtml(look.category)}</p>
      <h3><a href="/looks/${look.id}">${escapeHtml(look.title)}</a></h3>
      <div class="finder-badges">${badges(notes)}</div>
      <button class="text-link" type="button">Сагсанд нэмэх +</button>
    </div>`;
  card.querySelector('button').addEventListener('click', () => addToBag(look));
  return card;
}

export function renderLookCards(grid, results) {
  grid.classList.remove('is-pairs');
  grid.replaceChildren(...results.map(lookCard));
}

function pairCard(pair) {
  const card = document.createElement('article');
  card.className = 'finder-pair';
  card.append(lookCard(pair.woman), lookCard(pair.man));
  if (pair.sameColor) {
    const tag = document.createElement('p');
    tag.className = 'finder-pair-tag';
    tag.textContent = 'Өнгө зохицсон хос';
    card.prepend(tag);
  }
  return card;
}

export function renderPairCards(grid, pairs) {
  grid.classList.add('is-pairs');
  grid.replaceChildren(...pairs.map(pairCard));
}
