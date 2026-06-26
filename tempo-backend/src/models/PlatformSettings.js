import mongoose from 'mongoose';

const socialLinkSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const bankDetailsSchema = new mongoose.Schema(
  {
    accountName: { type: String, default: '' },
    accountNumber: { type: String, default: '' },
    ifsc: { type: String, default: '' },
    bankName: { type: String, default: '' },
    branch: { type: String, default: '' },
  },
  { _id: false }
);

const platformSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'active', unique: true },
    companyName: { type: String, default: 'Tempo Travel' },
    logo: { type: String, default: '' },
    tagline: { type: String, default: '' },
    phones: [{ type: String, trim: true }],
    whatsapp: { type: String, default: '' },
    email: { type: String, default: '' },
    socialLinks: [socialLinkSchema],
    bankDetails: { type: bankDetailsSchema, default: () => ({}) },
    upiId: { type: String, default: '' },
    qrCodeImage: { type: String, default: '' },
    paymentNotes: { type: String, default: '' },
    heroBackgroundImage: { type: String, default: '' },
    heroBackgroundVideo: { type: String, default: '' },
  },
  { timestamps: true }
);

export const PlatformSettings = mongoose.model('PlatformSettings', platformSettingsSchema);

export const DEFAULT_SETTINGS = {
  key: 'active',
  companyName: 'Tempo Travel',
  tagline: 'Travel with strangers. Make memories.',
  phones: [],
  whatsapp: '',
  email: '',
  socialLinks: [],
  bankDetails: {
    accountName: '',
    accountNumber: '',
    ifsc: '',
    bankName: '',
    branch: '',
  },
  upiId: '',
  paymentNotes: '',
};

export async function getOrCreateSettings() {
  let settings = await PlatformSettings.findOne({ key: 'active' });
  if (!settings) {
    settings = await PlatformSettings.create(DEFAULT_SETTINGS);
  }
  return settings;
}

export function toPublicSettings(doc) {
  const s = doc.toObject ? doc.toObject() : doc;
  return {
    companyName: s.companyName,
    logo: s.logo,
    tagline: s.tagline,
    phones: s.phones || [],
    whatsapp: s.whatsapp,
    email: s.email,
    socialLinks: s.socialLinks || [],
    bankDetails: s.bankDetails || {},
    upiId: s.upiId,
    qrCodeImage: s.qrCodeImage,
    paymentNotes: s.paymentNotes,
    heroBackgroundImage: s.heroBackgroundImage,
    heroBackgroundVideo: s.heroBackgroundVideo,
  };
}
