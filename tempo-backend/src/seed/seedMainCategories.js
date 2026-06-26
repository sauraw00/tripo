import { connectDB } from '../config/db.js';
import { MainCategory } from '../models/MainCategory.js';
import { Tour } from '../models/Tour.js';
import { generateUniqueCategorySlug } from '../utils/categorySlug.js';

const samples = [
  {
    title: 'Weekend Trips',
    description: 'Short escapes perfect for a quick recharge — leave Friday, back Sunday.',
    order: 1,
  },
  {
    title: '7-Day Adventures',
    description: 'Week-long journeys across mountains, valleys, and culture-rich towns.',
    order: 2,
  },
  {
    title: 'Himachal Pradesh',
    description: 'Manali, Kasol, Spiti — the classics done the Tempo way.',
    order: 3,
  },
];

async function seed() {
  await connectDB();

  const existing = await MainCategory.countDocuments();
  if (existing > 0) {
    console.log('Main categories already seeded — skipping');
    process.exit(0);
  }

  // Use first tour hero as placeholder if available
  const tour = await Tour.findOne();
  const placeholderImage = tour?.heroImage || '/uploads/misc/placeholder.jpg';

  const created = [];
  for (const sample of samples) {
    const cat = await MainCategory.create({
      ...sample,
      slug: await generateUniqueCategorySlug(sample.title),
      isActive: true,
      mainImage: placeholderImage,
      subImages: [],
      videos: [],
    });
    created.push(cat);
  }

  if (tour) {
    tour.mainCategories = created.map((c) => c._id);
    tour.isTrending = true;
    if (!tour.description) {
      tour.description =
        'Join fellow travellers on an unforgettable group trip — bonfires, café hops, and mountain views included.';
    }
    await tour.save();
    console.log(`Linked tour "${tour.title}" to all categories and marked trending`);
  }

  console.log(`Seeded ${created.length} main categories`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
