import { readBirthYear, currentLunarYear, EARLIEST_YEAR, COLOR_ELEMENT } from './zurkhai.js';
import { renderReadings, renderLookCards, renderPairCards } from './finder-render.js';
import { OCCASIONS, COLORS } from './finder-options.js';

// "Дээл сонгогч": who it is for, birth year, occasion and colour narrow the collection down.
function optionMarkup(name, [value, label], checked) {
  const swatch = name === 'color' && value !== 'all' ? `<i class="swatch swatch-${value}"></i>` : '';
  return `<label><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}><span>${swatch}${label}</span></label>`;
}

function validYear(value) {
  const year = Number(value);
  const latest = new Date().getFullYear();
  if (!Number.isInteger(year) || year < EARLIEST_YEAR || year > latest) return null;
  return year;
}

function readForm(form) {
  const data = new FormData(form);
  const readings = [];
  const year = validYear(data.get('year'));
  if (year) readings.push({ label: data.get('who') === 'couple' ? 'Та' : 'Төрсөн он', ...readBirthYear(year, data.has('early')) });
  const partnerYear = validYear(data.get('partnerYear'));
  if (data.get('who') === 'couple' && partnerYear) {
    readings.push({ label: 'Таны хос', ...readBirthYear(partnerYear, data.has('partnerEarly')) });
  }
  return {
    who: data.get('who'),
    gender: data.get('gender'),
    occasion: data.get('occasion'),
    color: data.get('color'),
    readings,
  };
}

// +2 for the person's own or nourishing colour, −3 for the clashing one. Neutral colours score 0.
export function scoreLook(look, readings) {
  let score = 0;
  const notes = new Set();
  readings.forEach((reading) => {
    if (reading.ownColors.includes(look.color)) { score += 2; notes.add('Жилийн өнгө'); }
    if (reading.motherColors.includes(look.color)) { score += 2; notes.add('Тэтгэх өнгө'); }
    if (reading.harshColors.includes(look.color)) { score -= 3; notes.add('Харш өнгө'); }
  });
  return { look, score, notes: [...notes] };
}

function matchesFilters(look, state) {
  if (state.occasion !== 'all' && !look.occasions.includes(state.occasion)) return false;
  return state.color === 'all' || look.color === state.color;
}

function byScore(first, second) {
  return second.score - first.score;
}

// Couples: every woman's look with every man's look, ranked by both readings plus a bonus for matching colours.
function pairLooks(looks, state) {
  const women = looks.filter((look) => look.category === 'Эмэгтэй' && matchesFilters(look, state));
  const men = looks.filter((look) => look.category === 'Эрэгтэй' && matchesFilters(look, state));
  const pairs = women.flatMap((woman) => men.map((man) => {
    const sameColor = woman.color === man.color;
    const sameElement = COLOR_ELEMENT[woman.color] && COLOR_ELEMENT[woman.color] === COLOR_ELEMENT[man.color];
    const scored = [scoreLook(woman, state.readings), scoreLook(man, state.readings)];
    return { woman: scored[0], man: scored[1], sameColor: sameColor || sameElement, score: scored[0].score + scored[1].score + (sameColor ? 3 : 0) };
  }));
  return pairs.sort(byScore).slice(0, 6);
}

function showFor(form, who) {
  form.closest('.finder').querySelectorAll('[data-show-for]').forEach((element) => {
    element.hidden = element.dataset.showFor !== who;
  });
}

export function setupFinder({ section, looks }) {
  const form = section.querySelector('[data-finder-form]');
  const grid = section.querySelector('[data-finder-grid]');
  const count = section.querySelector('[data-finder-count]');
  const readingsBox = section.querySelector('[data-finder-readings]');
  section.querySelector('[data-occasions]').innerHTML = OCCASIONS.map((option, index) => optionMarkup('occasion', option, index === 0)).join('');
  section.querySelector('[data-colors]').innerHTML = [['all', 'Бүгд'], ...COLORS.filter(([value]) => value !== 'цагаан')].map((option, index) => optionMarkup('color', option, index === 0)).join('');
  form.querySelectorAll('input[type="number"]').forEach((input) => { input.max = String(new Date().getFullYear()); });

  function update() {
    const state = readForm(form);
    showFor(form, state.who);
    form.querySelector('[data-first-label]').textContent = state.who === 'couple' ? 'Таны төрсөн он' : 'Төрсөн он';
    renderReadings(readingsBox, state.readings, currentLunarYear());
    if (state.who === 'couple') {
      const pairs = pairLooks(looks, state);
      count.textContent = pairs.length ? `${pairs.length} хос санал болгож байна` : 'Энэ сонголтод тохирох хос олдсонгүй. Өнгө эсвэл баярыг өөрчилж үзээрэй.';
      renderPairCards(grid, pairs);
      return;
    }
    const category = state.who === 'child' ? 'Хүүхэд' : state.gender;
    const results = looks
      .filter((look) => look.category === category && matchesFilters(look, state))
      .map((look) => scoreLook(look, state.readings))
      .sort(byScore);
    count.textContent = results.length ? `${results.length} дээл тохирлоо` : 'Энэ сонголтод тохирох дээл олдсонгүй. Өнгө эсвэл баярыг өөрчилж үзээрэй.';
    renderLookCards(grid, results);
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();
}
