import { Faq, toAdminFaq, toPublicFaq } from '../models/Faq.js';
import { Testimonial, toAdminTestimonial, toPublicTestimonial } from '../models/Testimonial.js';

function parseOptionalBool(value) {
  if (value === undefined || value === null || value === '') return undefined;
  return value === 'true' || value === true;
}

function parseBody(body) {
  return {
    order: body.order !== undefined && body.order !== '' ? Number(body.order) : undefined,
    isActive: parseOptionalBool(body.isActive),
  };
}

export async function listPublicTestimonials(_req, res, next) {
  try {
    const items = await Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json({ success: true, data: items.map(toPublicTestimonial) });
  } catch (err) {
    next(err);
  }
}

export async function listAdminTestimonials(_req, res, next) {
  try {
    const items = await Testimonial.find().sort({ order: 1, createdAt: 1 });
    res.json({ success: true, data: items.map(toAdminTestimonial) });
  } catch (err) {
    next(err);
  }
}

export async function createTestimonial(req, res, next) {
  try {
    const { name, trip, text, rating } = req.body;
    if (!name?.trim() || !text?.trim()) {
      return res.status(400).json({ success: false, message: 'Name and text are required' });
    }
    const meta = parseBody(req.body);
    const item = await Testimonial.create({
      name: name.trim(),
      trip: trip?.trim() ?? '',
      text: text.trim(),
      rating: rating !== undefined ? Number(rating) : 5,
      order: meta.order ?? 0,
      isActive: meta.isActive ?? true,
    });
    res.status(201).json({ success: true, data: toAdminTestimonial(item), message: 'Testimonial created' });
  } catch (err) {
    next(err);
  }
}

export async function updateTestimonial(req, res, next) {
  try {
    const item = await Testimonial.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }
    const { name, trip, text, rating } = req.body;
    if (name !== undefined) item.name = name.trim();
    if (trip !== undefined) item.trip = trip.trim();
    if (text !== undefined) item.text = text.trim();
    if (rating !== undefined) item.rating = Number(rating);
    const meta = parseBody(req.body);
    if (meta.order !== undefined) item.order = meta.order;
    if (req.body.isActive !== undefined) item.isActive = meta.isActive;
    await item.save();
    res.json({ success: true, data: toAdminTestimonial(item), message: 'Testimonial updated' });
  } catch (err) {
    next(err);
  }
}

export async function deleteTestimonial(req, res, next) {
  try {
    const item = await Testimonial.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }
    res.json({ success: true, message: 'Testimonial deleted' });
  } catch (err) {
    next(err);
  }
}

export async function listPublicFaqs(_req, res, next) {
  try {
    const items = await Faq.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json({ success: true, data: items.map(toPublicFaq) });
  } catch (err) {
    next(err);
  }
}

export async function listAdminFaqs(_req, res, next) {
  try {
    const items = await Faq.find().sort({ order: 1, createdAt: 1 });
    res.json({ success: true, data: items.map(toAdminFaq) });
  } catch (err) {
    next(err);
  }
}

export async function createFaq(req, res, next) {
  try {
    const { question, answer } = req.body;
    if (!question?.trim() || !answer?.trim()) {
      return res.status(400).json({ success: false, message: 'Question and answer are required' });
    }
    const meta = parseBody(req.body);
    const item = await Faq.create({
      question: question.trim(),
      answer: answer.trim(),
      order: meta.order ?? 0,
      isActive: meta.isActive ?? true,
    });
    res.status(201).json({ success: true, data: toAdminFaq(item), message: 'FAQ created' });
  } catch (err) {
    next(err);
  }
}

export async function updateFaq(req, res, next) {
  try {
    const item = await Faq.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    const { question, answer } = req.body;
    if (question !== undefined) item.question = question.trim();
    if (answer !== undefined) item.answer = answer.trim();
    const meta = parseBody(req.body);
    if (meta.order !== undefined) item.order = meta.order;
    if (req.body.isActive !== undefined) item.isActive = meta.isActive;
    await item.save();
    res.json({ success: true, data: toAdminFaq(item), message: 'FAQ updated' });
  } catch (err) {
    next(err);
  }
}

export async function deleteFaq(req, res, next) {
  try {
    const item = await Faq.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    res.json({ success: true, message: 'FAQ deleted' });
  } catch (err) {
    next(err);
  }
}
