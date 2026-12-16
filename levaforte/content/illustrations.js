// Simple drawings shown on recipe cards and pages until a recipe has its own photo.
// Each drawing is white on the recipe's colour, on a 120 x 90 grid.
// To use a photo instead: put the file in static/photos/ and add `photo: 'name.jpg'` to the recipe.

const bowl = '<path d="M28 46h64a32 32 0 0 1-64 0z"/>';
const stroke = 'fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"';

const kinds = {
  soup: `${bowl}<path ${stroke} d="M47 36c-5-6 5-9 0-16M60 36c-5-6 5-9 0-16M73 36c-5-6 5-9 0-16"/>`,
  pasta: `${bowl}<path ${stroke} d="M38 40c2-14 14-20 22-12s20 2 22 12M46 40c2-8 8-12 14-7s12 0 14 7"/>`,
  salad: `${bowl}<g transform="rotate(-32 60 46)"><path d="M60 46c-9-6-9-19 0-28 9 9 9 22 0 28z"/></g><path d="M60 44c-10-7-10-21 0-31 10 10 10 24 0 31z"/><g transform="rotate(32 60 46)"><path d="M60 46c-9-6-9-19 0-28 9 9 9 22 0 28z"/></g>`,
  fish: '<path d="M22 45c14-19 46-19 62 0-16 19-48 19-62 0z"/><path d="M80 45l18-14v28z"/><circle cx="38" cy="41" r="3" fill="var(--accent)"/>',
  egg: `<circle cx="52" cy="46" r="27" fill="none" stroke="#fff" stroke-width="5"/><rect x="78" y="42" width="30" height="8" rx="4"/><circle cx="52" cy="46" r="17"/><circle cx="52" cy="46" r="7" fill="var(--accent)"/>`,
  plate: `<circle cx="60" cy="45" r="27" fill="none" stroke="#fff" stroke-width="4"/><circle cx="60" cy="45" r="17"/><path ${stroke} d="M20 22v46M14 22v12a6 6 0 0 0 12 0V22M100 68V22c-6 4-8 14-8 24h8"/>`,
  toast: '<path d="M38 24h44a9 9 0 0 1 5 16v26a5 5 0 0 1-5 5H38a5 5 0 0 1-5-5V40a9 9 0 0 1 5-16z"/><circle cx="50" cy="48" r="6" fill="var(--accent)"/><circle cx="68" cy="54" r="6" fill="var(--accent)"/><circle cx="62" cy="38" r="4" fill="var(--accent)"/>',
};

const byId = {
  'zucchini-chickpea-soup': 'soup', 'spinach-ricotta-frittata': 'egg', 'light-pasta-beans': 'pasta', 'cod-parcel': 'fish',
  'lentil-fennel-orange-salad': 'salad', 'lemon-chicken-courgettes': 'plate',
  'pumpkin-cannellini-soup': 'soup', 'chickpea-kale-soup': 'soup', 'sea-bream-artichokes': 'fish', 'rye-salmon-ricotta-toasts': 'toast',
  'bresaola-rolls': 'plate', 'chicken-pastina-broth': 'pasta', 'squid-peas-stew': 'fish', 'citrus-baked-prawns': 'fish',
  'orange-turkey-escalopes': 'plate', 'leftover-frittata': 'egg', 'barley-vegetable-soup': 'soup', 'chickpea-tuna-salad': 'salad',
  'cauliflower-soup-eggs': 'soup', 'light-chicken-cacciatora': 'plate', 'new-year-lentils': 'soup',
};

// Returns the drawing for a recipe; an unknown recipe gets the plate.
module.exports = (id) => `<svg viewBox="0 0 120 90" fill="#fff" aria-hidden="true" focusable="false">${kinds[byId[id]] || kinds.plate}</svg>`;
