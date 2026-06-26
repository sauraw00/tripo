import { Tour, toAdminTour, toListTour, toPublicTour } from '../models/Tour.js';
import { generateUniqueSlug } from '../utils/slug.js';
import { computeTourStatus } from '../utils/tourStatus.js';
import { getMinPrice, parseTourBody } from '../utils/parseTour.js';
import { toUploadPath } from '../middleware/upload.js';
import { v4 as uuidv4 } from 'uuid';

function applyFiles(tour, files) {
  if (files.heroImage?.[0]) {
    tour.heroImage = files.heroImage[0].storedPath || toUploadPath('tours', files.heroImage[0].filename);
  }
  if (files.gallery?.length) {
    const newGallery = files.gallery.map(
      (f) => f.storedPath || toUploadPath('tours', f.filename)
    );
    tour.gallery = [...(tour.gallery || []), ...newGallery];
  }
  if (files.video?.[0]) {
    tour.video = files.video[0].storedPath || toUploadPath('tours', files.video[0].filename);
  }
}

function applyTourFields(tour, data, { isCreate = false } = {}) {
  if (data.title !== undefined) tour.title = data.title;
  if (data.startDate !== undefined) tour.startDate = data.startDate;
  if (data.endDate !== undefined) tour.endDate = data.endDate;
  if (data.days !== undefined) tour.days = data.days;
  if (data.nights !== undefined) tour.nights = data.nights;
  if (data.destinations !== undefined) tour.destinations = data.destinations;
  if (data.pickupPoints !== undefined) tour.pickupPoints = data.pickupPoints;
  if (data.dropPoints !== undefined) tour.dropPoints = data.dropPoints;
  if (data.pricingType !== undefined) tour.pricingType = data.pricingType;
  if (data.flatPrice !== undefined) tour.flatPrice = data.flatPrice;
  if (data.categories !== undefined) tour.categories = data.categories;
  if (data.itinerary !== undefined) {
    tour.itinerary = data.itinerary.map((item, i) => ({
      day: item.day,
      title: item.title,
      description: item.description || '',
      time: item.time || '',
      order: item.order ?? i,
    }));
  }
  if (data.inclusions !== undefined) tour.inclusions = data.inclusions;
  if (data.exclusions !== undefined) tour.exclusions = data.exclusions;
  if (data.thingsToCarry !== undefined) tour.thingsToCarry = data.thingsToCarry;
  if (data.notes !== undefined) tour.notes = data.notes;
  if (data.description !== undefined) tour.description = data.description;
  if (data.isFeatured !== undefined) tour.isFeatured = data.isFeatured;
  if (data.isTrending !== undefined) tour.isTrending = data.isTrending;
  if (data.isHidden !== undefined) tour.isHidden = data.isHidden;
  if (data.mainCategoryIds !== undefined) tour.mainCategories = data.mainCategoryIds;
  if (data.recurrenceGroupId !== undefined) tour.recurrenceGroupId = data.recurrenceGroupId;
  if (data.isRecurrenceEnded !== undefined) tour.isRecurrenceEnded = data.isRecurrenceEnded;

  if (data.existingGallery !== undefined) {
    tour.gallery = data.existingGallery;
  }

  if (data.status === 'cancelled') {
    tour.status = 'cancelled';
  } else if (!isCreate && data.status !== 'cancelled') {
    tour.status = computeTourStatus(tour);
  }
}

export async function listPublicTours(req, res, next) {
  try {
    const { destination, startDate, endDate, minPrice, maxPrice, status, featured, trending, mainCategory } = req.query;

    const filter = { isHidden: false, status: { $ne: 'cancelled' } };

    if (destination) {
      filter.destinations = { $regex: destination, $options: 'i' };
    }
    if (status) {
      filter.status = status;
    }
    if (featured === 'true') {
      filter.isFeatured = true;
    }
    if (trending === 'true') {
      filter.isTrending = true;
    }
    if (mainCategory) {
      filter.mainCategories = mainCategory;
    }
    if (startDate) {
      filter.endDate = { ...filter.endDate, $gte: new Date(startDate) };
    }
    if (endDate) {
      filter.startDate = { ...filter.startDate, $lte: new Date(endDate) };
    }

    let tours = await Tour.find(filter)
      .populate('mainCategories', 'title slug')
      .sort({ startDate: 1 });

    if (minPrice || maxPrice) {
      const min = minPrice ? Number(minPrice) : 0;
      const max = maxPrice ? Number(maxPrice) : Infinity;
      tours = tours.filter((t) => {
        const price = getMinPrice(t);
        return price >= min && price <= max;
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const total = tours.length;
    const start = (page - 1) * limit;
    const paged = tours.slice(start, start + limit);

    res.json({
      success: true,
      data: paged.map(toListTour),
      meta: { total, page, limit },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicTourBySlug(req, res, next) {
  try {
    const tour = await Tour.findOne({
      slug: req.params.slug,
      isHidden: false,
      status: { $ne: 'cancelled' },
    }).populate('mainCategories', 'title slug');

    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }

    res.json({ success: true, data: toPublicTour(tour) });
  } catch (err) {
    next(err);
  }
}

export async function listAdminTours(req, res, next) {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { destinations: { $regex: search, $options: 'i' } },
      ];
    }

    const tours = await Tour.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: tours.map(toListTour) });
  } catch (err) {
    next(err);
  }
}

export async function getAdminTourById(req, res, next) {
  try {
    const tour = await Tour.findById(req.params.id).populate('mainCategories', 'title slug _id');
    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }
    res.json({ success: true, data: toAdminTour(tour) });
  } catch (err) {
    next(err);
  }
}

export async function createTour(req, res, next) {
  try {
    const data = parseTourBody(req.body);

    if (!data.title || !data.startDate || !data.endDate || !data.days) {
      return res.status(400).json({ success: false, message: 'Title, dates, and days are required' });
    }

    if (data.endDate < data.startDate) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    if (data.pricingType === 'flat' && (data.flatPrice === undefined || data.flatPrice === null)) {
      return res.status(400).json({ success: false, message: 'Flat price is required' });
    }

    if (data.pricingType === 'category' && (!data.categories || data.categories.length === 0)) {
      return res.status(400).json({ success: false, message: 'At least one pricing category is required' });
    }

    const tour = new Tour();
    tour.slug = await generateUniqueSlug(data.title);
    applyTourFields(tour, data, { isCreate: true });
    applyFiles(tour, req.files || {});
    tour.status = data.status === 'cancelled' ? 'cancelled' : computeTourStatus(tour);

    await tour.save();
    res.status(201).json({ success: true, data: toAdminTour(tour), message: 'Tour created' });
  } catch (err) {
    next(err);
  }
}

export async function updateTour(req, res, next) {
  try {
    const tour = await Tour.findById(req.params.id);
    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }

    const data = parseTourBody(req.body);

    if (data.title && data.title !== tour.title) {
      tour.slug = await generateUniqueSlug(data.title, tour._id);
    }

    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    applyTourFields(tour, data);
    applyFiles(tour, req.files || {});
    await tour.save();

    res.json({ success: true, data: toAdminTour(tour), message: 'Tour updated' });
  } catch (err) {
    next(err);
  }
}

export async function deleteTour(req, res, next) {
  try {
    const tour = await Tour.findByIdAndDelete(req.params.id);
    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }
    res.json({ success: true, message: 'Tour deleted' });
  } catch (err) {
    next(err);
  }
}

export async function cancelTour(req, res, next) {
  try {
    const tour = await Tour.findById(req.params.id);
    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }
    tour.status = 'cancelled';
    await tour.save();
    res.json({ success: true, data: toAdminTour(tour), message: 'Tour cancelled' });
  } catch (err) {
    next(err);
  }
}

export async function initRecurrenceGroup(req, res, next) {
  try {
    const tour = await Tour.findById(req.params.id);
    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }

    if (!tour.recurrenceGroupId) {
      tour.recurrenceGroupId = uuidv4();
      await tour.save();
    }

    res.json({
      success: true,
      data: { recurrenceGroupId: tour.recurrenceGroupId },
      message: 'Recurrence group initialized',
    });
  } catch (err) {
    next(err);
  }
}

export async function duplicateTour(req, res, next) {
  try {
    const source = await Tour.findById(req.params.id);
    if (!source) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }

    const { startDate, endDate } = req.body;
    if (!startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Start and end dates are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    let groupId = source.recurrenceGroupId;
    if (!groupId) {
      groupId = uuidv4();
      source.recurrenceGroupId = groupId;
      await source.save();
    }

    const clone = source.toObject();
    delete clone._id;
    delete clone.createdAt;
    delete clone.updatedAt;

    clone.startDate = start;
    clone.endDate = end;
    clone.slug = await generateUniqueSlug(source.title);
    clone.recurrenceGroupId = groupId;
    clone.isRecurrenceEnded = false;
    clone.status = computeTourStatus({ ...clone, startDate: start, endDate: end });

    const tour = await Tour.create(clone);
    res.status(201).json({
      success: true,
      data: toAdminTour(tour),
      message: 'Occurrence created',
    });
  } catch (err) {
    next(err);
  }
}

export async function getToursByGroup(req, res, next) {
  try {
    const tours = await Tour.find({ recurrenceGroupId: req.params.groupId }).sort({ startDate: 1 });

    if (!tours.length) {
      return res.status(404).json({ success: false, message: 'Recurrence group not found' });
    }

    res.json({
      success: true,
      data: tours.map(toListTour),
      meta: {
        recurrenceGroupId: req.params.groupId,
        isRecurrenceEnded: tours.some((t) => t.isRecurrenceEnded),
        count: tours.length,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function endRecurrenceGroup(req, res, next) {
  try {
    const result = await Tour.updateMany(
      { recurrenceGroupId: req.params.groupId },
      { isRecurrenceEnded: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ success: false, message: 'Recurrence group not found' });
    }

    res.json({ success: true, message: 'Recurrence series marked as ended' });
  } catch (err) {
    next(err);
  }
}
