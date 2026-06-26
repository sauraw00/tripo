import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Faq } from '../models/Faq.js';
import { Testimonial } from '../models/Testimonial.js';

dotenv.config();

const testimonials = [
  {
    name: 'Priya K.',
    trip: 'Manali Snow Party',
    text: 'Went solo, came back with 8 new friends. The bonfire night was unreal. Already booked the next batch!',
    rating: 5,
    order: 1,
  },
  {
    name: 'Arjun M.',
    trip: 'Kasol NYE Bash',
    text: 'Best New Year ever. Organised, affordable, and the group energy was exactly what I needed.',
    rating: 5,
    order: 2,
  },
  {
    name: 'Sneha R.',
    trip: 'Rishikesh Weekend',
    text: 'Never thought travelling with strangers could feel this natural. Tempo nailed the vibe completely.',
    rating: 5,
    order: 3,
  },
];

const faqs = [
  {
    question: 'Do I need to pay online on the website?',
    answer:
      'No. Submit your interest via the booking form, and our team will call you to confirm. Payment is done offline via UPI or bank transfer — see the How to Pay page for details.',
    order: 1,
  },
  {
    question: 'Who will I be travelling with?',
    answer:
      'Other young travellers (mostly 18–30) who booked the same group tour. Everyone is here for the same reason — to explore, socialise, and have fun.',
    order: 2,
  },
  {
    question: 'What if the trip gets cancelled?',
    answer:
      'If we cancel a trip due to low group size or unforeseen circumstances, you get a full refund. We will notify you well in advance.',
    order: 3,
  },
  {
    question: 'Can I choose my room type?',
    answer:
      'Yes, if the tour offers category-based pricing (Single, Double, Triple sharing). Select your preferred category in the booking form.',
    order: 4,
  },
  {
    question: 'Is it safe for solo female travellers?',
    answer:
      'Absolutely. We have a trip captain on every tour, verified stays, and group settings. Many of our travellers are solo women — it is one of our most common booking types.',
    order: 5,
  },
  {
    question: 'How do I confirm my booking?',
    answer:
      'After submitting the form, we call you within 24 hours. Once confirmed, pay the advance via UPI/bank transfer and share the screenshot on WhatsApp.',
    order: 6,
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tempo');

  const tCount = await Testimonial.countDocuments();
  if (tCount === 0) {
    await Testimonial.insertMany(testimonials);
    console.log(`Seeded ${testimonials.length} testimonials`);
  } else {
    console.log(`Testimonials already exist (${tCount}), skipping`);
  }

  const fCount = await Faq.countDocuments();
  if (fCount === 0) {
    await Faq.insertMany(faqs);
    console.log(`Seeded ${faqs.length} FAQs`);
  } else {
    console.log(`FAQs already exist (${fCount}), skipping`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
