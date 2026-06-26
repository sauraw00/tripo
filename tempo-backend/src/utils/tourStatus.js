import { Tour } from '../models/Tour.js';

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function computeTourStatus(tour, referenceDate = new Date()) {
  if (tour.status === 'cancelled') return 'cancelled';

  const now = startOfDay(referenceDate);
  const start = startOfDay(tour.startDate);
  const end = endOfDay(tour.endDate);

  if (now < start) return 'upcoming';
  if (now > end) return 'completed';
  return 'active';
}

export async function syncAllTourStatuses() {
  const tours = await Tour.find({ status: { $ne: 'cancelled' } });
  let updated = 0;

  for (const tour of tours) {
    const next = computeTourStatus(tour);
    if (tour.status !== next) {
      tour.status = next;
      await tour.save();
      updated += 1;
    }
  }

  return { checked: tours.length, updated };
}
