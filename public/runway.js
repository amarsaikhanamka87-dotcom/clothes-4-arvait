import { createMedia } from './render.js';

const HEADER_HEIGHT = 66;
const VISIBLE_BEHIND = 5;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function figureStyle(distance, stageWidth) {
  if (distance >= 0) {
    if (distance > VISIBLE_BEHIND) return { hidden: true };
    return {
      offset: -distance * stageWidth * 0.15,
      scale: 1 - distance * 0.13,
      opacity: 1 - distance * 0.17,
      blur: distance * 1.8,
      layer: 100 - Math.round(distance * 10),
    };
  }
  const passed = -distance;
  if (passed > 0.8) return { hidden: true };
  return {
    offset: passed * stageWidth * 0.35,
    scale: 1 + passed * 0.18,
    opacity: 1 - passed * 1.3,
    blur: passed * 5,
    layer: 110,
  };
}

// The stage shows background-free cutouts (images/runway-cut/*.webp); fall back to the original photo if one is missing.
function useCutout(image, look) {
  const match = look.image.match(/runway\/(look-\d+)\.jpg$/);
  if (!match) return;
  const original = image.src;
  image.addEventListener('error', () => { image.src = original; }, { once: true });
  image.src = `/images/runway-cut/${match[1]}.webp`;
}

export function setupRunway({ section, lineup, list, looks, onActiveChange }) {
  const lastIndex = looks.length - 1;
  section.style.setProperty('--look-count', looks.length);

  const figures = looks.map((look, index) => {
    const figure = document.createElement('div');
    figure.className = 'runway-figure';
    const image = createMedia(look);
    useCutout(image, look);
    image.loading = index < 4 ? 'eager' : 'lazy';
    figure.append(image);
    figure.addEventListener('click', () => {
      if (index === activeIndex) openLook(index);
      else scrollToLook(index);
    });
    lineup.append(figure);
    return figure;
  });

  function openLook(index) {
    figures[index].style.viewTransitionName = 'look-image';
    window.location.href = `/looks/${looks[index].id}`;
  }

  function scrollRange() {
    return section.offsetHeight - (window.innerHeight - HEADER_HEIGHT);
  }

  function scrollToLook(index) {
    const target = clamp(index, 0, lastIndex);
    const sectionTop = section.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT;
    window.scrollTo({ top: sectionTop + (target / lastIndex) * scrollRange(), behavior: 'smooth' });
  }

  let activeIndex = -1;
  let frameRequested = false;

  function render() {
    frameRequested = false;
    const progress = clamp((HEADER_HEIGHT - section.getBoundingClientRect().top) / scrollRange(), 0, 1);
    const position = progress * lastIndex;
    const stageWidth = lineup.clientWidth;

    figures.forEach((figure, index) => {
      const style = figureStyle(index - position, stageWidth);
      figure.style.visibility = style.hidden ? 'hidden' : 'visible';
      if (style.hidden) return;
      figure.style.transform = `translateX(calc(-50% + ${style.offset}px)) scale(${style.scale})`;
      figure.style.opacity = clamp(style.opacity, 0, 1);
      figure.style.filter = `blur(${style.blur}px)`;
      figure.style.zIndex = style.layer;
    });

    section.querySelector('[data-progress]').style.width = `${progress * 100}%`;
    const roundedIndex = Math.round(position);
    if (roundedIndex === activeIndex) return;
    activeIndex = roundedIndex;
    onActiveChange(activeIndex);
    const card = list.children[activeIndex];
    if (card) list.scrollTo({ top: card.offsetTop - list.clientHeight / 2 + card.clientHeight / 2, behavior: 'smooth' });
  }

  function requestRender() {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(render);
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender);
  render();

  window.addEventListener('pageshow', () => figures.forEach((figure) => { figure.style.viewTransitionName = ''; }));

  return {
    scrollToLook,
    openLook,
    next: () => scrollToLook(activeIndex + 1),
    previous: () => scrollToLook(activeIndex - 1),
  };
}
