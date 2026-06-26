import mongoose from 'mongoose';

const pointSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    time: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const itineraryItemSchema = new mongoose.Schema(
  {
    day: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    time: { type: String, default: '', trim: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const tourSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    heroImage: { type: String, default: '' },
    gallery: [{ type: String }],
    video: { type: String, default: '' },
    description: { type: String, default: '', trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    days: { type: Number, required: true, min: 1 },
    nights: { type: Number, required: true, min: 0 },
    destinations: [{ type: String, trim: true }],
    pickupPoints: [pointSchema],
    dropPoints: [pointSchema],
    pricingType: { type: String, enum: ['flat', 'category'], required: true },
    flatPrice: { type: Number, min: 0, default: null },
    categories: [categorySchema],
    itinerary: [itineraryItemSchema],
    inclusions: [{ type: String, trim: true }],
    exclusions: [{ type: String, trim: true }],
    thingsToCarry: [{ type: String, trim: true }],
    notes: [{ type: String, trim: true }],
    mainCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MainCategory' }],
    status: {
      type: String,
      enum: ['upcoming', 'active', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false },
    recurrenceGroupId: { type: String, default: null },
    isRecurrenceEnded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

tourSchema.index({ status: 1, startDate: 1 });
tourSchema.index({ destinations: 1 });
tourSchema.index({ isFeatured: 1 });
tourSchema.index({ isTrending: 1 });
tourSchema.index({ isHidden: 1 });
tourSchema.index({ mainCategories: 1 });

export const Tour = mongoose.model('Tour', tourSchema);

export function toPublicTour(doc) {
  const t = doc.toObject ? doc.toObject() : doc;
  return {
    _id: t._id,
    title: t.title,
    slug: t.slug,
    heroImage: t.heroImage,
    gallery: t.gallery || [],
    video: t.video || '',
    description: t.description || '',
    startDate: t.startDate,
    endDate: t.endDate,
    days: t.days,
    nights: t.nights,
    destinations: t.destinations || [],
    pickupPoints: t.pickupPoints || [],
    dropPoints: t.dropPoints || [],
    pricingType: t.pricingType,
    flatPrice: t.flatPrice,
    categories: t.categories || [],
    currency: 'INR',
    itinerary: (t.itinerary || []).sort((a, b) => a.order - b.order),
    inclusions: t.inclusions || [],
    exclusions: t.exclusions || [],
    thingsToCarry: t.thingsToCarry || [],
    notes: t.notes || [],
    status: t.status,
    isFeatured: t.isFeatured,
    isTrending: t.isTrending,
    mainCategories: (t.mainCategories || []).map((c) =>
      c && typeof c === 'object' && c._id
        ? { _id: c._id, title: c.title, slug: c.slug }
        : c
    ),
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

export function toAdminTour(doc) {
  return {
    ...toPublicTour(doc),
    isHidden: doc.isHidden,
    recurrenceGroupId: doc.recurrenceGroupId,
    isRecurrenceEnded: doc.isRecurrenceEnded,
  };
}

export function toListTour(doc) {
  const t = doc.toObject ? doc.toObject() : doc;
  return {
    _id: t._id,
    title: t.title,
    slug: t.slug,
    heroImage: t.heroImage,
    startDate: t.startDate,
    endDate: t.endDate,
    days: t.days,
    nights: t.nights,
    destinations: t.destinations || [],
    pricingType: t.pricingType,
    flatPrice: t.flatPrice,
    categories: t.categories || [],
    currency: 'INR',
    status: t.status,
    isFeatured: t.isFeatured,
    isTrending: t.isTrending,
    isHidden: t.isHidden,
    mainCategories: (t.mainCategories || []).map((c) =>
      c && typeof c === 'object' && c._id
        ? { _id: c._id, title: c.title, slug: c.slug }
        : c
    ),
    recurrenceGroupId: t.recurrenceGroupId,
    isRecurrenceEnded: t.isRecurrenceEnded,
  };
}
