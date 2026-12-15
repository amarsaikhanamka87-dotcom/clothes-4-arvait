import { escapeHtml } from "./look-parts.js";
import { ENTRY } from "./heritage-data.js";

// Хуудасны ирмэгийг урагдсан цаас шиг харагдуулах clip-path. Seed тогтмол тул ачаалах бүрт ижил хэлбэртэй.
function tornEdgePolygon(seed = 7) {
  let value = seed;
  const nextRandom = () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
  const jag = (max) => (2 + nextRandom() * max).toFixed(1);
  const points = [];
  const steps = 56;
  for (let step = 0; step <= steps; step += 1) points.push(`${(step / steps) * 100}% ${jag(12)}px`);
  for (let step = 0; step <= steps; step += 1) points.push(`calc(100% - ${jag(5)}px) ${(step / steps) * 100}%`);
  for (let step = steps; step >= 0; step -= 1) points.push(`${(step / steps) * 100}% calc(100% - ${jag(12)}px)`);
  for (let step = steps; step >= 0; step -= 1) points.push(`${jag(5)}px ${(step / steps) * 100}%`);
  return `polygon(${points.join(",")})`;
}

const compassRose = `
  <svg class="entry-compass" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="40" />
    <path d="M50 4 56 44 96 50 56 56 50 96 44 56 4 50 44 44Z" />
    <path class="is-filled" d="M50 4 56 44 50 50ZM96 50 56 56 50 50ZM50 96 44 56 50 50ZM4 50 44 44 50 50Z" />
    <text x="50" y="17">Х</text>
  </svg>`;

function factsMarkup(facts) {
  return facts.map((fact) => `
    <div class="entry-fact">
      <dt>${escapeHtml(fact.label)}</dt>
      <dd><strong>${escapeHtml(fact.value)}</strong><span>${escapeHtml(fact.note)}</span></dd>
    </div>`).join("");
}

function timelineMarkup(timeline) {
  return timeline.map((era, index) => `
    <li class="entry-era reveal" style="--tilt:${index % 2 === 0 ? -2.2 : 1.8}deg">
      <span class="entry-node" aria-hidden="true"></span>
      <div class="entry-era-copy">
        <p class="entry-era-year">${escapeHtml(era.year)}<small>${escapeHtml(era.span)}</small></p>
        <h3>${escapeHtml(era.title)}</h3>
        <p>${escapeHtml(era.text)}</p>
      </div>
      <figure class="entry-clip">
        <img src="${escapeHtml(era.image)}" style="object-position:${escapeHtml(era.focus ?? "50% 50%")}" alt="${escapeHtml(era.caption)}" loading="lazy">
        <figcaption>${escapeHtml(era.caption)}</figcaption>
      </figure>
    </li>`).join("");
}

function coloursMarkup(colours) {
  return colours.map((colour) => `
    <li><span class="entry-swatch" style="--swatch:${escapeHtml(colour.swatch)}"></span>
      <p><strong>${escapeHtml(colour.name)}</strong>${escapeHtml(colour.meaning)}</p></li>`).join("");
}

function sourcesMarkup(sources) {
  return sources.map((source) =>
    `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener">${escapeHtml(source.title)} ↗</a>`).join("");
}

function entryMarkup(entry) {
  return `
    <div class="entry-shadow">
      <article class="entry-page" style="clip-path:${tornEdgePolygon()}">
        <header class="entry-running">
          <span>${escapeHtml(entry.kicker)}</span>
          <span>Бичилт ${escapeHtml(entry.number)} — Үүх түүх</span>
        </header>
        <div class="entry-masthead">
          <div>
            <p class="entry-number">Бичилт № ${escapeHtml(entry.number)}</p>
            <h2 class="entry-title">${escapeHtml(entry.title)}</h2>
            <p class="entry-subtitle">${escapeHtml(entry.subtitle)}</p>
          </div>
          ${compassRose}
        </div>
        <div class="entry-intro">
          <p class="entry-lead">${escapeHtml(entry.lead)}</p>
          <dl class="entry-facts">${factsMarkup(entry.facts)}</dl>
          <figure class="entry-plate">
            <img src="/images/queens/queen-03.jpg" alt="Хээтэй торгон дээл, үсэн малгайтай бүсгүй" loading="lazy">
            <figcaption>Зураг I. Ёслолын торгон дээл, үсэн малгай</figcaption>
          </figure>
        </div>
        <div class="entry-tear" aria-hidden="true"></div>
        <p class="entry-section-label">Он цагийн хэлхээ</p>
        <ol class="entry-timeline">${timelineMarkup(entry.timeline)}</ol>
        <div class="entry-closing">
          <blockquote class="entry-quote reveal">
            <p>“${escapeHtml(entry.quote.text)}”</p>
            <cite>— ${escapeHtml(entry.quote.author)}</cite>
          </blockquote>
          <div class="entry-colours reveal">
            <p class="entry-section-label">Тамганы дөрвөн өнгө</p>
            <ul>${coloursMarkup(entry.colours)}</ul>
          </div>
        </div>
        <footer class="entry-foot">
          <span>Эх сурвалж: ${sourcesMarkup(entry.sources)}</span>
          <span class="entry-folio">${escapeHtml(entry.number)}</span>
        </footer>
      </article>
    </div>`;
}

export function renderHeritageEntry(section) {
  if (!section) return;
  section.innerHTML = entryMarkup(ENTRY);
}
