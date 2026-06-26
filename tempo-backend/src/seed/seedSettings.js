import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { DEFAULT_SETTINGS, getOrCreateSettings } from '../models/PlatformSettings.js';

async function seed() {
  await mongoose.connect(env.mongodbUri);
  const settings = await getOrCreateSettings();

  if (!settings.companyName || settings.companyName === 'Tempo Travel') {
    Object.assign(settings, DEFAULT_SETTINGS);
    await settings.save();
    console.log('Platform settings seeded with defaults');
  } else {
    console.log('Platform settings already exist');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
