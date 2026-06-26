import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

async function seed() {
  await mongoose.connect(env.mongodbUri);

  const email = env.adminEmail.toLowerCase();
  const existing = await Admin.findOne({ email });

  if (existing) {
    console.log(`Admin already exists: ${email}`);
  } else {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await Admin.create({ email, passwordHash });
    console.log(`Admin created: ${email}`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
