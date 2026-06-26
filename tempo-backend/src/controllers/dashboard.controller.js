import { Booking } from '../models/Booking.js';
import { Lead } from '../models/Lead.js';
import { MainCategory } from '../models/MainCategory.js';
import { Faq } from '../models/Faq.js';
import { Testimonial } from '../models/Testimonial.js';
import { Tour } from '../models/Tour.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [
      confirmedBookings,
      activeToursCount,
      upcomingToursCount,
      activeTours,
      upcomingTours,
      newLeads,
      pendingBookings,
      topToursAgg,
      mainCategoriesCount,
      trendingToursCount,
      testimonialsCount,
      faqsCount,
    ] = await Promise.all([
      Booking.countDocuments({ status: 'confirmed' }),
      Tour.countDocuments({ status: 'active' }),
      Tour.countDocuments({ status: 'upcoming' }),
      Tour.find({ status: 'active' })
        .sort({ startDate: 1 })
        .limit(5)
        .select('title slug startDate endDate status'),
      Tour.find({ status: 'upcoming' })
        .sort({ startDate: 1 })
        .limit(5)
        .select('title slug startDate endDate status'),
      Lead.countDocuments({ status: 'new' }),
      Booking.countDocuments({ status: 'pending' }),
      Booking.aggregate([
        { $match: { status: 'confirmed' } },
        {
          $group: {
            _id: '$tourId',
            bookingCount: { $sum: 1 },
            revenue: { $sum: { $ifNull: ['$amount', 0] } },
            seats: { $sum: '$seats' },
          },
        },
        { $sort: { bookingCount: -1, revenue: -1 } },
        { $limit: 5 },
      ]),
      MainCategory.countDocuments({ isActive: true }),
      Tour.countDocuments({ isTrending: true, isHidden: false }),
      Testimonial.countDocuments({ isActive: true }),
      Faq.countDocuments({ isActive: true }),
    ]);

    const tourIds = topToursAgg.map((t) => t._id);
    const topTourDocs = await Tour.find({ _id: { $in: tourIds } }).select('title slug');
    const tourMap = Object.fromEntries(topTourDocs.map((t) => [t._id.toString(), t]));

    const topTours = topToursAgg.map((row) => {
      const tour = tourMap[row._id.toString()];
      return {
        tourId: row._id,
        title: tour?.title || 'Unknown tour',
        slug: tour?.slug || '',
        bookingCount: row.bookingCount,
        revenue: row.revenue,
        seats: row.seats,
      };
    });

    res.json({
      success: true,
      data: {
        confirmedBookings,
        activeToursCount,
        upcomingToursCount,
        newLeads,
        pendingBookings,
        mainCategoriesCount,
        trendingToursCount,
        testimonialsCount,
        faqsCount,
        activeTours,
        upcomingTours,
        topTours,
      },
    });
  } catch (err) {
    next(err);
  }
}
