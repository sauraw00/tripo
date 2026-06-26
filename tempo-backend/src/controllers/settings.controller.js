import {
  getOrCreateSettings,
  toPublicSettings,
} from '../models/PlatformSettings.js';
import { toUploadPath } from '../middleware/upload.js';

function parseJsonField(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function parsePhones(value) {
  const parsed = parseJsonField(value, null);
  if (Array.isArray(parsed)) return parsed.filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((p) => p.trim()).filter(Boolean);
  }
  return [];
}

export async function getPublicSettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    res.json({ success: true, data: toPublicSettings(settings) });
  } catch (err) {
    next(err);
  }
}

export async function getSettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    res.json({ success: true, data: toPublicSettings(settings) });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const body = req.body;

    if (body.companyName !== undefined) settings.companyName = body.companyName;
    if (body.tagline !== undefined) settings.tagline = body.tagline;
    if (body.whatsapp !== undefined) settings.whatsapp = body.whatsapp;
    if (body.email !== undefined) settings.email = body.email;
    if (body.upiId !== undefined) settings.upiId = body.upiId;
    if (body.paymentNotes !== undefined) settings.paymentNotes = body.paymentNotes;

    if (body.phones !== undefined) {
      settings.phones = parsePhones(body.phones);
    }

    if (body.socialLinks !== undefined) {
      settings.socialLinks = parseJsonField(body.socialLinks, []);
    }

    if (body.bankDetails !== undefined) {
      const bank = parseJsonField(body.bankDetails, {});
      settings.bankDetails = {
        accountName: bank.accountName ?? settings.bankDetails?.accountName ?? '',
        accountNumber: bank.accountNumber ?? settings.bankDetails?.accountNumber ?? '',
        ifsc: bank.ifsc ?? settings.bankDetails?.ifsc ?? '',
        bankName: bank.bankName ?? settings.bankDetails?.bankName ?? '',
        branch: bank.branch ?? settings.bankDetails?.branch ?? '',
      };
    }

    const files = req.files || {};
    if (files.logo?.[0]) {
      settings.logo = files.logo[0].storedPath || toUploadPath('settings', files.logo[0].filename);
    }
    if (files.qrCodeImage?.[0]) {
      settings.qrCodeImage = files.qrCodeImage[0].storedPath || toUploadPath('settings', files.qrCodeImage[0].filename);
    }
    if (files.heroBackgroundImage?.[0]) {
      settings.heroBackgroundImage = files.heroBackgroundImage[0].storedPath || toUploadPath('settings', files.heroBackgroundImage[0].filename);
    }
    if (files.heroBackgroundVideo?.[0]) {
      settings.heroBackgroundVideo = files.heroBackgroundVideo[0].storedPath || toUploadPath('settings', files.heroBackgroundVideo[0].filename);
    }

    await settings.save();
    res.json({ success: true, data: toPublicSettings(settings), message: 'Settings updated' });
  } catch (err) {
    next(err);
  }
}
