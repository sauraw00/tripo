function parseJsonField(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function parseStringList(value) {
  const parsed = parseJsonField(value, null);
  if (Array.isArray(parsed)) return parsed.map((s) => String(s).trim()).filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    return value.split('\n').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function parseTourBody(body) {
  const pricingType = body.pricingType || 'flat';

  const data = {
    title: body.title?.trim(),
    startDate: body.startDate ? new Date(body.startDate) : undefined,
    endDate: body.endDate ? new Date(body.endDate) : undefined,
    days: body.days !== undefined ? Number(body.days) : undefined,
    nights: body.nights !== undefined ? Number(body.nights) : undefined,
    destinations: parseJsonField(body.destinations, parseStringList(body.destinations)),
    pickupPoints: parseJsonField(body.pickupPoints, []),
    dropPoints: parseJsonField(body.dropPoints, []),
    pricingType,
    flatPrice: pricingType === 'flat' ? Number(body.flatPrice) : null,
    categories: pricingType === 'category' ? parseJsonField(body.categories, []) : [],
    itinerary: parseJsonField(body.itinerary, []),
    inclusions: parseStringList(body.inclusions),
    exclusions: parseStringList(body.exclusions),
    thingsToCarry: parseStringList(body.thingsToCarry),
    notes: parseStringList(body.notes),
    isFeatured: body.isFeatured === 'true' || body.isFeatured === true,
    isTrending: body.isTrending === 'true' || body.isTrending === true,
    isHidden: body.isHidden === 'true' || body.isHidden === true,
    description: body.description?.trim() ?? '',
    mainCategoryIds: parseJsonField(body.mainCategoryIds, []),
    recurrenceGroupId: body.recurrenceGroupId || null,
    isRecurrenceEnded: body.isRecurrenceEnded === 'true' || body.isRecurrenceEnded === true,
  };

  if (body.status && ['upcoming', 'active', 'completed', 'cancelled'].includes(body.status)) {
    data.status = body.status;
  }

  if (body.existingGallery) {
    data.existingGallery = parseJsonField(body.existingGallery, []);
  }

  return data;
}

function getMinPrice(tour) {
  if (tour.pricingType === 'flat') return tour.flatPrice ?? 0;
  if (!tour.categories?.length) return 0;
  return Math.min(...tour.categories.map((c) => c.price));
}

export { parseTourBody, getMinPrice, parseJsonField, parseStringList };
