import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Tour } from '../models/Tour.js';

const sampleTour = {
  title: 'Manali Snow Party — December Batch',
  slug: 'manali-snow-party-dec-2026',
  startDate: new Date('2026-12-20'),
  endDate: new Date('2026-12-24'),
  days: 5,
  nights: 4,
  destinations: ['Delhi', 'Manali', 'Solang Valley', 'Atal Tunnel', 'Sissu'],
  pickupPoints: [
    { label: 'Kashmere Gate, Delhi', time: '08:00 PM' },
    { label: 'Majnu Ka Tila, Delhi', time: '08:30 PM' },
  ],
  dropPoints: [{ label: 'Kashmere Gate, Delhi', time: '06:00 AM' }],
  pricingType: 'category',
  flatPrice: null,
  categories: [
    { name: 'Triple Sharing', price: 7999 },
    { name: 'Double Sharing', price: 8999 },
    { name: 'Single Room', price: 12999 },
  ],
  itinerary: [
    {
      day: 'Day 1',
      title: 'Departure from Delhi',
      description: 'Board the Volvo from pickup point. Overnight journey to Manali.',
      time: '08:00 PM',
      order: 0,
    },
    {
      day: 'Day 2',
      title: 'Arrival in Manali',
      description: 'Check-in, Mall Road walk, group dinner.',
      time: '11:00 AM',
      order: 1,
    },
    {
      day: 'Day 3',
      title: 'Solang Valley Adventure',
      description: 'Paragliding, zorbing, bonfire night.',
      time: '09:00 AM',
      order: 2,
    },
    {
      day: 'Day 4',
      title: 'Atal Tunnel & Sissu',
      description: 'Scenic drive, waterfall visit, café hopping.',
      time: '08:30 AM',
      order: 3,
    },
    {
      day: 'Day 5',
      title: 'Return to Delhi',
      description: 'Checkout and overnight Volvo back.',
      time: '09:00 AM',
      order: 4,
    },
  ],
  inclusions: [
    'Volvo AC transfer (Delhi ↔ Manali)',
    '4 nights hotel stay',
    '5 breakfasts + 4 dinners',
    'Trip captain',
    'Bonfire night',
  ],
  exclusions: [
    'Lunch on all days',
    'Adventure activity charges',
    'Personal expenses',
    'Travel insurance',
  ],
  thingsToCarry: [
    'Valid government ID',
    'Warm jacket and thermals',
    'Comfortable shoes',
    'Power bank',
    'Personal medicines',
  ],
  notes: [
    'Group trip — travelling with strangers.',
    'Minimum group size required.',
    'Pay offline and share screenshot on WhatsApp.',
  ],
  status: 'upcoming',
  isFeatured: true,
  isHidden: false,
};

async function seed() {
  await mongoose.connect(env.mongodbUri);

  const existing = await Tour.findOne({ slug: sampleTour.slug });
  if (existing) {
    console.log('Sample tour already exists');
  } else {
    await Tour.create(sampleTour);
    console.log('Sample tour created:', sampleTour.slug);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
