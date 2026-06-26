import { Lead } from '../models/Lead.js';
import { Tour } from '../models/Tour.js';
import { notifyAsync, notifyNewLead } from '../utils/notifications.js';

function formatLead(lead, tour) {
  return {
    _id: lead._id,
    tourId: lead.tourId,
    tourTitle: tour?.title || '',
    tourSlug: tour?.slug || '',
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    seats: lead.seats,
    preferredCategory: lead.preferredCategory,
    message: lead.message,
    status: lead.status,
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
  };
}

export async function createLead(req, res, next) {
  try {
    const { tourId, name, phone, email, seats, preferredCategory, message } = req.body;

    if (!tourId || !name || !phone || !email || !seats) {
      return res.status(400).json({
        success: false,
        message: 'Tour, name, phone, email, and seats are required',
      });
    }

    const tour = await Tour.findOne({
      _id: tourId,
      isHidden: false,
      status: { $ne: 'cancelled' },
    });

    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }

    const lead = await Lead.create({
      tourId,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      seats: Number(seats),
      preferredCategory: preferredCategory?.trim() || '',
      message: message?.trim() || '',
      status: 'new',
    });

    notifyAsync(() => notifyNewLead(lead, tour.title));

    res.status(201).json({
      success: true,
      data: formatLead(lead, tour),
      message: 'Thank you! We will contact you shortly.',
    });
  } catch (err) {
    next(err);
  }
}

export async function listLeads(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.tourId) filter.tourId = req.query.tourId;

    const leads = await Lead.find(filter).sort({ createdAt: -1 });
    const tourIds = [...new Set(leads.map((l) => l.tourId.toString()))];
    const tours = await Tour.find({ _id: { $in: tourIds } });
    const tourMap = Object.fromEntries(tours.map((t) => [t._id.toString(), t]));

    res.json({
      success: true,
      data: leads.map((l) => formatLead(l, tourMap[l.tourId.toString()])),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const { status } = req.body;
    const allowed = ['new', 'contacted', 'converted', 'closed'];
    if (status && allowed.includes(status)) {
      lead.status = status;
    }

    await lead.save();
    const tour = await Tour.findById(lead.tourId);
    res.json({ success: true, data: formatLead(lead, tour), message: 'Lead updated' });
  } catch (err) {
    next(err);
  }
}
