/**
 * Rule-based natural language query parser.
 * Not machine learning — regex + keyword dictionaries. Predictable, debuggable.
 */
const STOP_WORDS = new Set([
  'under', 'below', 'less', 'than', 'between', 'taka', 'tk', 'bdt', 'max', 'min',
  'and', 'for', 'with', 'a', 'an', 'the', 'in', 'of', 'to', 'or', 'on', 'at',
]);

const COLOR_WORDS = ['black', 'white', 'red', 'blue', 'silver', 'titanium', 'crimson', 'grey', 'gray', 'gold'];

const CATEGORY_KEYWORDS = {
  'Electronics & Gadgets': ['laptop', 'macbook', 'phone', 'smartphone', 'mobile', 'headphone', 'audio', 'gadget', 'monitor', 'anc', 'camera', 'tv'],
  'Sports & Fitness': ['shoe', 'shoes', 'running', 'sneaker', 'fitness', 'marathon', 'sport', 'gym', 'yoga'],
  'Home & Kitchen': ['coffee', 'espresso', 'kitchen', 'appliance', 'chair', 'furniture', 'home', 'sofa', 'table'],
  'Fashion & Apparel': ['jacket', 'watch', 'shirt', 'cloth', 'apparel', 'wear', 'panjabi', 'saree', 'kurta'],
};

export const parseNaturalLanguageQuery = (query) => {
  if (!query || typeof query !== 'string') {
    return { originalQuery: '', parsedKeywords: '', extractedFilters: {} };
  }

  const clean = query.toLowerCase().trim();
  const filters = {};

  // "under X" / "below X" / "less than X"
  const under = clean.match(/(?:under|below|less than|max|maximum)\s*(?:tk|taka|bdt|\$|৳)?\s*(\d[\d,]*)/i);
  if (under) {
    const v = parseInt(under[1].replace(/,/g, ''), 10);
    if (!Number.isNaN(v)) filters.maxPrice = v;
  }

  // "between X and Y"
  const range = clean.match(/(?:between)\s*(\d[\d,]*)\s*(?:and|to|-)\s*(\d[\d,]*)/i);
  if (range) {
    const a = parseInt(range[1].replace(/,/g, ''), 10);
    const b = parseInt(range[2].replace(/,/g, ''), 10);
    if (!Number.isNaN(a)) filters.minPrice = a;
    if (!Number.isNaN(b)) filters.maxPrice = b;
  }

  // Color
  const color = COLOR_WORDS.find((c) => clean.includes(c));
  if (color) filters.color = color;

  // Category
  for (const [cat, keys] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keys.some((k) => clean.includes(k))) {
      filters.category = cat;
      break;
    }
  }

  // Keywords: drop stop words and pure numbers
  const keywords = clean
    .split(/\s+/)
    .filter((w) => w && !STOP_WORDS.has(w) && !/^\d+$/.test(w))
    .join(' ');

  return { originalQuery: query, parsedKeywords: keywords, extractedFilters: filters };
};