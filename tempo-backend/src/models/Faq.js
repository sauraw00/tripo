import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

faqSchema.index({ isActive: 1, order: 1 });

export const Faq = mongoose.model('Faq', faqSchema);

export function toPublicFaq(doc) {
  const f = doc.toObject ? doc.toObject() : doc;
  return {
    _id: f._id,
    question: f.question,
    answer: f.answer,
    order: f.order,
  };
}

export function toAdminFaq(doc) {
  return {
    ...toPublicFaq(doc),
    isActive: doc.isActive,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
