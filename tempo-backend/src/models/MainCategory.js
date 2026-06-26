import mongoose from 'mongoose';

const mainCategorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
    mainImage: { type: String, required: true },
    subImages: [{ type: String }],
    videos: [{ type: String }],
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

mainCategorySchema.index({ isActive: 1, order: 1 });

export const MainCategory = mongoose.model('MainCategory', mainCategorySchema);

export function toPublicMainCategory(doc) {
  const c = doc.toObject ? doc.toObject() : doc;
  return {
    _id: c._id,
    title: c.title,
    slug: c.slug,
    description: c.description,
    mainImage: c.mainImage,
    subImages: c.subImages || [],
    videos: c.videos || [],
    order: c.order,
  };
}

export function toAdminMainCategory(doc) {
  return {
    ...toPublicMainCategory(doc),
    isActive: doc.isActive,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
