import { MainCategory, toAdminMainCategory, toPublicMainCategory } from '../models/MainCategory.js';
import { Tour, toListTour } from '../models/Tour.js';
import { generateUniqueCategorySlug } from '../utils/categorySlug.js';
import { toUploadPath } from '../middleware/upload.js';

function parseJsonField(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function applyFiles(category, files) {
  if (files.mainImage?.[0]) {
    category.mainImage =
      files.mainImage[0].storedPath || toUploadPath('main-categories', files.mainImage[0].filename);
  }
  if (files.subImages?.length) {
    const added = files.subImages.map(
      (f) => f.storedPath || toUploadPath('main-categories', f.filename)
    );
    category.subImages = [...(category.subImages || []), ...added];
  }
  if (files.videos?.length) {
    const added = files.videos.map(
      (f) => f.storedPath || toUploadPath('main-categories', f.filename)
    );
    category.videos = [...(category.videos || []), ...added];
  }
}

function parseCategoryBody(body) {
  return {
    title: body.title?.trim(),
    description: body.description?.trim() ?? '',
    isActive: body.isActive === 'true' || body.isActive === true,
    order: body.order !== undefined ? Number(body.order) : undefined,
    existingSubImages: body.existingSubImages
      ? parseJsonField(body.existingSubImages, [])
      : undefined,
    existingVideos: body.existingVideos ? parseJsonField(body.existingVideos, []) : undefined,
  };
}

export async function listPublicMainCategories(_req, res, next) {
  try {
    const categories = await MainCategory.find({ isActive: true }).sort({ order: 1, title: 1 });
    res.json({ success: true, data: categories.map(toPublicMainCategory) });
  } catch (err) {
    next(err);
  }
}

export async function getPublicMainCategoryBySlug(req, res, next) {
  try {
    const category = await MainCategory.findOne({ slug: req.params.slug, isActive: true });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const tours = await Tour.find({
      mainCategories: category._id,
      isHidden: false,
      status: { $ne: 'cancelled' },
    }).sort({ startDate: 1 });

    res.json({
      success: true,
      data: {
        ...toPublicMainCategory(category),
        tours: tours.map(toListTour),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminMainCategories(_req, res, next) {
  try {
    const categories = await MainCategory.find().sort({ order: 1, title: 1 });
    res.json({ success: true, data: categories.map(toAdminMainCategory) });
  } catch (err) {
    next(err);
  }
}

export async function getAdminMainCategoryById(req, res, next) {
  try {
    const category = await MainCategory.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, data: toAdminMainCategory(category) });
  } catch (err) {
    next(err);
  }
}

export async function createMainCategory(req, res, next) {
  try {
    const data = parseCategoryBody(req.body);
    if (!data.title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const files = req.files || {};
    if (!files.mainImage?.[0]) {
      return res.status(400).json({ success: false, message: 'Main image is required' });
    }

    const category = new MainCategory({
      title: data.title,
      slug: await generateUniqueCategorySlug(data.title),
      description: data.description,
      isActive: data.isActive ?? true,
      order: data.order ?? 0,
      mainImage: '',
      subImages: [],
      videos: [],
    });

    applyFiles(category, files);
    await category.save();

    res.status(201).json({
      success: true,
      data: toAdminMainCategory(category),
      message: 'Main category created',
    });
  } catch (err) {
    next(err);
  }
}

export async function updateMainCategory(req, res, next) {
  try {
    const category = await MainCategory.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const data = parseCategoryBody(req.body);

    if (data.title && data.title !== category.title) {
      category.title = data.title;
      category.slug = await generateUniqueCategorySlug(data.title, category._id);
    }
    if (data.description !== undefined) category.description = data.description;
    if (data.isActive !== undefined) category.isActive = data.isActive;
    if (data.order !== undefined) category.order = data.order;
    if (data.existingSubImages !== undefined) category.subImages = data.existingSubImages;
    if (data.existingVideos !== undefined) category.videos = data.existingVideos;

    applyFiles(category, req.files || {});
    await category.save();

    res.json({
      success: true,
      data: toAdminMainCategory(category),
      message: 'Main category updated',
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteMainCategory(req, res, next) {
  try {
    const category = await MainCategory.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await Tour.updateMany({ mainCategories: category._id }, { $pull: { mainCategories: category._id } });

    res.json({ success: true, message: 'Main category deleted' });
  } catch (err) {
    next(err);
  }
}
