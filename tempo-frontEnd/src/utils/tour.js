export function getMinPrice(tour) {
  if (tour.pricingType === 'flat') return tour.flatPrice ?? 0;
  if (!tour.categories?.length) return 0;
  return Math.min(...tour.categories.map((c) => c.price));
}

export function displayPrice(tour) {
  const min = getMinPrice(tour);
  if (tour.pricingType === 'flat') return `₹${tour.flatPrice?.toLocaleString('en-IN')}`;
  if (!tour.categories?.length) return '';
  return `From ₹${min.toLocaleString('en-IN')}`;
}

export function displayPriceFull(tour) {
  const min = getMinPrice(tour);
  return `₹${min.toLocaleString('en-IN')} /person`;
}

export function formatTourDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function formatDuration(tour) {
  return `${tour.days} days & ${tour.nights} nights`;
}

const CATEGORY_ICONS = {
  weekend: '🏕️',
  '7-day': '🗓️',
  himachal: '🏔️',
  adventure: '🥾',
  beach: '🏖️',
  default: '✈️',
};

export function categoryIcon(title = '') {
  const t = title.toLowerCase();
  if (t.includes('weekend')) return CATEGORY_ICONS.weekend;
  if (t.includes('7-day') || t.includes('7 day')) return CATEGORY_ICONS['7-day'];
  if (t.includes('himachal') || t.includes('mountain') || t.includes('ladakh')) return CATEGORY_ICONS.himachal;
  if (t.includes('beach') || t.includes('goa')) return CATEGORY_ICONS.beach;
  if (t.includes('adventure')) return CATEGORY_ICONS.adventure;
  return CATEGORY_ICONS.default;
}
