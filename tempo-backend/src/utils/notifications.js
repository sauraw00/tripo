import { sendEmail } from './email.js';
import { env } from '../config/env.js';
import { getOrCreateSettings } from '../models/PlatformSettings.js';

async function getNotifyEmail() {
  if (env.adminNotifyEmail) return env.adminNotifyEmail;
  try {
    const settings = await getOrCreateSettings();
    return settings.email || env.adminEmail;
  } catch {
    return env.adminEmail;
  }
}

export function notifyAsync(fn) {
  fn().catch((err) => console.error('[Notification error]', err.message));
}

export async function notifyNewLead(lead, tourTitle) {
  const to = await getNotifyEmail();
  await sendEmail({
    to,
    subject: `New lead: ${lead.name} — ${tourTitle}`,
    text: `New booking interest for "${tourTitle}"\n\nName: ${lead.name}\nPhone: ${lead.phone}\nEmail: ${lead.email}\nSeats: ${lead.seats}\nCategory: ${lead.preferredCategory || 'N/A'}\nMessage: ${lead.message || '—'}`,
  });

  await sendEmail({
    to: lead.email,
    subject: 'We received your interest — Tempo Travel',
    text: `Hi ${lead.name},\n\nThanks for your interest in "${tourTitle}". Our team will contact you shortly to confirm your booking.\n\n— Tempo Travel`,
  });
}

export async function notifyNewContact(contact) {
  const to = await getNotifyEmail();
  await sendEmail({
    to,
    subject: `Contact form: ${contact.name}`,
    text: `New contact message\n\nName: ${contact.name}\nPhone: ${contact.phone}\nEmail: ${contact.email}\nSubject: ${contact.subject || '—'}\n\n${contact.message}`,
  });
}
