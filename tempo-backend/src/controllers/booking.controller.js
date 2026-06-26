import { Booking } from '../models/Booking.js';
import { Lead } from '../models/Lead.js';
import { Tour } from '../models/Tour.js';

function formatBooking(booking, tour) {
  return {
    _id: booking._id,
    leadId: booking.leadId,
    tourId: booking.tourId,
    tourTitle: tour?.title || '',
    tourSlug: tour?.slug || '',
    name: booking.name,
    phone: booking.phone,
    email: booking.email,
    seats: booking.seats,
    preferredCategory: booking.preferredCategory,
    amount: booking.amount,
    status: booking.status,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
  };
}

export async function listBookings(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.tourId) filter.tourId = req.query.tourId;

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    const tourIds = [...new Set(bookings.map((b) => b.tourId.toString()))];
    const tours = await Tour.find({ _id: { $in: tourIds } });
    const tourMap = Object.fromEntries(tours.map((t) => [t._id.toString(), t]));

    res.json({
      success: true,
      data: bookings.map((b) => formatBooking(b, tourMap[b.tourId.toString()])),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const { status, amount } = req.body;
    const allowed = ['pending', 'confirmed', 'cancelled'];
    if (status && allowed.includes(status)) {
      booking.status = status;
    }
    if (amount !== undefined) {
      booking.amount = amount === null || amount === '' ? null : Number(amount);
    }

    await booking.save();
    const tour = await Tour.findById(booking.tourId);
    res.json({ success: true, data: formatBooking(booking, tour), message: 'Booking updated' });
  } catch (err) {
    next(err);
  }
}

export async function convertLeadToBooking(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    if (lead.status === 'converted') {
      return res.status(400).json({ success: false, message: 'Lead already converted' });
    }

    const existing = await Booking.findOne({ leadId: lead._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Booking already exists for this lead' });
    }

    const { amount } = req.body;

    const booking = await Booking.create({
      leadId: lead._id,
      tourId: lead.tourId,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      seats: lead.seats,
      preferredCategory: lead.preferredCategory,
      amount: amount !== undefined ? Number(amount) : null,
      status: 'pending',
    });

    lead.status = 'converted';
    await lead.save();

    const tour = await Tour.findById(booking.tourId);
    res.status(201).json({
      success: true,
      data: formatBooking(booking, tour),
      message: 'Lead converted to booking',
    });
  } catch (err) {
    next(err);
  }
}

export async function getBookingStats() {
  const [pending, confirmed, cancelled, completedTours] = await Promise.all([
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Booking.countDocuments({ status: 'confirmed' }),
  ]);
  return { pending, confirmed, cancelled, completedBookings: completedTours };
}
