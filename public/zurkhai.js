// Mongolian year (жил), element (махбод) and colour advice from the five-element cycles.
// General, traditional guidance only: the page tells visitors to consult a зурхайч for exact readings.

const ANIMALS = ['Хулгана', 'Үхэр', 'Бар', 'Туулай', 'Луу', 'Могой', 'Морь', 'Хонь', 'Бич', 'Тахиа', 'Нохой', 'Гахай'];

// Order follows the year's last digit: 0–1 төмөр, 2–3 ус, 4–5 мод, 6–7 гал, 8–9 шороо.
const ELEMENTS = {
  төмөр: { name: 'Төмөр', color: 'цагаан', male: 'Цагаан', female: 'Цагаагчин' },
  ус: { name: 'Ус', color: 'хар', male: 'Хар', female: 'Харагчин' },
  мод: { name: 'Мод', color: 'хөх', male: 'Хөх', female: 'Хөхөгчин' },
  гал: { name: 'Гал', color: 'улаан', male: 'Улаан', female: 'Улаагчин' },
  шороо: { name: 'Шороо', color: 'шар', male: 'Шар', female: 'Шарагчин' },
};
const ELEMENT_BY_DIGIT = ['төмөр', 'төмөр', 'ус', 'ус', 'мод', 'мод', 'гал', 'гал', 'шороо', 'шороо'];

// Тэтгэх (generating): mother → child. Дарах (controlling): attacker → target.
const MOTHER_OF = { гал: 'мод', шороо: 'гал', төмөр: 'шороо', ус: 'төмөр', мод: 'ус' };
const CONTROLLED_BY = { мод: 'төмөр', шороо: 'мод', ус: 'шороо', гал: 'ус', төмөр: 'гал' };

// Colour families used on the site, mapped to their element. Ягаан has no element and stays neutral.
export const COLOR_ELEMENT = { хар: 'ус', хөх: 'мод', ногоон: 'мод', улаан: 'гал', шар: 'шороо', цагаан: 'төмөр' };

export const EARLIEST_YEAR = 1920;

// Lunar year rolls over at Цагаан сар (late Jan – early Mar). Before March counts as the previous year.
export function currentLunarYear(today = new Date()) {
  return today.getMonth() < 2 ? today.getFullYear() - 1 : today.getFullYear();
}

export function describeYear(lunarYear) {
  const elementKey = ELEMENT_BY_DIGIT[lunarYear % 10];
  const element = ELEMENTS[elementKey];
  const animal = ANIMALS[(((lunarYear - 4) % 12) + 12) % 12];
  const colorName = lunarYear % 2 === 0 ? element.male : element.female;
  return {
    year: lunarYear,
    elementKey,
    title: `${element.name} ${animal.toLowerCase()}`,
    colorTitle: `${colorName} ${animal.toLowerCase()}`,
  };
}

function colorsOf(elementKey) {
  return Object.keys(COLOR_ELEMENT).filter((color) => COLOR_ELEMENT[color] === elementKey);
}

// One reading per person: their year, shadow age, kind colours and the colour that clashes.
export function readBirthYear(birthYear, bornBeforeTsagaanSar, today = new Date()) {
  const lunarBirth = bornBeforeTsagaanSar ? birthYear - 1 : birthYear;
  const nowLunar = currentLunarYear(today);
  const year = describeYear(lunarBirth);
  const mother = MOTHER_OF[year.elementKey];
  const enemy = CONTROLLED_BY[year.elementKey];
  return {
    ...year,
    shadowAge: nowLunar - lunarBirth + 1,
    currentYear: describeYear(nowLunar),
    ownColors: colorsOf(year.elementKey),
    motherColors: colorsOf(mother),
    motherName: ELEMENTS[mother].name,
    harshColors: colorsOf(enemy),
    enemyName: ELEMENTS[enemy].name,
  };
}
