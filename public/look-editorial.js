import { assetUrl, formatPrice } from './render.js';
import { escapeHtml, pagerAndRelated } from './look-parts.js';
import { frameUrls } from './spin.js';
import { historySection } from './look-history.js';

// Editorial detail layout: sticky photograph, verified story beside it.
const KIND_LABELS = {
  material: 'Материал',
  inspiration: 'Санаа',
  craftsmanship: 'Хийц',
  cultural: 'Соёлын утга',
  region: 'Бүс нутаг',
  tradition: 'Уламжлал',
  heritage: 'Өв',
  quote: 'Эшлэл',
  story: 'Түүх',
  poem: 'Шүлэг',
  occasion: 'Баяр ёслол',
  philosophy: 'Ухаан',
};
const CREDIT_LABELS = { model: 'Загвар өмсөгч', photo: 'Гэрэл зураг', collaboration: 'Хамтрагч' };

function sourceLink(url) {
  if (!url) return '';
  return `<a class="ed-source" href="${url}" target="_blank" rel="noopener">Эх сурвалж ↗</a>`;
}

function factRows(look, credits) {
  const rows = [['Ангилал', escapeHtml(look.category)], ['Үнэ', formatPrice(look.price)]];
  Object.entries(CREDIT_LABELS).forEach(([key, label]) => {
    if (credits[key]) rows.push([label, escapeHtml(credits[key])]);
  });
  return rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
}

function confirmedSection(details) {
  if (details.length === 0) return '';
  const items = details.map((detail) => `
    <li class="ed-note">
      <span class="ed-kind">${KIND_LABELS[detail.kind] ?? 'Тайлбар'}</span>
      <p>${escapeHtml(detail.text)}</p>
      ${sourceLink(detail.sourceUrl)}
    </li>`).join('');
  return `<section class="ed-section"><h2>Брэндийн тайлбар</h2><ul class="ed-notes">${items}</ul></section>`;
}

function observedSection(details) {
  if (details.length === 0) return '';
  const items = details.map((detail) => `<li>${escapeHtml(detail.text)}</li>`).join('');
  return `
    <section class="ed-section ed-observed">
      <h2>Зургаас ажигласан</h2>
      <p class="ed-hint">Зөвхөн гэрэл зурагт харагдаж буй зүйл. Брэндээс баталгаажаагүй.</p>
      <ul>${items}</ul>
    </section>`;
}

function captionSection(story) {
  if (story.sameCaptionAs) {
    const twin = story.sameCaptionAs;
    return `
      <p class="ed-caption ed-twin">Instagram дээр
        <a href="/looks/${twin.id}">${escapeHtml(twin.title)}</a>-тай ижил бичвэрээр танилцуулсан.
        ${sourceLink(story.captionUrl)}</p>`;
  }
  if (!story.originalCaption) return '';
  const date = story.captionDate ? ` · ${story.captionDate}` : '';
  return `
    <details class="ed-caption">
      <summary>Instagram дээрх анхны бичвэр${date}</summary>
      <blockquote>${escapeHtml(story.originalCaption).replace(/\n/g, '<br>')}</blockquote>
      ${sourceLink(story.captionUrl)}
    </details>`;
}

function zoomButton(look, extraAttributes = '') {
  return `
    <button class="zoom-trigger" type="button" data-zoom-open aria-label="Зургийг томруулж харах" ${extraAttributes}>
      <img class="look-main-image" src="${assetUrl(look.image)}" alt="${escapeHtml(look.title)}" fetchpriority="high">
      <span class="tilt-sheen" aria-hidden="true"></span>
      <span class="zoom-hint" aria-hidden="true">+ Томруулах</span>
    </button>`;
}

// Media priority: real 360 frames, then 2.5D tilt of the original photo, then the still photo.
function mediaMarkup(look, presentation) {
  if (presentation.spin) {
    return `
      <div class="ed-spin" data-spin-stage tabindex="0" role="img" aria-label="${escapeHtml(look.title)} — 360°, чирж эсвэл сумаар эргүүлнэ">
        <img data-spin-image src="${frameUrls(presentation.spin)[0]}" alt="" draggable="false">
      </div>
      <p class="ed-gesture" aria-hidden="true">← Чирж эргүүлнэ →</p>
      <button class="ed-zoom-small text-link" type="button" data-zoom-open>Урдаас томруулж харах</button>`;
  }
  if (presentation.tilt) {
    return `
      <div class="ed-tilt" data-tilt-stage>${zoomButton(look, 'data-tilt-plane')}</div>
      <p class="ed-gesture" aria-hidden="true">Чирж хазайлгана · дарж томруулна</p>`;
  }
  return zoomButton(look);
}

function gallerySection(gallery) {
  if (gallery.length === 0) return '';
  const figures = gallery.map((item) => `
    <figure class="ed-detail">
      <img src="${assetUrl(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy">
      <figcaption>${escapeHtml(item.caption)} ${sourceLink(item.sourceUrl)}</figcaption>
    </figure>`).join('');
  return `<section class="ed-section ed-gallery"><h2>Ойроос</h2><div class="ed-details">${figures}</div></section>`;
}

export function renderEditorialLook(page, { look, story, position, total, previous, next, related }) {
  const safeStory = story ?? { credits: {}, details: [] };
  const presentation = safeStory.presentation ?? { tilt: false, gallery: [], spin: null };
  const confirmed = safeStory.details.filter((detail) => detail.status === 'confirmed');
  const observed = safeStory.details.filter((detail) => detail.status === 'observed');
  const lead = confirmed.find((detail) => detail.kind === 'quote') ?? confirmed[0];
  const notes = confirmed.filter((detail) => detail !== lead);
  const number = `${String(position).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  page.innerHTML = `
    <article class="ed-look">
      <figure class="ed-media">
        ${mediaMarkup(look, presentation)}
        <figcaption class="ed-number">Look ${number}</figcaption>
      </figure>

      <div class="ed-content">
        <p class="mongol-script ed-script" lang="mn-Mong" aria-hidden="true">ᠮᠣᠩᠭᠣᠯ ᠳᠡᠪᠡᠯ</p>
        <header class="ed-head">
          <a class="look-back" href="/#collection">← Цуглуулга</a>
          <p class="eyebrow gold">${escapeHtml(look.category)} · Дөрвөн Арвайт</p>
          <h1>${escapeHtml(look.title)}</h1>
          ${lead ? `<p class="ed-lead">${escapeHtml(lead.text)}</p>` : ''}
          <dl class="look-facts">${factRows(look, safeStory.credits)}</dl>
          <div class="look-actions">
            <button class="solid-button" type="button" data-add-look>Сагсанд нэмэх</button>
            <a class="text-link" href="${look.link}" target="_blank" rel="noopener">Instagram-аар асуух →</a>
          </div>
        </header>
        ${gallerySection(presentation.gallery)}
        ${confirmedSection(notes)}
        ${historySection(safeStory.history ?? [])}
        ${observedSection(observed)}
        ${captionSection(safeStory)}
      </div>
    </article>
    ${pagerAndRelated({ previous, next, related })}`;
}
