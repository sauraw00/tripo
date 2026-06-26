import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    trip: { type: String, default: '', trim: true },
    text: { type: String, required: true, trim: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

testimonialSchema.index({ isActive: 1, order: 1 });

export const Testimonial = mongoose.model('Testimonial', testimonialSchema);

export function toPublicTestimonial(doc) {
  const t = doc.toObject ? doc.toObject() : doc;
  return {
    _id: t._id,
    name: t.name,
    trip: t.trip,
    text: t.text,
    rating: t.rating,
    order: t.order,
  };
}

export function toAdminTestimonial(doc) {
  return {
    ...toPublicTestimonial(doc),
    isActive: doc.isActive,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
